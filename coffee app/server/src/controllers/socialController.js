import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { formatProduct } from '../utils/pricing.js';

// Reviews
export const listProductReviews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const reviews = await prisma.review.findMany({
    where: { productId: id },
    include: {
      user: { select: { id: true, fullName: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return sendSuccess(res, reviews, 'Reviews retrieved successfully');
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { id: productId } = req.params;
  const { rating, comment } = req.body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const review = await prisma.$transaction(async (tx) => {
    const saved = await tx.review.upsert({
      where: {
        userId_productId: { userId: req.user.id, productId },
      },
      update: { rating, comment, isDemo: false },
      create: {
        userId: req.user.id,
        productId,
        rating,
        comment,
        isDemo: false,
      },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    const stats = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        avgRating: Number((stats._avg.rating || 0).toFixed(1)),
        reviewCount: stats._count.id,
      },
    });

    return saved;
  });

  return sendSuccess(res, review, 'Review submitted successfully', 201);
});

export const listRecentReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { rating: { gte: 4 } },
    include: {
      user: { select: { fullName: true, avatarUrl: true } },
      product: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
  });
  return sendSuccess(res, reviews, 'Featured reviews retrieved');
});

// Wishlist
export const listWishlist = asyncHandler(async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.user.id },
    include: {
      product: {
        include: {
          region: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return sendSuccess(
    res,
    items.map((item) => ({
      id: item.id,
      productId: item.productId,
      createdAt: item.createdAt,
      product: formatProduct(item.product),
    })),
    'Wishlist retrieved successfully'
  );
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const item = await prisma.wishlist.upsert({
    where: {
      userId_productId: { userId: req.user.id, productId },
    },
    update: {},
    create: {
      userId: req.user.id,
      productId,
    },
    include: {
      product: {
        include: {
          region: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  return sendSuccess(
    res,
    { ...item, product: formatProduct(item.product) },
    'Added to wishlist',
    201
  );
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  await prisma.wishlist.deleteMany({
    where: { userId: req.user.id, productId },
  });
  return sendSuccess(res, null, 'Removed from wishlist');
});

// Newsletter
export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  if (existing) {
    return sendSuccess(res, existing, 'You are already subscribed to Buna Coffee updates.');
  }
  const subscriber = await prisma.newsletterSubscriber.create({ data: { email } });
  return sendSuccess(res, subscriber, 'Thank you for subscribing to Buna Coffee!', 201);
});
