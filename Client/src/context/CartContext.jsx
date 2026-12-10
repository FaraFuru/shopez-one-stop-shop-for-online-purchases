import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || isAdmin) {
      setCartItems([]);
      return;
    }
    setCartLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCartItems(Array.isArray(data) ? data : []);
    } catch {
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, size, quantity = 1) => {
    try {
      await api.post('/cart', { productId, size, quantity });
      await fetchCart();
      toast.success('Added to cart');
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add item to cart'));
      return false;
    }
  };

  const updateCartQuantity = async (cartItemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${cartItemId}`, { quantity });
      setCartItems((prev) => prev.map((item) => (item._id === cartItemId ? data : item)));
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update quantity'));
      return false;
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await api.delete(`/cart/${cartItemId}`);
      setCartItems((prev) => prev.filter((item) => item._id !== cartItemId));
      toast.success('Removed from cart');
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove item'));
      return false;
    }
  };

  const clearCartLocal = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartLoading,
        fetchCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCartLocal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};

