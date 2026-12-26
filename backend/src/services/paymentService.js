import crypto, { timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (
    !keyId ||
    !keySecret ||
    /^(your_|replace_|change_me|placeholder)/i.test(keyId) ||
    /^(your_|replace_|change_me|placeholder)/i.test(keySecret)
  ) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function verifyRazorpaySignature({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (
    !secret ||
    secret.includes('placeholder') ||
    !razorpay_order_id ||
    !razorpay_payment_id ||
    typeof razorpay_signature !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(razorpay_signature)
  ) {
    return false;
  }
  const generated = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest();
  const supplied = Buffer.from(razorpay_signature, 'hex');
  return generated.length === supplied.length && timingSafeEqual(generated, supplied);
}

export function computeServerTotals({ items, productsCatalog, coupon, deliveryMethod }) {
  let subtotal = 0;
  for (const item of items) {
    const dbProd = productsCatalog.find((p) => p.id === item.productId);
    if (!dbProd) throw new Error(`Product ${item.productId} is unavailable`);
    const unitPrice = dbProd.price;
    const qty = Math.max(1, Math.min(99, Number(item.quantity) || 1));
    subtotal += unitPrice * qty;
  }

  let discount = 0;
  if (coupon && subtotal >= coupon.minOrder) {
    if (coupon.discountType === 'percent') {
      const raw = (subtotal * coupon.discountValue) / 100;
      discount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
    } else {
      discount = coupon.discountValue;
    }
  }
  discount = Number(Math.min(discount, subtotal).toFixed(2));
  const afterDiscount = Math.max(0, subtotal - discount);

  let shippingFee = 0;
  if (items.length > 0) {
    if (deliveryMethod === 'same-day') shippingFee = 28;
    else if (deliveryMethod === 'express') shippingFee = subtotal >= 350 ? 0 : 18;
    else shippingFee = subtotal >= 200 ? 0 : 12;
  }

  const tax = Number((afterDiscount * 0.08).toFixed(2));
  const total = Number((afterDiscount + tax + shippingFee).toFixed(2));

  return { subtotal, discount, tax, shippingFee, total };
}
