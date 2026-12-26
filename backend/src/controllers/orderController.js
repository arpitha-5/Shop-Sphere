import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Newsletter from '../models/Newsletter.js';
import { getDbStatus } from '../config/db.js';
import { memoryStore } from '../services/memoryStore.js';
import {
  computeServerTotals,
  getRazorpayClient,
  verifyRazorpaySignature,
} from '../services/paymentService.js';

const STAGE_ORDER = [
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function getOrderFilter(id, user) {
  return user.role === 'admin' ? { id } : { id, userId: user.id };
}

function buildInitialTimeline() {
  return [
    {
      status: 'Confirmed',
      timestamp: 'Just now',
      description: 'Payment verified & order registered.',
      completed: true,
    },
    {
      status: 'Processing',
      timestamp: 'Upcoming',
      description: 'Atelier quality inspection.',
      completed: false,
    },
    {
      status: 'Packed',
      timestamp: 'Upcoming',
      description: 'Archival wrapping & dispatch label.',
      completed: false,
    },
    {
      status: 'Shipped',
      timestamp: 'Upcoming',
      description: 'Insured courier transit.',
      completed: false,
    },
    {
      status: 'Out for Delivery',
      timestamp: 'Upcoming',
      description: 'Final-mile courier dispatch.',
      completed: false,
    },
    {
      status: 'Delivered',
      timestamp: 'Upcoming',
      description: 'Delivered to recipient.',
      completed: false,
    },
  ];
}

async function verifyOrderPayment({
  paymentMode,
  paymentMethod,
  paymentId,
  razorpayOrderId,
  razorpaySignature,
  total,
  currency,
}) {
  if (paymentMode === 'mock') {
    return (
      process.env.NODE_ENV !== 'production' &&
      paymentMethod === 'mock' &&
      typeof paymentId === 'string' &&
      paymentId.startsWith('pay_preview_')
    );
  }

  if (
    !verifyRazorpaySignature({
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: razorpaySignature,
    })
  ) {
    return false;
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) return false;
  const payment = await razorpay.payments.fetch(paymentId);
  return (
    payment.order_id === razorpayOrderId &&
    payment.status === 'captured' &&
    payment.amount === Math.round(total * 100) &&
    payment.currency === currency
  );
}

function buildOrderItems(items, products) {
  return items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product) throw new Error(`Product ${item.productId} is unavailable`);
    return {
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: product.images?.[0] || '',
      price: product.price,
      quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
      selectedColor: item.selectedColor || 'Default',
      selectedSize: item.selectedSize || 'One Size',
    };
  });
}

export async function createOrder(req, res) {
  try {
    const {
      items = [],
      shippingAddress,
      deliveryMethod = 'express',
      paymentMethod = 'razorpay',
      paymentId,
      couponCode,
      customerName,
      customerEmail,
      currency = 'USD',
      paymentMode,
      razorpayOrderId,
      razorpaySignature,
    } = req.body;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50 ||
      items.some(
        (item) =>
          typeof item.productId !== 'string' ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1 ||
          Number(item.quantity) > 99
      )
    ) {
      return res.status(400).json({ message: 'Order items and quantities are invalid' });
    }
    if (!['USD', 'EUR', 'GBP', 'INR'].includes(currency)) {
      return res.status(400).json({ message: 'Unsupported currency' });
    }
    if (
      !shippingAddress ||
      !['fullName', 'phone', 'line1', 'city', 'state', 'postalCode', 'country'].every(
        (field) => typeof shippingAddress[field] === 'string' && shippingAddress[field].trim()
      )
    ) {
      return res.status(400).json({ message: 'A complete shipping address is required' });
    }
    if (!['standard', 'express', 'same-day'].includes(deliveryMethod)) {
      return res.status(400).json({ message: 'Unsupported delivery method' });
    }

    if (paymentId && memoryStore.processedPayments.has(paymentId)) {
      return res.status(409).json({ message: 'Duplicate payment submission prevented' });
    }

    const couponList = getDbStatus() ? await Coupon.find({ active: true }).lean() : memoryStore.coupons;
    const coupon = couponCode
      ? couponList.find((c) => c.code === couponCode.toUpperCase())
      : null;

    if (getDbStatus()) {
      const session = await mongoose.startSession();
      session.startTransaction();
      try {
        const dbProducts = await Product.find({}).session(session);
        const totals = computeServerTotals({
          items,
          productsCatalog: dbProducts,
          coupon,
          deliveryMethod,
        });
        const paymentValid = await verifyOrderPayment({
          paymentMode,
          paymentMethod,
          paymentId,
          razorpayOrderId,
          razorpaySignature,
          total: totals.total,
          currency,
        });
        if (!paymentValid) throw new Error('Payment could not be verified');
        const verifiedItems = buildOrderItems(items, dbProducts);

        const requestedQuantities = new Map();
        for (const item of items) {
          requestedQuantities.set(
            item.productId,
            (requestedQuantities.get(item.productId) || 0) + Number(item.quantity)
          );
        }
        for (const [productId, quantity] of requestedQuantities) {
          const prod = dbProducts.find((p) => p.id === productId);
          if (!prod || prod.stock < quantity) {
            throw new Error(`Insufficient stock for ${prod?.name || 'product'}`);
          }
          prod.stock -= quantity;
          await prod.save({ session });
        }

        const orderId = `ORD-${randomUUID()}`;
        const created = await Order.create(
          [
            {
              id: orderId,
              userId: req.user.id,
              customerName: shippingAddress?.fullName || customerName || 'Client',
              customerEmail: req.user.email,
              items: verifiedItems,
              shippingAddress,
              deliveryMethod,
              paymentMethod,
              paymentStatus: 'Paid',
              paymentId,
              currency,
              ...totals,
              couponCode,
              status: 'Confirmed',
              estimatedDelivery:
                deliveryMethod === 'same-day'
                  ? 'Today by 9:00 PM'
                  : deliveryMethod === 'express'
                  ? 'In 1–2 business days'
                  : 'In 3–5 business days',
              timeline: buildInitialTimeline(),
            },
          ],
          { session }
        );

        await session.commitTransaction();
        session.endSession();
        if (paymentId) memoryStore.processedPayments.add(paymentId);
        return res.status(201).json({ order: created[0] });
      } catch (txErr) {
        await session.abortTransaction();
        session.endSession();
        if (txErr.code === 11000) {
          return res.status(409).json({ message: 'This payment has already been used' });
        }
        return res.status(400).json({ message: txErr.message });
      }
    }

    const totals = computeServerTotals({
      items,
      productsCatalog: memoryStore.products,
      coupon,
      deliveryMethod,
    });
    const paymentValid = await verifyOrderPayment({
      paymentMode,
      paymentMethod,
      paymentId,
      razorpayOrderId,
      razorpaySignature,
      total: totals.total,
      currency,
    });
    if (!paymentValid) {
      return res.status(400).json({ message: 'Payment could not be verified' });
    }
    const verifiedItems = buildOrderItems(items, memoryStore.products);

    const requestedQuantities = new Map();
    for (const item of items) {
      requestedQuantities.set(
        item.productId,
        (requestedQuantities.get(item.productId) || 0) + Number(item.quantity)
      );
    }
    for (const [productId, quantity] of requestedQuantities) {
      const product = memoryStore.products.find((entry) => entry.id === productId);
      if (!product || product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product?.name || 'product'}`,
        });
      }
    }
    for (const [productId, quantity] of requestedQuantities) {
      const product = memoryStore.products.find((entry) => entry.id === productId);
      product.stock -= quantity;
    }

    const newOrder = {
      id: `ORD-${randomUUID()}`,
      userId: req.user.id,
      customerName: shippingAddress?.fullName || customerName || 'Client',
      customerEmail: req.user.email,
      items: verifiedItems,
      shippingAddress,
      deliveryMethod,
      paymentMethod,
      paymentStatus: 'Paid',
      paymentId,
      currency,
      ...totals,
      couponCode,
      status: 'Confirmed',
      estimatedDelivery:
        deliveryMethod === 'same-day'
          ? 'Today by 9:00 PM'
          : deliveryMethod === 'express'
          ? 'In 1–2 business days'
          : 'In 3–5 business days',
      createdAt: new Date().toISOString(),
      timeline: buildInitialTimeline(),
    };

    if (paymentId) memoryStore.processedPayments.add(paymentId);
    memoryStore.orders.unshift(newOrder);
    return res.status(201).json({ order: newOrder });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

export async function getMyOrders(req, res) {
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (getDbStatus()) {
    const filter = isAdmin ? {} : { userId };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  }
  const orders =
    isAdmin
      ? memoryStore.orders
      : memoryStore.orders.filter((o) => o.userId === userId);
  return res.json({ orders });
}

export async function getOrderById(req, res) {
  const { id } = req.params;
  const filter = getOrderFilter(id, req.user);
  if (getDbStatus()) {
    const order = await Order.findOne(filter).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({ order });
  }
  const order = memoryStore.orders.find(
    (o) => o.id === id && (req.user.role === 'admin' || o.userId === req.user.id)
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  return res.json({ order });
}

export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const targetIdx = STAGE_ORDER.indexOf(status);

  if (getDbStatus()) {
    const order = await Order.findOne({ id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    if (targetIdx !== -1 && Array.isArray(order.timeline)) {
      order.timeline.forEach((step) => {
        const stepIdx = STAGE_ORDER.indexOf(step.status);
        if (stepIdx !== -1) {
          step.completed = stepIdx <= targetIdx;
          if (stepIdx === targetIdx) step.timestamp = 'Updated just now';
        }
      });
    }
    await order.save();
    return res.json({ order });
  }

  const order = memoryStore.orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = status;
  if (targetIdx !== -1 && Array.isArray(order.timeline)) {
    order.timeline.forEach((step) => {
      const stepIdx = STAGE_ORDER.indexOf(step.status);
      if (stepIdx !== -1) {
        step.completed = stepIdx <= targetIdx;
        if (stepIdx === targetIdx) step.timestamp = 'Updated just now';
      }
    });
  }
  return res.json({ order });
}

export async function cancelOrder(req, res) {
  const { id } = req.params;
  const filter = getOrderFilter(id, req.user);
  const cancellable = ['Pending', 'Confirmed', 'Processing', 'Packed'];

  if (getDbStatus()) {
    const order = await Order.findOne(filter);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!cancellable.includes(order.status)) {
      return res.status(400).json({ message: 'Order can no longer be cancelled' });
    }
    order.status = 'Cancelled';
    order.timeline.push({
      status: 'Cancelled',
      timestamp: 'Just now',
      description: 'Cancelled by client. Refund review is required.',
      completed: true,
    });
    await order.save();
    return res.json({ order });
  }

  const order = memoryStore.orders.find(
    (o) => o.id === id && (req.user.role === 'admin' || o.userId === req.user.id)
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!cancellable.includes(order.status)) {
    return res.status(400).json({ message: 'Order can no longer be cancelled' });
  }
  order.status = 'Cancelled';
  order.timeline.push({
    status: 'Cancelled',
    timestamp: 'Just now',
    description: 'Cancelled by client. Refund review is required.',
    completed: true,
  });
  return res.json({ order });
}

export async function requestOrderReturn(req, res) {
  const { id } = req.params;
  const filter = getOrderFilter(id, req.user);
  const { reason = 'Sizing / preference adjustment' } = req.body;

  if (getDbStatus()) {
    const order = await Order.findOne(filter);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: 'Only delivered orders can be returned' });
    }
    order.status = 'Return Requested';
    order.timeline.push({
      status: 'Return Requested',
      timestamp: 'Just now',
      description: `Return requested: ${reason}`,
      completed: true,
    });
    await order.save();
    return res.json({ order });
  }

  const order = memoryStore.orders.find(
    (o) => o.id === id && (req.user.role === 'admin' || o.userId === req.user.id)
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'Delivered') {
    return res.status(400).json({ message: 'Only delivered orders can be returned' });
  }
  order.status = 'Return Requested';
  order.returnReason = reason;
  order.timeline.push({
    status: 'Return Requested',
    timestamp: 'Just now',
    description: `Return requested: ${reason}`,
    completed: true,
  });
  return res.json({ order });
}

export async function getAdminDashboard(_req, res) {
  if (getDbStatus()) {
    const [orders, products, users, subscribers] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).lean(),
      Product.find().lean(),
      mongoose.model('User').find().select('-password').lean(),
      Newsletter.find().sort({ createdAt: -1 }).lean(),
    ]);
    const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const lowStockProducts = products.filter((p) => p.stock < 15);
    return res.json({
      stats: {
        revenue: Number(revenue.toFixed(2)),
        liveOrderRevenue: Number(revenue.toFixed(2)),
        ordersCount: orders.length,
        productsCount: products.length,
        usersCount: users.length,
        lowStockCount: lowStockProducts.length,
      },
      recentOrders: orders,
      lowStockProducts,
      users,
      subscribers,
    });
  }

  const revenue = memoryStore.orders.reduce((s, o) => s + (o.total || 0), 0);
  const lowStockProducts = memoryStore.products.filter((p) => p.stock < 15);
  return res.json({
    stats: {
      revenue: Number(revenue.toFixed(2)),
      liveOrderRevenue: Number(revenue.toFixed(2)),
      ordersCount: memoryStore.orders.length,
      productsCount: memoryStore.products.length,
      usersCount: memoryStore.users.length,
      lowStockCount: lowStockProducts.length,
    },
    recentOrders: memoryStore.orders,
    lowStockProducts,
    users: memoryStore.users.map(({ password: _p, ...u }) => u),
    subscribers: memoryStore.subscribers,
  });
}
