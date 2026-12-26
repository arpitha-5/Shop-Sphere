import { CartItem, Coupon, CurrencyCode } from '@/types';

export interface CartTotals {
  subtotal: number;
  discount: number;
  tax: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
}

export const FREE_SHIPPING_THRESHOLD = 200;

const CURRENCY_RATES: Record<CurrencyCode, { rate: number; locale: string }> = {
  USD: { rate: 1, locale: 'en-US' },
  EUR: { rate: 0.92, locale: 'de-DE' },
  GBP: { rate: 0.79, locale: 'en-GB' },
  INR: { rate: 84, locale: 'en-IN' },
};

export function calculateCartTotals(
  items: CartItem[],
  appliedCoupon: Coupon | null,
  deliveryMethod: 'standard' | 'express' | 'same-day' = 'standard'
): CartTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
    if (appliedCoupon.discountType === 'percent') {
      const rawDiscount = (subtotal * appliedCoupon.discountValue) / 100;
      discount = appliedCoupon.maxDiscount
        ? Math.min(rawDiscount, appliedCoupon.maxDiscount)
        : rawDiscount;
    } else {
      discount = appliedCoupon.discountValue;
    }
  }
  discount = Number(Math.min(discount, subtotal).toFixed(2));

  const discountedSubtotal = Math.max(0, subtotal - discount);

  let shippingFee = 0;
  if (items.length > 0) {
    if (deliveryMethod === 'same-day') {
      shippingFee = 28;
    } else if (deliveryMethod === 'express') {
      shippingFee = subtotal >= 350 ? 0 : 18;
    } else {
      shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 12;
    }
  }

  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + tax + shippingFee).toFixed(2));
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    tax,
    shippingFee,
    total,
    freeShippingRemaining: Number(freeShippingRemaining.toFixed(2)),
  };
}

export function formatCurrency(
  amountUsd: number,
  currency: CurrencyCode = 'USD'
): string {
  const cfg = CURRENCY_RATES[currency] ?? CURRENCY_RATES.USD;
  const converted = amountUsd * cfg.rate;
  const showDecimals = currency !== 'INR' && converted % 1 !== 0;

  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: currency === 'INR' ? 0 : 2,
  }).format(converted);
}
