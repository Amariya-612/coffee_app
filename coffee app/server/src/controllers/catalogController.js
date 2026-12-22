import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Categories
export const listCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  });
  return sendSuccess(res, categories, 'Categories retrieved successfully');
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, description, image, sortOrder } = req.body;
  const category = await prisma.category.create({
    data: {
      name,
      slug: slug ? slugify(slug) : slugify(name),
      description: description || null,
      image: image || null,
      sortOrder: sortOrder ?? 0,
    },
  });
  return sendSuccess(res, category, 'Category created successfully', 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = { ...req.body };
  if (data.slug) data.slug = slugify(data.slug);
  const category = await prisma.category.update({ where: { id }, data });
  return sendSuccess(res, category, 'Category updated successfully');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new AppError('Cannot delete a category that still has products assigned.', 400);
  }
  await prisma.category.delete({ where: { id } });
  return sendSuccess(res, null, 'Category deleted successfully');
});

// Coffee Regions
export const listRegions = asyncHandler(async (req, res) => {
  const regions = await prisma.coffeeRegion.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
  return sendSuccess(res, regions, 'Coffee regions retrieved successfully');
});

export const getRegionById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const region = await prisma.coffeeRegion.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      products: {
        where: { isActive: true },
        include: { category: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
  if (!region) {
    throw new AppError('Coffee region not found.', 404);
  }
  return sendSuccess(res, region, 'Coffee region retrieved successfully');
});

export const createRegion = asyncHandler(async (req, res) => {
  const data = req.body;
  const region = await prisma.coffeeRegion.create({
    data: {
      ...data,
      slug: data.slug ? slugify(data.slug) : slugify(data.name),
    },
  });
  return sendSuccess(res, region, 'Coffee region created successfully', 201);
});

export const updateRegion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = { ...req.body };
  if (data.slug) data.slug = slugify(data.slug);
  const region = await prisma.coffeeRegion.update({ where: { id }, data });
  return sendSuccess(res, region, 'Coffee region updated successfully');
});
