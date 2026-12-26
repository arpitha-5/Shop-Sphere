import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import {
  addProductReview,
  createProduct,
  deleteProduct,
  getAllReviews,
  getProductById,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import {
  addToCart,
  getCart,
  getWishlist,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import {
  cancelOrder,
  createOrder,
  getAdminDashboard,
  getMyOrders,
  getOrderById,
  requestOrderReturn,
  updateOrderStatus,
} from '../controllers/orderController.js';
import {
  createPaymentOrder,
  verifyPayment,
} from '../controllers/paymentController.js';
import {
  conciergeRecommend,
  createAddress,
  createCoupon,
  deleteAddress,
  deleteCoupon,
  getAddresses,
  getCoupons,
  subscribeNewsletter,
  toggleWishlistApi,
  validateCoupon,
} from '../controllers/featureController.js';
import {
  optionalAuth,
  protect,
  requireAdmin,
} from '../middleware/authMiddleware.js';

const router = Router();

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', protect, getMe);

// Products & Reviews
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/products', protect, requireAdmin, createProduct);
router.put('/products/:id', protect, requireAdmin, updateProduct);
router.delete('/products/:id', protect, requireAdmin, deleteProduct);
router.get('/reviews', getAllReviews);
router.post('/products/:id/reviews', optionalAuth, addProductReview);

// Cart & Wishlist
router.get('/cart', protect, getCart);
router.post('/cart', protect, addToCart);
router.put('/cart/:id', protect, updateCartItem);
router.delete('/cart/:id', protect, removeCartItem);
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/toggle', protect, toggleWishlistApi);

// Coupons
router.get('/coupons', getCoupons);
router.post('/coupons/validate', validateCoupon);
router.post('/coupons', protect, requireAdmin, createCoupon);
router.delete('/coupons/:code', protect, requireAdmin, deleteCoupon);

// Addresses
router.get('/addresses', protect, getAddresses);
router.post('/addresses', protect, createAddress);
router.delete('/addresses/:id', protect, deleteAddress);

// Orders & Lifecycle
router.post('/orders', protect, createOrder);
router.get('/orders/my-orders', protect, getMyOrders);
router.get('/orders/:id', protect, getOrderById);
router.put('/orders/:id/status', protect, requireAdmin, updateOrderStatus);
router.post('/orders/:id/cancel', protect, cancelOrder);
router.post('/orders/:id/return', protect, requestOrderReturn);

// Payments
router.post('/payments/create', protect, createPaymentOrder);
router.post('/payments/verify', protect, verifyPayment);

// Newsletter & Style Concierge
router.post('/newsletter/subscribe', subscribeNewsletter);
router.post('/concierge/recommend', conciergeRecommend);

// Admin Analytics
router.get('/admin/dashboard', protect, requireAdmin, getAdminDashboard);

export default router;
