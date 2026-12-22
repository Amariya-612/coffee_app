import { env } from '../config/env.js';

/**
 * Authoritative size multipliers relative to base product price (250g / standard cup).
 * Always recalculated on the backend so client payloads cannot tamper with prices.
 */
export const SIZE_MULTIPLIERS = {
  '250g': 1,
  '500g': 1.85,
  '1kg': 3.5,
  Small: 0.85,
  Medium: 1,
  Large: 1.25,
};

export const roundMoney = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

export const getUnitPriceForSize = (basePrice, selectedSize = '250g', isDrink = false) => {
  const base = Number(basePrice);
  if (isDrink) {
    const drinkMult = SIZE_MULTIPLIERS[selectedSize] ?? 1;
    return roundMoney(base * drinkMult);
  }
  const bagMult = SIZE_MULTIPLIERS[selectedSize] ?? 1;
  return roundMoney(base * bagMult);
};

export const calculateOrderTotals = (items, promoCode = null) => {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + Number(item.subtotal), 0));
  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= env.freeDeliveryThresholdEtb
        ? 0
        : env.deliveryFeeEtb;

  let discount = 0;
  let appliedPromo = null;
  if (promoCode && typeof promoCode === 'string') {
    const normalized = promoCode.trim().toUpperCase();
    const pct = env.promoCodes.get(normalized);
    if (pct) {
      discount = roundMoney((subtotal * pct) / 100);
      appliedPromo = normalized;
    }
  }

  const total = roundMoney(Math.max(0, subtotal + deliveryFee - discount));
  return {
    subtotal,
    deliveryFee,
    discount,
    promoCode: appliedPromo,
    total,
    freeDeliveryThreshold: env.freeDeliveryThresholdEtb,
  };
};

export const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BC-${y}${m}${d}-${rand}`;
};

export const formatProduct = (product) => {
  if (!product) return null;
  return {
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice != null ? Number(product.compareAtPrice) : null,
  };
};
