import { useEffect, useRef, useState } from "react";
import CartContext from "./cartContextValue";
import { useAuth } from "./useAuth";

const CART_KEY_PREFIX = "Trendora_cart";
const LEGACY_CART_KEY = CART_KEY_PREFIX;
const GUEST_CART_KEY = `${CART_KEY_PREFIX}:guest`;

function readCart(cartKey) {
  try {
    const savedCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user, loading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const activeCartKey = useRef(GUEST_CART_KEY);

  useEffect(() => {
    if (loading) return;

    const userId = user?.id || user?._id;
    const cartKey = userId ? `${CART_KEY_PREFIX}:${userId}` : GUEST_CART_KEY;
    activeCartKey.current = cartKey;

    if (!userId && !localStorage.getItem(GUEST_CART_KEY)) {
      const legacyCart = localStorage.getItem(LEGACY_CART_KEY);
      if (legacyCart) {
        localStorage.setItem(GUEST_CART_KEY, legacyCart);
        localStorage.removeItem(LEGACY_CART_KEY);
      }
    }

    setCartItems(readCart(cartKey));
  }, [user, loading]);

  const updateCart = (updater) => {
    setCartItems((previous) => {
      const next = typeof updater === "function" ? updater(previous) : updater;
      localStorage.setItem(activeCartKey.current, JSON.stringify(next));
      return next;
    });
  };

  const addToCart = (product) => {
    const productId = product._id || product.id;
    updateCart((previous) => {
      const existing = previous.find((item) => (item._id || item.id) === productId);
      if (existing) {
        return previous.map((item) =>
          (item._id || item.id) === productId
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      }
      return [...previous, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    updateCart((previous) =>
      previous.filter((item) => (item._id || item.id) !== productId)
    );
  };

  const clearCart = () => updateCart([]);
  const itemCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, clearCart, total, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}
