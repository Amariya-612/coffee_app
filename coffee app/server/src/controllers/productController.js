import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { formatProduct } from '../utils/pricing.js';
import { persistUploadedImage } from '../middleware/upload.js';

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const listProducts = asyncHandler(async (req, res) => {
  const {
    search,
    region,
    category,
    roastLevel,
    minPrice,
    maxPrice,
    featured,
    isDrink,
    sort = 'popular',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const where = {};
  if (!(includeInactive === 'true' && req.user?.role === 'ADMIN')) {
    where.isActive = true;
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { processingMethod: { contains: q, mode: 'insensitive' } },
      { region: { name: { contains: q, mode: 'insensitive' } } },
      { category: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }

  if (region && String(region).toLowerCase() !== 'all') {
    const r = String(region).trim();
    where.region = {
      OR: [{ id: r }, { slug: { equals: r, mode: 'insensitive' } }, { name: { equals: r, mode: 'insensitive' } }],
    };
  }

  if (category && String(category).toLowerCase() !== 'all') {
    const c = String(category).trim();
    where.category = {
      OR: [{ id: c }, { slug: { equals: c, mode: 'insensitive' } }, { name: { equals: c, mode: 'insensitive' } }],
    };
  }

  if (roastLevel && ['LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK'].includes(String(roastLevel).toUpperCase())) {
    where.roastLevel = String(roastLevel).toUpperCase();
  }

  if (minPrice !== undefined && minPrice !== '') {
    where.price = { ...(where.price || {}), gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.price = { ...(where.price || {}), lte: Number(maxPrice) };
  }
  if (featured === 'true') where.isFeatured = true;
  if (isDrink === 'true') where.isDrink = true;
  if (isDrink === 'false') where.isDrink = false;

  const orderByMap = {
    popular: [{ salesCount: 'desc' }, { avgRating: 'desc' }],
    price_asc: [{ price: 'asc' }],
    price_desc: [{ price: 'desc' }],
    newest: [{ createdAt: 'desc' }],
    rating: [{ avgRating: 'desc' }, { reviewCount: 'desc' }],
  };
  const orderBy = orderByMap[sort] || orderByMap.popular;

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        region: { select: { id: true, name: true, slug: true, altitude: true } },
      },
      orderBy,
      skip,
      take: limitNum,
    }),
    prisma.product.count({ where }),
  ]);

  return sendSuccess(
    res,
    items.map(formatProduct),
    'Products retrieved successfully',
    200,
    {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    }
  );
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      region: {
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          altitude: true,
          harvestSeason: true,
          flavorProfile: true,
        },
      },
      reviews: {
        include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      OR: [{ regionId: product.regionId }, { categoryId: product.categoryId }],
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      region: { select: { id: true, name: true, slug: true } },
    },
    take: 4,
    orderBy: { salesCount: 'desc' },
  });

  return sendSuccess(
    res,
    {
      product: formatProduct(product),
      relatedProducts: related.map(formatProduct),
    },
    'Product retrieved successfully'
  );
});

export const createProduct = asyncHandler(async (req, res) => {
  const uploadedUrl = req.file ? await persistUploadedImage(req.file) : null;
  const data = req.body;
  const image = uploadedUrl || data.image || '/images/coffee-blend.jpg';
  const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);

  let slug = baseSlug;
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) {
    slug = `${baseSlug}-${Date.now().toString(36)}`;
  }

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      compareAtPrice: data.compareAtPrice || null,
      image,
      gallery: data.gallery?.length ? data.gallery : [image],
      stock: data.stock,
      roastLevel: data.roastLevel,
      processingMethod: data.processingMethod,
      coffeeVariety: data.coffeeVariety,
      flavorNotes: data.flavorNotes,
      weight: data.weight,
      availableWeights: data.availableWeights,
      isDrink: data.isDrink,
      categoryId: data.categoryId,
      regionId: data.regionId,
      isFeatured: data.isFeatured,
      isActive: data.isActive,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      region: { select: { id: true, name: true, slug: true } },
    },
  });

  return sendSuccess(res, formatProduct(product), 'Product created successfully', 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const uploadedUrl = req.file ? await persistUploadedImage(req.file) : null;
  const data = { ...req.body };
  if (uploadedUrl) {
    data.image = uploadedUrl;
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  if (data.slug) {
    data.slug = slugify(data.slug);
  }

  const product = await prisma.product.update({
    where: { id },
    data,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      region: { select: { id: true, name: true, slug: true } },
    },
  });

  return sendSuccess(res, formatProduct(product), 'Product updated successfully');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  await prisma.product.delete({ where: { id } });
  return sendSuccess(res, null, 'Product deleted successfully');
});
