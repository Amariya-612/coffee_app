import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { formatProduct } from '../utils/pricing.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalCustomers,
    totalOrders,
    salesAgg,
    recentOrders,
    lowStockProducts,
    ordersByStatus,
    monthlyOrders,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { orderStatus: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.product.findMany({
      where: { stock: { lte: 15 } },
      include: { region: { select: { name: true } } },
      orderBy: { stock: 'asc' },
      take: 6,
    }),
    prisma.order.groupBy({
      by: ['orderStatus'],
      _count: { id: true },
    }),
    prisma.order.findMany({
      where: {
        orderStatus: { not: 'CANCELLED' },
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  // Bucket last 7 days / recent sales for overview bar chart
  const salesByDayMap = new Map();
  for (const ord of monthlyOrders) {
    const key = ord.createdAt.toISOString().slice(0, 10);
    salesByDayMap.set(key, (salesByDayMap.get(key) || 0) + Number(ord.total));
  }
  const salesSeries = Array.from(salesByDayMap.entries()).map(([date, revenue]) => ({
    date,
    revenue: Math.round(revenue * 100) / 100,
  }));

  return sendSuccess(
    res,
    {
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalSales: Number(salesAgg._sum.total || 0),
        lowStockCount: lowStockProducts.length,
      },
      recentOrders: recentOrders.map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        deliveryFee: Number(o.deliveryFee),
        discount: Number(o.discount),
        total: Number(o.total),
      })),
      lowStockProducts: lowStockProducts.map(formatProduct),
      ordersByStatus: ordersByStatus.map((g) => ({
        status: g.orderStatus,
        count: g._count.id,
      })),
      salesSeries,
    },
    'Admin dashboard retrieved'
  );
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const where = {};
  if (status && status !== 'ALL') {
    where.orderStatus = String(status).toUpperCase();
  }
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { orderNumber: { contains: q, mode: 'insensitive' } },
      { shippingName: { contains: q, mode: 'insensitive' } },
      { shippingEmail: { contains: q, mode: 'insensitive' } },
      { shippingPhone: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitNum,
    }),
    prisma.order.count({ where }),
  ]);

  return sendSuccess(
    res,
    orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      deliveryFee: Number(o.deliveryFee),
      discount: Number(o.discount),
      total: Number(o.total),
      items: o.items.map((i) => ({ ...i, unitPrice: Number(i.unitPrice), subtotal: Number(i.subtotal) })),
    })),
    'Orders retrieved',
    200,
    { page: pageNum, limit: limitNum, total, totalPages: Math.max(1, Math.ceil(total / limitNum)) }
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { orderStatus, paymentStatus, note, estimatedDelivery } = req.body;

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Order not found.', 404);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.update({
      where: { id },
      data: {
        ...(orderStatus ? { orderStatus } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(estimatedDelivery !== undefined ? { estimatedDelivery } : {}),
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        user: { select: { id: true, fullName: true, email: true } },
      },
    });

    if (orderStatus && orderStatus !== existing.orderStatus) {
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status: orderStatus,
          note: note || `Status updated to ${orderStatus.replace(/_/g, ' ')} by admin`,
        },
      });
    }

    return order;
  });

  return sendSuccess(
    res,
    {
      ...updated,
      subtotal: Number(updated.subtotal),
      deliveryFee: Number(updated.deliveryFee),
      discount: Number(updated.discount),
      total: Number(updated.total),
    },
    'Order updated successfully'
  );
});

export const listCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const where = { role: 'CUSTOMER' };
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
    ];
  }

  const customers = await prisma.user.findMany({
    where,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
      orders: {
        select: { id: true, orderNumber: true, total: true, orderStatus: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return sendSuccess(
    res,
    customers.map((c) => ({
      ...c,
      totalSpent: c.orders.reduce((sum, o) => sum + Number(o.total), 0),
      orders: c.orders.map((o) => ({ ...o, total: Number(o.total) })),
    })),
    'Customers retrieved'
  );
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (id === req.user.id) {
    throw new AppError('You cannot deactivate your own admin account.', 400);
  }

  const user = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, fullName: true, email: true, role: true, isActive: true },
  });

  return sendSuccess(
    res,
    user,
    `Customer account ${isActive ? 'activated' : 'deactivated'}`
  );
});

export const getInventory = asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    include: {
      category: { select: { id: true, name: true } },
      region: { select: { id: true, name: true } },
    },
    orderBy: { stock: 'asc' },
  });
  return sendSuccess(res, products.map(formatProduct), 'Inventory retrieved');
});
