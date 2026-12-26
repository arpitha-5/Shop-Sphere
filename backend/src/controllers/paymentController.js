import {
  getRazorpayClient,
  verifyRazorpaySignature,
} from '../services/paymentService.js';

export async function createPaymentOrder(req, res) {
  try {
    const { amount, currency = 'USD' } = req.body;
    const numericAmount = Number(amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      numericAmount > 10000000 ||
      !['USD', 'EUR', 'GBP', 'INR'].includes(currency)
    ) {
      return res.status(400).json({ message: 'Valid positive amount required' });
    }

    const rzp = getRazorpayClient();
    if (!rzp) {
      if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({ message: 'Payment gateway is unavailable' });
      }
      return res.json({
        mode: 'mock',
        orderId: `arpitha_preview_${Date.now()}`,
        amount: Math.round(numericAmount * 100),
        currency,
      });
    }

    const order = await rzp.orders.create({
      amount: Math.round(numericAmount * 100),
      currency,
      receipt: `rcpt_${Date.now()}`,
    });

    return res.json({
      mode: 'live',
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Payment order creation failed:', err);
    return res.status(500).json({ message: 'Unable to create payment order' });
  }
}

export async function verifyPayment(req, res) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      mode,
    } = req.body;

    if (mode === 'mock' && process.env.NODE_ENV !== 'production') {
      return res.json({
        verified: true,
        mode: 'mock',
        paymentId: razorpay_payment_id,
      });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ verified: false, message: 'Payment proof is incomplete' });
    }

    const valid = verifyRazorpaySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!valid) {
      return res.status(400).json({
        verified: false,
        message: 'Payment signature verification failed',
      });
    }

    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({ verified: false, message: 'Payment gateway is unavailable' });
    }
    const payment = await rzp.payments.fetch(razorpay_payment_id);
    if (payment.order_id !== razorpay_order_id || payment.status !== 'captured') {
      return res.status(400).json({
        verified: false,
        message: 'Payment is not captured for this order',
      });
    }

    return res.json({
      verified: true,
      mode: 'live',
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error('Payment verification failed:', err);
    return res.status(500).json({ message: 'Unable to verify payment' });
  }
}
