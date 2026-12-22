import { z } from 'zod';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(25).optional().or(z.literal('')),
  password: strongPassword,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: strongPassword,
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(25).optional().or(z.literal('')),
  avatarUrl: z.string().trim().max(500).optional().or(z.literal('')),
});

export const addressSchema = z.object({
  label: z.string().trim().max(50).optional().default('Home'),
  region: z.string().trim().min(2, 'Region is required').max(80),
  city: z.string().trim().min(2, 'City is required').max(80),
  streetAddress: z.string().trim().min(3, 'Street address is required').max(250),
  deliveryInstructions: z.string().trim().max(400).optional().or(z.literal('')),
  isDefault: z.boolean().optional().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).optional().default(0),
});

export const regionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(5).max(1000),
  altitude: z.string().trim().max(80).optional(),
  harvestSeason: z.string().trim().max(80).optional(),
  flavorProfile: z.string().trim().max(200).optional(),
  image: z.string().trim().max(500).optional(),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive('Price must be greater than zero'),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  image: z.string().trim().min(1).max(500).optional(),
  gallery: z.array(z.string().trim().max(500)).optional().default([]),
  stock: z.coerce.number().int().min(0).default(0),
  roastLevel: z.enum(['LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK']).default('MEDIUM'),
  processingMethod: z.string().trim().min(2).max(80).default('Washed'),
  coffeeVariety: z.string().trim().min(2).max(100).default('Ethiopian Heirloom'),
  flavorNotes: z
    .union([z.array(z.string().trim()), z.string()])
    .transform((val) =>
      Array.isArray(val)
        ? val.filter(Boolean)
        : val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
    )
    .default([]),
  weight: z.string().trim().min(1).max(30).default('250g'),
  availableWeights: z
    .union([z.array(z.string().trim()), z.string()])
    .transform((val) =>
      Array.isArray(val)
        ? val.filter(Boolean)
        : val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
    )
    .default(['250g', '500g', '1kg']),
  isDrink: z.coerce.boolean().optional().default(false),
  categoryId: z.string().trim().min(1, 'Category is required'),
  regionId: z.string().trim().min(1, 'Region is required'),
  isFeatured: z.coerce.boolean().optional().default(false),
  isActive: z.coerce.boolean().optional().default(true),
});

export const productUpdateSchema = productCreateSchema.partial();

export const addToCartSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  selectedSize: z.string().trim().max(30).optional().default('250g'),
  customization: z
    .object({
      sugar: z.string().max(40).optional(),
      milk: z.string().max(40).optional(),
      grind: z.string().max(40).optional(),
    })
    .optional()
    .nullable(),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(50),
});

export const mergeCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
        selectedSize: z.string().trim().max(30).optional().default('250g'),
        customization: z
          .object({
            sugar: z.string().max(40).optional(),
            milk: z.string().max(40).optional(),
            grind: z.string().max(40).optional(),
          })
          .optional()
          .nullable(),
      })
    )
    .max(50),
});

export const createOrderSchema = z.object({
  addressId: z.string().trim().optional().nullable(),
  shippingName: z.string().trim().min(2, 'Full name is required').max(120),
  shippingEmail: z.string().trim().email('Valid email is required'),
  shippingPhone: z.string().trim().min(7, 'Phone number is required').max(25),
  shippingRegion: z.string().trim().min(2, 'Region is required').max(80),
  shippingCity: z.string().trim().min(2, 'City is required').max(80),
  shippingAddress: z.string().trim().min(3, 'Delivery address is required').max(250),
  deliveryInstructions: z.string().trim().max(400).optional().or(z.literal('')),
  paymentMethod: z.enum(['COD', 'TELEBIRR', 'CHAPA', 'SANDBOX']).default('COD'),
  promoCode: z.string().trim().max(40).optional().or(z.literal('')),
  saveAddress: z.boolean().optional().default(false),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z
    .enum([
      'ORDER_PLACED',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED',
    ])
    .optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
  note: z.string().trim().max(300).optional(),
  estimatedDelivery: z.string().trim().max(120).optional(),
});

export const initPaymentSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
  provider: z.enum(['CHAPA', 'TELEBIRR', 'SANDBOX']).optional(),
  returnUrl: z.string().trim().url().optional(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be 1 to 5').max(5),
  comment: z.string().trim().min(5, 'Please write at least 5 characters').max(1000),
});

export const wishlistSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

export const updateCustomerStatusSchema = z.object({
  isActive: z.boolean(),
});
