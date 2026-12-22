import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getDisplayUnitPrice } from '../utils/format';

const GUEST_CART_KEY = 'buna_guest_cart';
const PROMO_KEY = 'buna_promo_code';
const DELIVERY_FEE = 50;
const FREE_DELIVERY_THRESHOLD = 1500;
const CLIENT_PROMO_MAP = { BUNA10: 10, WELCOME15: 15, ETHIOPIA20: 20 };

const CartContext = createContext(null);

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

const buildGuestSummary = (items, promoCode) => {
  const hydrated = items.map((i) => {
    const unitPrice = getDisplayUnitPrice(i.product.price, i.selectedSize);
    return {
      ...i,
      unitPrice,
      subtotal: Math.round(unitPrice * i.quantity * 100) / 100,
    };
  });
  const subtotal = Math.round(hydrated.reduce((s, i) => s + i.subtotal, 0) * 100) / 100;
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const normalized = promoCode ? promoCode.trim().toUpperCase() : '';
  const pct = CLIENT_PROMO_MAP[normalized] || 0;
  const discount = pct ? Math.round(((subtotal * pct) / 100) * 100) / 100 : 0;
  const total = Math.max(0, Math.round((subtotal + deliveryFee - discount) * 100) / 100);
  return {
    items: hydrated,
    itemCount: hydrated.reduce((s, i) => s + i.quantity, 0),
    subtotal,
    deliveryFee,
    discount,
    promoCode: pct ? normalized : null,
    total,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [promoCode, setPromoCode] = useState(() => localStorage.getItem(PROMO_KEY) || '');
  const [cart, setCart] = useState({
    items: [],
    itemCount: 0,
    subtotal: 0,
    deliveryFee: 0,
    discount: 0,
    promoCode: null,
    total: 0,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  });
  const [loading, setLoading] = useState(false);

  const fetchServerCart = useCallback(
    async (overridePromo) => {
      const code = overridePromo !== undefined ? overridePromo : promoCode;
      setLoading(true);
      try {
        const { data } = await api.get('/cart', {
          params: code ? { promoCode: code } : undefined,
        });
        setCart(data.data);
      } catch (err) {
        if (err.status !== 401) {
          toast.error(err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [promoCode, toast]
  );

  // Sync guest cart into DB upon authentication
  useEffect(() => {
    if (authLoading) return;

    if (isAuthenticated) {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        api
          .post('/cart/merge', {
            items: guestItems.map((g) => ({
              productId: g.productId,
              quantity: g.quantity,
              selectedSize: g.selectedSize,
              customization: g.customization || null,
            })),
          })
          .then(({ data }) => {
            writeGuestCart([]);
            setCart(data.data);
            toast.info('Your guest cart items were saved to your account.');
          })
          .catch(() => fetchServerCart());
      } else {
        fetchServerCart();
      }
    } else {
      const guestItems = readGuestCart();
      setCart(buildGuestSummary(guestItems, promoCode));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading]);

  const addToCart = async (product, quantity = 1, selectedSize, customization = null) => {
    const size = selectedSize || product.weight || '250g';
    if (product.stock < 1) {
      toast.error(`${product.name} is currently out of stock.`);
      return false;
    }

    if (isAuthenticated) {
      try {
        const { data } = await api.post('/cart/items', {
          productId: product.id,
          quantity,
          selectedSize: size,
          customization,
        });
        setCart(data.data);
        toast.success(`${product.name} added to your cart`);
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    }

    // Guest cart stored in localStorage
    const items = readGuestCart();
    const key = `${product.id}__${size}`;
    const idx = items.findIndex((i) => i.id === key);
    const nextQty = (idx >= 0 ? items[idx].quantity : 0) + quantity;
    if (nextQty > product.stock) {
      toast.error(`Only ${product.stock} unit(s) available for ${product.name}.`);
      return false;
    }
    if (idx >= 0) {
      items[idx].quantity = nextQty;
      if (customization) items[idx].customization = customization;
    } else {
      items.push({
        id: key,
        productId: product.id,
        quantity,
        selectedSize: size,
        customization,
        availableStock: product.stock,
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          image: product.image,
          price: Number(product.price),
          stock: product.stock,
          weight: product.weight,
          isDrink: product.isDrink,
          region: product.region,
        },
      });
    }
    writeGuestCart(items);
    setCart(buildGuestSummary(items, promoCode));
    toast.success(`${product.name} added to your cart`);
    return true;
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return removeItem(itemId);

    if (isAuthenticated) {
      try {
        const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
        setCart(data.data);
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    }

    const items = readGuestCart();
    const target = items.find((i) => i.id === itemId);
    if (!target) return false;
    if (quantity > (target.availableStock || target.product.stock)) {
      toast.error(`Only ${target.product.stock} unit(s) available.`);
      return false;
    }
    target.quantity = quantity;
    writeGuestCart(items);
    setCart(buildGuestSummary(items, promoCode));
    return true;
  };

  const removeItem = async (itemId) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete(`/cart/items/${itemId}`);
        setCart(data.data);
        toast.info('Item removed from cart');
      } catch (err) {
        toast.error(err.message);
      }
      return;
    }
    const items = readGuestCart().filter((i) => i.id !== itemId);
    writeGuestCart(items);
    setCart(buildGuestSummary(items, promoCode));
    toast.info('Item removed from cart');
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        const { data } = await api.delete('/cart');
        setCart(data.data);
        localStorage.removeItem(PROMO_KEY);
        setPromoCode('');
      } catch (err) {
        toast.error(err.message);
      }
      return;
    }
    writeGuestCart([]);
    localStorage.removeItem(PROMO_KEY);
    setPromoCode('');
    setCart(buildGuestSummary([], ''));
  };

  const applyPromo = async (code) => {
    const clean = (code || '').trim().toUpperCase();
    setPromoCode(clean);
    if (clean) localStorage.setItem(PROMO_KEY, clean);
    else localStorage.removeItem(PROMO_KEY);

    if (isAuthenticated) {
      await fetchServerCart(clean);
      const valid = Boolean(CLIENT_PROMO_MAP[clean]);
      if (clean && !valid) {
        toast.error('Promo code not recognized. Try BUNA10 or WELCOME15.');
      } else if (clean) {
        toast.success(`Promo code ${clean} applied!`);
      }
    } else {
      const items = readGuestCart();
      setCart(buildGuestSummary(items, clean));
      if (clean && !CLIENT_PROMO_MAP[clean]) {
        toast.error('Promo code not recognized. Try BUNA10 or WELCOME15.');
      } else if (clean) {
        toast.success(`Promo code ${clean} applied!`);
      }
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        promoCode,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        applyPromo,
        refreshCart: fetchServerCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
