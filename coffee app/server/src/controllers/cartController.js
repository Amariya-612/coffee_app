import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { calculateOrderTotals, getUnitPriceForSize, roundMoney } from '../utils/pricing.js';

const getOrCreateCart = async (userId) => {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
};

export const hydrateCart = async (userId, promoCode = null) => {
  const cart = await getOrCreateCart(userId);
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: {
        include: {
          region: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  const formattedItems = items.map((item) => {
    const unitPrice = getUnitPriceForSize(
      item.product.price,
      item.selectedSize,
      item.product.isDrink
    );
    const subtotal = roundMoney(unitPrice * item.quantity);
    return {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      selectedSize: item.selectedSize,
      customization: item.customization,
      unitPrice,
      subtotal,
      inStock: item.product.stock >= item.quantity && item.product.isActive,
      availableStock: item.product.stock,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        image: item.product.image,
        price: Number(item.product.price),
        stock: item.product.stock,
        weight: item.product.weight,
        isDrink: item.product.isDrink,
        isActive: item.product.isActive,
        region: item.product.region,
        category: item.product.category,
      },
    };
  });

  const summary = calculateOrderTotals(formattedItems, promoCode);
  return {
    id: cart.id,
    items: formattedItems,
    itemCount: formattedItems.reduce((sum, i) => sum + i.quantity, 0),
    ...summary,
  };
};

export const getCart = asyncHandler(async (req, res) => {
  const promoCode = req.query.promoCode ? String(req.query.promoCode) : null;
  const cart = await hydrateCart(req.user.id, promoCode);
  return sendSuccess(res, cart, 'Cart retrieved successfully');
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity, selectedSize, customization } = req.body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new AppError('Product is not available.', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  const size = selectedSize || product.weight || '250g';
  const cart = await getOrCreateCart(req.user.id);

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_selectedSize: {
        cartId: cart.id,
        productId: product.id,
        selectedSize: size,
      },
    },
  });

  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (nextQuantity > product.stock) {
    throw new AppError(
      `Only ${product.stock} unit(s) available for ${product.name}.`,
      400
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: {
        quantity: nextQuantity,
        ...(customization !== undefined ? { customization } : {}),
      },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        quantity,
        selectedSize: size,
        customization: customization || null,
      },
    });
  }

  const updated = await hydrateCart(req.user.id);
  return sendSuccess(res, updated, `${product.name} added to cart`, 201);
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  const cart = await getOrCreateCart(req.user.id);
  const item = await prisma.cartItem.findFirst({
    where: { id, cartId: cart.id },
    include: { product: true },
  });

  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  if (quantity > item.product.stock) {
    throw new AppError(
      `Only ${item.product.stock} unit(s) available for ${item.product.name}.`,
      400
    );
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });

  const updated = await hydrateCart(req.user.id);
  return sendSuccess(res, updated, 'Cart updated successfully');
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const cart = await getOrCreateCart(req.user.id);
  const item = await prisma.cartItem.findFirst({
    where: { id, cartId: cart.id },
  });

  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  await prisma.cartItem.delete({ where: { id: item.id } });
  const updated = await hydrateCart(req.user.id);
  return sendSuccess(res, updated, 'Item removed from cart');
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  const updated = await hydrateCart(req.user.id);
  return sendSuccess(res, updated, 'Cart cleared');
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const { items } = req.body;
  const cart = await getOrCreateCart(req.user.id);

  for (const incoming of items) {
    const product = await prisma.product.findUnique({ where: { id: incoming.productId } });
    if (!product || !product.isActive || product.stock < 1) continue;

    const size = incoming.selectedSize || product.weight || '250g';
    const existing = await prisma.cartItem.findUnique({
      where: {
        cartId_productId_selectedSize: {
          cartId: cart.id,
          productId: product.id,
          selectedSize: size,
        },
      },
    });

    const mergedQty = Math.min(product.stock, (existing?.quantity || 0) + incoming.quantity);
    if (mergedQty < 1) continue;

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: mergedQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          quantity: mergedQty,
          selectedSize: size,
          customization: incoming.customization || null,
        },
      });
    }
  }

  const updated = await hydrateCart(req.user.id);
  return sendSuccess(res, updated, 'Guest cart merged successfully');
});
