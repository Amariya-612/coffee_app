import { Router } from 'express';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter, paymentLimiter } from '../middleware/rateLimiters.js';
import { imageUpload } from '../middleware/upload.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
  addressSchema,
  categorySchema,
  regionSchema,
  productCreateSchema,
  productUpdateSchema,
  addToCartSchema,
  updateCartItemSchema,
  mergeCartSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  initPaymentSchema,
  reviewSchema,
  wishlistSchema,
  newsletterSchema,
  updateCustomerStatusSchema,
} from '../validators/schemas.js';

import * as authCtrl from '../controllers/authController.js';
import * as productCtrl from '../controllers/productController.js';
import * as catalogCtrl from '../controllers/catalogController.js';
import * as cartCtrl from '../controllers/cartController.js';
import * as orderCtrl from '../controllers/orderController.js';
import * as paymentCtrl from '../controllers/paymentController.js';
import * as socialCtrl from '../controllers/socialController.js';
import * as userCtrl from '../controllers/userController.js';
import * as adminCtrl from '../controllers/adminController.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'Buna Coffee API',
    version: 'v1',
    timestamp: new Date().toISOString(),
  });
});

// Auth
router.post('/auth/register', authLimiter, validate(registerSchema), authCtrl.register);
router.post('/auth/login', authLimiter, validate(loginSchema), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', authenticate, authCtrl.me);
router.post(
  '/auth/change-password',
  authenticate,
  validate(changePasswordSchema),
  authCtrl.changePassword
);

// Products
router.get('/products', optionalAuth, productCtrl.listProducts);
router.get('/products/:id', productCtrl.getProductById);
router.post(
  '/products',
  authenticate,
  authorize('ADMIN'),
  imageUpload.single('imageFile'),
  validate(productCreateSchema),
  productCtrl.createProduct
);
router.put(
  '/products/:id',
  authenticate,
  authorize('ADMIN'),
  imageUpload.single('imageFile'),
  validate(productUpdateSchema),
  productCtrl.updateProduct
);
router.delete('/products/:id', authenticate, authorize('ADMIN'), productCtrl.deleteProduct);

// Product Reviews
router.get('/products/:id/reviews', socialCtrl.listProductReviews);
router.post(
  '/products/:id/reviews',
  authenticate,
  validate(reviewSchema),
  socialCtrl.createOrUpdateReview
);
router.get('/reviews/recent', socialCtrl.listRecentReviews);

// Categories
router.get('/categories', catalogCtrl.listCategories);
router.post(
  '/categories',
  authenticate,
  authorize('ADMIN'),
  validate(categorySchema),
  catalogCtrl.createCategory
);
router.put(
  '/categories/:id',
  authenticate,
  authorize('ADMIN'),
  validate(categorySchema.partial()),
  catalogCtrl.updateCategory
);
router.delete('/categories/:id', authenticate, authorize('ADMIN'), catalogCtrl.deleteCategory);

// Regions
router.get('/regions', catalogCtrl.listRegions);
router.get('/regions/:id', catalogCtrl.getRegionById);
router.post(
  '/regions',
  authenticate,
  authorize('ADMIN'),
  validate(regionSchema),
  catalogCtrl.createRegion
);
router.put(
  '/regions/:id',
  authenticate,
  authorize('ADMIN'),
  validate(regionSchema.partial()),
  catalogCtrl.updateRegion
);

// Cart
router.get('/cart', authenticate, cartCtrl.getCart);
router.post('/cart/items', authenticate, validate(addToCartSchema), cartCtrl.addCartItem);
router.post('/cart/merge', authenticate, validate(mergeCartSchema), cartCtrl.mergeGuestCart);
router.put(
  '/cart/items/:id',
  authenticate,
  validate(updateCartItemSchema),
  cartCtrl.updateCartItem
);
router.delete('/cart/items/:id', authenticate, cartCtrl.removeCartItem);
router.delete('/cart', authenticate, cartCtrl.clearCart);

// Orders
router.post('/orders', authenticate, validate(createOrderSchema), orderCtrl.createOrder);
router.get('/orders', authenticate, orderCtrl.listMyOrders);
router.get('/orders/track/:orderNumber', authenticate, orderCtrl.trackOrderByNumber);
router.get('/orders/:id', authenticate, orderCtrl.getOrderById);

// Payments
router.post(
  '/payments/initialize',
  authenticate,
  paymentLimiter,
  validate(initPaymentSchema),
  paymentCtrl.initPayment
);
router.post('/payments/webhook', paymentLimiter, paymentCtrl.paymentWebhook);
router.post('/payments/:id/sandbox-verify', authenticate, paymentCtrl.verifySandboxPayment);
router.get('/payments/:id/status', authenticate, paymentCtrl.getPaymentStatus);

// Wishlist
router.get('/wishlist', authenticate, socialCtrl.listWishlist);
router.post('/wishlist', authenticate, validate(wishlistSchema), socialCtrl.addToWishlist);
router.delete('/wishlist/:productId', authenticate, socialCtrl.removeFromWishlist);

// Newsletter
router.post('/newsletter', validate(newsletterSchema), socialCtrl.subscribeNewsletter);

// User Profile & Addresses
router.get('/users/profile', authenticate, userCtrl.getProfile);
router.put('/users/profile', authenticate, validate(updateProfileSchema), userCtrl.updateProfile);
router.get('/users/addresses', authenticate, userCtrl.listAddresses);
router.post('/users/addresses', authenticate, validate(addressSchema), userCtrl.createAddress);
router.put(
  '/users/addresses/:id',
  authenticate,
  validate(addressSchema.partial()),
  userCtrl.updateAddress
);
router.delete('/users/addresses/:id', authenticate, userCtrl.deleteAddress);

// Admin
router.get('/admin/dashboard', authenticate, authorize('ADMIN'), adminCtrl.getDashboardStats);
router.get('/admin/orders', authenticate, authorize('ADMIN'), adminCtrl.listAllOrders);
router.put(
  '/admin/orders/:id/status',
  authenticate,
  authorize('ADMIN'),
  validate(updateOrderStatusSchema),
  adminCtrl.updateOrderStatus
);
router.get('/admin/customers', authenticate, authorize('ADMIN'), adminCtrl.listCustomers);
router.put(
  '/admin/customers/:id/status',
  authenticate,
  authorize('ADMIN'),
  validate(updateCustomerStatusSchema),
  adminCtrl.updateCustomerStatus
);
router.get('/admin/inventory', authenticate, authorize('ADMIN'), adminCtrl.getInventory);

export default router;
