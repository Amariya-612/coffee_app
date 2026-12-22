import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { orders: true, wishlist: true, addresses: true },
      },
    },
  });
  return sendSuccess(res, user, 'Profile retrieved successfully');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, avatarUrl } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(fullName !== undefined ? { fullName } : {}),
      ...(phone !== undefined ? { phone: phone || null } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return sendSuccess(res, user, 'Profile updated successfully');
});

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  return sendSuccess(res, addresses, 'Addresses retrieved successfully');
});

export const createAddress = asyncHandler(async (req, res) => {
  const { label, region, city, streetAddress, deliveryInstructions, isDefault } = req.body;

  const address = await prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({ where: { userId: req.user.id } });
    const shouldDefault = isDefault || existingCount === 0;

    if (shouldDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId: req.user.id,
        label: label || 'Home',
        region,
        city,
        streetAddress,
        deliveryInstructions: deliveryInstructions || null,
        isDefault: shouldDefault,
      },
    });
  });

  return sendSuccess(res, address, 'Address saved successfully', 201);
});

export const updateAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.address.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }

  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id },
      data: {
        ...req.body,
        deliveryInstructions:
          req.body.deliveryInstructions !== undefined
            ? req.body.deliveryInstructions || null
            : existing.deliveryInstructions,
      },
    });
  });

  return sendSuccess(res, address, 'Address updated successfully');
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.address.findFirst({
    where: { id, userId: req.user.id },
  });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }

  await prisma.address.delete({ where: { id } });
  return sendSuccess(res, null, 'Address deleted successfully');
});
