import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [
      {
        productId: String,
        name: String,
        brand: String,
        image: String,
        price: Number,
        quantity: Number,
        selectedColor: String,
        selectedSize: String,
      },
    ],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    deliveryMethod: { type: String, default: 'express' },
    paymentMethod: { type: String, default: 'razorpay' },
    paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Refunded'], default: 'Paid' },
    paymentId: { type: String, unique: true, sparse: true },
    currency: { type: String, default: 'USD' },
    subtotal: Number,
    discount: { type: Number, default: 0 },
    tax: Number,
    shippingFee: Number,
    total: Number,
    couponCode: String,
    status: {
      type: String,
      enum: [
        'Pending',
        'Confirmed',
        'Processing',
        'Packed',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
        'Return Requested',
      ],
      default: 'Confirmed',
    },
    estimatedDelivery: String,
    timeline: [
      {
        status: String,
        timestamp: String,
        description: String,
        completed: Boolean,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
