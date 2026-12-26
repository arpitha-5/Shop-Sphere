import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { clearCart } from '@/store/cartSlice';
import { createOrder } from '@/store/ordersSlice';
import { calculateCartTotals, formatCurrency } from '@/utils/pricing';
import { orderService, paymentService } from '@/services/shopService';
import { Order } from '@/types';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState } from '@/components/ui/Primitives';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Phone number is required'),
  line1: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State / Region is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const STEPS = [
  'Information',
  'Shipping Address',
  'Delivery Method',
  'Payment',
  'Confirmation',
];

export const CheckoutPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { items, appliedCoupon } = useAppSelector((s) => s.cart);
  const { user, addresses } = useAppSelector((s) => s.auth);
  const currency = useAppSelector((s) => s.theme.currency);

  const [step, setStep] = useState<number>(0);
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'same-day'>(
    'express'
  );
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'card' | 'upi' | 'mock'>(
    'razorpay'
  );
  const [processingPayment, setProcessingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name ?? defaultAddr?.fullName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? defaultAddr?.phone ?? '',
      line1: defaultAddr?.line1 ?? '',
      city: defaultAddr?.city ?? '',
      state: defaultAddr?.state ?? '',
      postalCode: defaultAddr?.postalCode ?? '',
      country: defaultAddr?.country ?? 'United States',
    },
  });

  const totals = calculateCartTotals(items, appliedCoupon, deliveryMethod);

  if (items.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <EmptyState
          icon={<Truck size={26} />}
          title="Your Checkout Bag is Empty"
          description="Add curated items to your shopping bag before proceeding to checkout."
          action={
            <Link to="/shop" className="ss-btn-primary px-7 py-3 text-xs font-semibold">
              Browse Catalog
            </Link>
          }
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          icon={<ShieldCheck size={26} />}
          title="Sign in to continue"
          description="Create an account or sign in before checkout so your order and payment can be securely associated with you."
          action={
            <Link to="/auth" className="ss-btn-primary px-7 py-3 text-xs font-semibold">
              Sign In or Create Account
            </Link>
          }
        />
      </div>
    );
  }

  const nextStepFromInfo = async () => {
    const valid = await trigger(['fullName', 'email', 'phone']);
    if (valid) setStep(1);
  };

  const nextStepFromAddress = async () => {
    const valid = await trigger(['line1', 'city', 'state', 'postalCode', 'country']);
    if (valid) setStep(2);
  };

  const onCompleteOrder = async (values: CheckoutFormValues) => {
    setProcessingPayment(true);
    try {
      let razorpayOrderId: string;
      let razorpaySignature: string | undefined;
      let paymentId: string;
      let paymentMode: 'live' | 'mock';

      if (paymentMethod === 'mock' && import.meta.env.DEV) {
        razorpayOrderId = `preview_order_${Date.now()}`;
        paymentId = `pay_preview_${Date.now().toString(36)}`;
        paymentMode = 'mock';
        const verification = await paymentService.verifyPayment({
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: paymentId,
          mode: paymentMode,
        });
        if (!verification?.verified) {
          throw new Error('The local payment preview could not be verified.');
        }
      } else {
        const rzpOrder = await paymentService.createRazorpayOrder(totals.total, currency);
        if (!rzpOrder || rzpOrder.mode !== 'live') {
          throw new Error('Razorpay is unavailable. Configure the payment gateway and try again.');
        }
        const paymentProof = await paymentService.openCheckout(
          rzpOrder,
          { name: values.fullName, email: user.email, contact: values.phone },
          'Arpitha order'
        );
        if (!paymentProof) {
          toast.error('Payment was cancelled or the payment window could not be opened.');
          return;
        }
        const verification = await paymentService.verifyPayment(paymentProof);
        if (!verification?.verified || !verification.paymentId) {
          throw new Error('Payment verification failed. Your order was not submitted.');
        }
        razorpayOrderId = paymentProof.razorpay_order_id;
        razorpaySignature = paymentProof.razorpay_signature;
        paymentId = verification.paymentId;
        paymentMode = 'live';
      }

      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: Order = {
        id: orderId,
        userId: user.id,
        customerName: values.fullName,
        customerEmail: user.email,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.product.name,
          brand: i.product.brand,
          image: i.product.images[0],
          price: i.product.price,
          quantity: i.quantity,
          selectedColor: i.selectedColor,
          selectedSize: i.selectedSize,
        })),
        shippingAddress: {
          id: `addr-${Date.now()}`,
          fullName: values.fullName,
          phone: values.phone,
          line1: values.line1,
          city: values.city,
          state: values.state,
          postalCode: values.postalCode,
          country: values.country,
          label: 'Home',
        },
        deliveryMethod,
        paymentMethod: paymentMode === 'mock' ? 'mock' : paymentMethod,
        paymentStatus: 'Paid',
        paymentId,
        currency,
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        shippingFee: totals.shippingFee,
        total: totals.total,
        couponCode: appliedCoupon?.code,
        status: 'Confirmed',
        estimatedDelivery:
          deliveryMethod === 'same-day'
            ? 'Today by 9:00 PM'
            : deliveryMethod === 'express'
            ? 'In 1–2 business days'
            : 'In 3–5 business days',
        createdAt: new Date().toISOString(),
        timeline: [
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
        ],
      };

      const savedOrder = await orderService.createOrder({
        ...newOrder,
        razorpayOrderId,
        razorpaySignature,
        paymentMode,
      });
      if (!savedOrder) {
        throw new Error(`Payment was verified, but the order could not be saved. Contact support with payment ID ${paymentId}.`);
      }
      dispatch(createOrder(savedOrder));
      dispatch(clearCart());
      setConfirmedOrder(savedOrder);
      setStep(4);
      toast.success('Order confirmed!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to complete checkout.');
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
      {/* Progress Indicator */}
      <div className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">
          Secure Checkout
        </h1>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {STEPS.map((label, idx) => {
            const done = idx < step || step === 4;
            const active = idx === step;
            return (
              <div key={label} className="flex items-center gap-2 shrink-0">
                <div
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : active
                      ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                      : 'bg-[var(--ss-surface-elevated)] text-[var(--ss-text-muted)]'
                  }`}
                >
                  {done ? <Check size={13} /> : idx + 1}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    active ? 'text-[var(--ss-text)]' : 'text-[var(--ss-text-muted)]'
                  }`}
                >
                  {label}
                </span>
                {idx < STEPS.length - 1 && (
                  <div className="w-6 sm:w-12 h-px bg-[var(--ss-border)] mx-1" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirmation Screen */}
      {step === 4 && confirmedOrder ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="ss-card p-8 sm:p-14 max-w-2xl mx-auto text-center space-y-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 size={44} />
          </motion.div>

          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[var(--ss-accent)] font-semibold">
              Order Confirmed
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
              Thank You, {confirmedOrder.customerName.split(' ')[0]}
            </h2>
            <p className="text-sm text-[var(--ss-text-muted)] mt-2">
              Confirmation dispatched to <strong>{confirmedOrder.customerEmail}</strong>
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] grid grid-cols-2 sm:grid-cols-3 gap-4 text-left text-xs">
            <div>
              <span className="text-[var(--ss-text-muted)] block">Order Number</span>
              <strong className="text-sm">{confirmedOrder.id}</strong>
            </div>
            <div>
              <span className="text-[var(--ss-text-muted)] block">Total Paid</span>
              <strong className="text-sm">{formatCurrency(confirmedOrder.total, currency)}</strong>
            </div>
            <div>
              <span className="text-[var(--ss-text-muted)] block">Estimated Arrival</span>
              <strong className="text-sm">{confirmedOrder.estimatedDelivery}</strong>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/orders/track?id=${confirmedOrder.id}`)}
              className="ss-btn-primary px-7 py-3 text-xs font-semibold inline-flex items-center gap-2"
            >
              <PackageCheck size={16} /> Track Order Live
            </button>
            <Link
              to="/shop"
              className="ss-btn-outline px-7 py-3 text-xs font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Multi-Step Form */}
          <form
            onSubmit={handleSubmit(onCompleteOrder)}
            className="lg:col-span-7 ss-card p-6 sm:p-8 space-y-6"
          >
            {/* STEP 0: Customer Info */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold">
                  01. Client Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Full Name</label>
                    <input
                      {...register('fullName')}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-rose-500 mt-1">{errors.fullName.message}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Email</label>
                      <input
                        {...register('email')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                      {errors.email && (
                        <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Phone</label>
                      <input
                        {...register('phone')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                      {errors.phone && (
                        <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={nextStepFromInfo}
                  className="ss-btn-primary px-7 py-3 text-xs font-semibold"
                >
                  Continue to Shipping Address
                </button>
              </div>
            )}

            {/* STEP 1: Shipping Address */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold">
                  02. Shipping Destination
                </h2>

                {addresses.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setValue('line1', addr.line1);
                          setValue('city', addr.city);
                          setValue('state', addr.state);
                          setValue('postalCode', addr.postalCode);
                          setValue('country', addr.country);
                          toast.success(`Selected ${addr.label} address`);
                        }}
                        className="p-3.5 rounded-xl border border-[var(--ss-border)] hover:border-[var(--ss-accent)] text-left text-xs space-y-1"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-[var(--ss-accent)]">
                          <MapPin size={13} /> {addr.label}
                        </div>
                        <p className="font-medium text-[var(--ss-text)]">{addr.line1}</p>
                        <p className="text-[var(--ss-text-muted)]">
                          {addr.city}, {addr.state} {addr.postalCode}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Street Address</label>
                    <input
                      {...register('line1')}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                    />
                    {errors.line1 && (
                      <p className="text-xs text-rose-500 mt-1">{errors.line1.message}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">City</label>
                      <input
                        {...register('city')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">State</label>
                      <input
                        {...register('state')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Postal Code</label>
                      <input
                        {...register('postalCode')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Country</label>
                      <input
                        {...register('country')}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--ss-bg)] border border-[var(--ss-border)] text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="ss-btn-outline px-6 py-3 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={nextStepFromAddress}
                    className="ss-btn-primary px-7 py-3 text-xs font-semibold"
                  >
                    Continue to Delivery
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Delivery Method */}
            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold">
                  03. Delivery Speed
                </h2>
                <div className="space-y-3">
                  {[
                    {
                      id: 'standard' as const,
                      title: 'Standard Insured Courier (3–5 Days)',
                      price: totals.subtotal >= 200 ? 'Complimentary' : '$12',
                    },
                    {
                      id: 'express' as const,
                      title: 'Priority Express Air (1–2 Business Days)',
                      price: totals.subtotal >= 350 ? 'Complimentary' : '$18',
                    },
                    {
                      id: 'same-day' as const,
                      title: 'Same-Day White-Glove Courier',
                      price: '$28',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryMethod(opt.id)}
                      className={`w-full p-4 rounded-xl border flex items-center justify-between text-left transition-all ${
                        deliveryMethod === opt.id
                          ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)]'
                          : 'border-[var(--ss-border)]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{opt.title}</p>
                        <p className="text-xs text-[var(--ss-text-muted)] mt-0.5">
                          Tracked door-to-door with signature protection
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[var(--ss-accent)]">
                        {opt.price}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="ss-btn-outline px-6 py-3 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="ss-btn-primary px-7 py-3 text-xs font-semibold"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Payment */}
            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold">
                  04. Payment Method
                </h2>

                <div className="p-3.5 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] text-xs space-y-1">
                  <span className="text-[var(--ss-text-muted)]">Shipping to:</span>
                  <p className="font-semibold">
                    {getValues('fullName')} · {getValues('line1')}, {getValues('city')}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'razorpay' as const,
                      title: 'Razorpay Checkout',
                      sub: 'Verified order & signature capture',
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card',
                      sub: 'Visa, Mastercard, Amex',
                    },
                    {
                      id: 'upi' as const,
                      title: 'UPI / Instant Pay',
                      sub: 'Instant settlement',
                    },
                    {
                      id: 'mock' as const,
                      title: 'Store Preview Payment',
                      sub: 'Instant local test verification',
                    },
                  ].filter((pm) => pm.id !== 'mock' || import.meta.env.DEV).map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        paymentMethod === pm.id
                          ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)]'
                          : 'border-[var(--ss-border)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        <CreditCard size={15} className="text-[var(--ss-accent)]" />
                        {pm.title}
                      </div>
                      <p className="text-xs text-[var(--ss-text-muted)] mt-1">{pm.sub}</p>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--ss-text-muted)]">
                  <Lock size={14} className="text-emerald-600" />
                  <span>256-bit TLS encrypted & server-verified totals</span>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="ss-btn-outline px-6 py-3 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={processingPayment}
                    className="flex-1 ss-btn-primary py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60"
                  >
                    <ShieldCheck size={17} />
                    {processingPayment
                      ? 'Verifying Payment...'
                      : `Pay ${formatCurrency(totals.total, currency)}`}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 ss-card p-6 space-y-5 lg:sticky lg:top-24">
            <h3 className="font-display text-xl font-semibold">
              In Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h3>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-14 h-16 rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]">
                    <SafeImage
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{item.product.name}</p>
                    <p className="text-[11px] text-[var(--ss-text-muted)]">
                      {item.selectedColor} · {item.selectedSize} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold">
                    {formatCurrency(item.product.price * item.quantity, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-4 border-t border-[var(--ss-border)]">
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal, currency)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatCurrency(totals.discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Shipping ({deliveryMethod})</span>
                <span>
                  {totals.shippingFee === 0
                    ? 'Complimentary'
                    : formatCurrency(totals.shippingFee, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Estimated Tax (8%)</span>
                <span>{formatCurrency(totals.tax, currency)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-3 border-t border-[var(--ss-border)]">
                <span>Total</span>
                <span>{formatCurrency(totals.total, currency)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
