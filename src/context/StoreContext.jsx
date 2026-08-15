import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import client from '../api/client.js';

const StoreContext = createContext(null);

const CART_KEY = 'milen_cart';
const TOKEN_KEY = 'milen_admin_token';
const ADMIN_KEY = 'milen_admin';

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(loadCart);
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ADMIN_KEY)) || null;
    } catch {
      return null;
    }
  });
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const addToCart = useCallback(
    (product, qty = 1, color = '', size = '') => {
      const unit = product.effectivePrice ?? product.price;
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product._id && i.color === color && i.size === size);
        if (existing) {
          const newQty = Math.min(existing.qty + qty, product.stock || 99);
          return prev.map((i) =>
            i.productId === product._id && i.color === color && i.size === size ? { ...i, qty: newQty } : i
          );
        }
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            brand: product.brand,
            image: product.image,
            price: unit,
            originalPrice: product.price,
            stock: product.stock,
            color,
            size,
            qty,
          },
        ];
      });
      showToast(`Added "${product.name}" to cart`);
    },
    [showToast]
  );

  const updateQty = useCallback((productId, qty, color = '', size = '') => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.color === color && i.size === size
            ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId, color = '', size = '') => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.color === color && i.size === size))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.qty, 0), [cart]);

  const login = useCallback(
    async (identifier, password) => {
      const { data } = await client.post('/auth/login', { identifier, password });
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
      setAdmin(data.admin);
      return data.admin;
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      admin,
      login,
      logout,
      showToast,
      toasts,
    }),
    [cart, cartCount, subtotal, addToCart, updateQty, removeFromCart, clearCart, admin, login, logout, showToast, toasts]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);