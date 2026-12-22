import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../middleware/auth.js';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true,
};

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      phone: phone || null,
      passwordHash,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
    select: SAFE_USER_SELECT,
  });

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  return sendSuccess(res, { user, token }, 'Account created successfully', 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const userRecord = await prisma.user.findUnique({ where: { email } });
  if (!userRecord) {
    throw new AppError('Invalid email or password.', 401);
  }

  const valid = await bcrypt.compare(password, userRecord.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!userRecord.isActive) {
    throw new AppError('Your account has been deactivated. Please contact support.', 403);
  }

  const { passwordHash: _, ...user } = userRecord;
  const token = signAuthToken(user);
  setAuthCookie(res, token);

  return sendSuccess(res, { user, token }, 'Signed in successfully');
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, null, 'Signed out successfully');
});

export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      ...SAFE_USER_SELECT,
      _count: {
        select: {
          orders: true,
          wishlist: true,
          addresses: true,
        },
      },
    },
  });
  return sendSuccess(res, { user }, 'Authenticated user retrieved');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const userRecord = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!userRecord) {
    throw new AppError('Account not found.', 404);
  }

  const matches = await bcrypt.compare(currentPassword, userRecord.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash },
  });

  return sendSuccess(res, null, 'Password updated successfully');
});
