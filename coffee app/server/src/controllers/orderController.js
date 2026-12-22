import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  calculateOrderTotals,
  generateOrderNumber,
  getUnitPriceForSize,
  roundMoney,
} from '../utils/pricing.js';

const formatOrder = (order) => {
  if (!order) return null;
  return {
    ...order,
    subtotal: Number(order.subtotal),
    deliveryFee: Number(order.deliveryFee),
    discount: Number(order.discount),
    total: Number(order.total),
    items: order.items?.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
    })),
    payments: order.payments?.map((p) => ({
      ...p,
      amount: Number(p.amount),
    })),
  };
};

export const createOrder = asyncHandler(async (req, res) => {
  const {
    addressId,
    shippingName,
    shippingEmail,
    shippingPhone,
    shippingRegion,
    shippingCity,
    shippingAddress,
    deliveryInstructions,
    paymentMethod,
    promoCode,
    saveAddress,
  } = req.body;

  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Your cart is empty. Add coffee products before checking out.', 400);
    }

    // Validate stock & calculate authoritative prices from DB
    const orderItemsData = [];
    for (const item of cart.items) {
      if (!item.product || !item.product.isActive) {
        throw new AppError(`A product in your cart is no longer available.`, 400);
      }

      // Atomic stock guard inside transaction
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
          isActive: true,
        },
        data: {
          stock: { decrement: item.quantity },
          salesCount: { increment: item.quantity },
        },
      });

      if (updated.count === 0) {
        throw new AppError(
          `Insufficient stock for ${item.product.name}. Available: ${item.product.stock}.`,
          400
        );
      }

      const unitPrice = getUnitPriceForSize(
        item.product.price,
        item.selectedSize,
        item.product.isDrink
      );
      const subtotal = roundMoney(unitPrice * item.quantity);

      orderItemsData.push({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.image,
        selectedSize: item.selectedSize,
        customization: item.customization || null,
        unitPrice,
        quantity: item.quantity,
        subtotal,
      });
    }

    const totals = calculateOrderTotals(orderItemsData, promoCode);

    let resolvedAddressId = null;
    if (addressId) {
      const addr = await tx.address.findFirst({
        where: { id: addressId, userId: req.user.id },
      });
      if (addr) resolvedAddressId = addr.id;
    } else if (saveAddress) {
      const createdAddr = await tx.address.create({
        data: {
          userId: req.user.id,
          label: 'Saved Checkout Address',
          region: shippingRegion,
          city: shippingCity,
          streetAddress: shippingAddress,
          deliveryInstructions: deliveryInstructions || null,
          isDefault: false,
        },
      });
      resolvedAddressId = createdAddr.id;
    }

    let orderNumber = generateOrderNumber();
    const clash = await tx.order.findUnique({ where: { orderNumber } });
    if (clash) {
      orderNumber = `${generateOrderNumber()}${Math.floor(10 + Math.random() * 89)}`;
    }

    const estimatedDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const estimatedDelivery = `${estimatedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} • 2:00 PM - 5:00 PM`;

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId: req.user.id,
        addressId: resolvedAddressId,
        shippingName,
        shippingEmail,
        shippingPhone,
        shippingRegion,
        shippingCity,
        shippingAddress,
        deliveryInstructions: deliveryInstructions || null,
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        discount: totals.discount,
        promoCode: totals.promoCode,
        total: totals.total,
        paymentMethod,
        paymentStatus: 'PENDING',
        orderStatus: 'ORDER_PLACED',
        estimatedDelivery,
        items: {
          create: orderItemsData,
        },
        statusHistory: {
          create: [
            {
              status: 'ORDER_PLACED',
              note:
                paymentMethod === 'COD'
                  ? 'Order placed with Cash on Delivery'
                  : `Order placed — awaiting ${paymentMethod} payment verification`,
            },
          ],
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        payments: true,
      },
    });

    // Clear customer cart inside the same transaction
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return createdOrder;
  });

  return sendSuccess(res, formatOrder(order), 'Order placed successfully', 201);
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  });

  return sendSuccess(res, orders.map(formatOrder), 'Orders retrieved successfully');
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  return sendSuccess(res, formatOrder(order), 'Order retrieved successfully');
});

export const trackOrderByNumber = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.trim().toUpperCase() },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      payments: {
        select: {
          id: true,
          provider: true,
          transactionReference: true,
          amount: true,
          status: true,
          verifiedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  if (!order) {
    throw new AppError('Order not found with that order number.', 404);
  }

  // Enforce ownership for full details when logged in; prevent cross-user leakage
  if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('You do not have permission to track this order.', 403);
  }

  return sendSuccess(res, formatOrder(order), 'Order tracking retrieved');
});
