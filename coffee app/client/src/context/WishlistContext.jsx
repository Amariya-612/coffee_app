import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setItems(data.data);
    } catch {
      // Quietly ignore initial error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = (productId) => items.some((i) => i.productId === productId);

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save coffees to your wishlist.');
      return false;
    }
    try {
      if (isWishlisted(product.id)) {
        await api.delete(`/wishlist/${product.id}`);
        setItems((prev) => prev.filter((i) => i.productId !== product.id));
        toast.info(`Removed ${product.name} from wishlist`);
      } else {
        const { data } = await api.post('/wishlist', { productId: product.id });
        setItems((prev) => [data.data, ...prev]);
        toast.success(`Saved ${product.name} to wishlist`);
      }
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleWishlist, refreshWishlist: fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
