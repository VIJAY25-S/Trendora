import { useState } from "react";
import WishlistContext from "./wishlistContextValue";
import { useAuth } from "./useAuth";

const WISHLIST_KEY_PREFIX = "Trendora_wishlist";
const GUEST_WISHLIST_KEY = `${WISHLIST_KEY_PREFIX}:guest`;

function readWishlist(wishlistKey) {
  try {
    const savedWishlist = JSON.parse(localStorage.getItem(wishlistKey) || "[]");
    return Array.isArray(savedWishlist)
      ? savedWishlist.filter((productId) => typeof productId === "string")
      : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { user, loading } = useAuth();
  const userId = user?.id || user?._id;
  const wishlistKey = userId
    ? `${WISHLIST_KEY_PREFIX}:${userId}`
    : GUEST_WISHLIST_KEY;
  const [wishlistState, setWishlistState] = useState(() => ({
    key: wishlistKey,
    ids: readWishlist(wishlistKey),
  }));
  const wishlistIds = wishlistState.key === wishlistKey
    ? wishlistState.ids
    : readWishlist(wishlistKey);

  const toggleWishlist = (productId) => {
    setWishlistState((previous) => {
      const currentIds = previous.key === wishlistKey
        ? previous.ids
        : readWishlist(wishlistKey);
      const next = currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId];
      localStorage.setItem(wishlistKey, JSON.stringify(next));
      return { key: wishlistKey, ids: next };
    });
  };

  const removeFromWishlist = (productId) => {
    setWishlistState((previous) => {
      const currentIds = previous.key === wishlistKey
        ? previous.ids
        : readWishlist(wishlistKey);
      const next = currentIds.filter((id) => id !== productId);
      localStorage.setItem(wishlistKey, JSON.stringify(next));
      return { key: wishlistKey, ids: next };
    });
  };

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, ready: !loading, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
