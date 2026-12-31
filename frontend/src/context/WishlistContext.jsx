import { useState } from "react";
import { useAuth } from "./useAuth";
import WishlistContext from "./wishlistContextValue";

const WISHLIST_KEY_PREFIX = "Trendora_wishlist";
const GUEST_WISHLIST_KEY = `${WISHLIST_KEY_PREFIX}:guest`;

function readWishlist(key) {
  try {
    const savedWishlist = JSON.parse(localStorage.getItem(key) || "[]");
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
    key: GUEST_WISHLIST_KEY,
    ids: readWishlist(GUEST_WISHLIST_KEY),
  }));
  const wishlistIds = wishlistState.key === wishlistKey
    ? wishlistState.ids
    : readWishlist(wishlistKey);

  const updateWishlist = (updater) => {
    const currentIds = wishlistState.key === wishlistKey
      ? wishlistState.ids
      : readWishlist(wishlistKey);
    const nextIds = updater(currentIds);
    localStorage.setItem(wishlistKey, JSON.stringify(nextIds));
    setWishlistState({ key: wishlistKey, ids: nextIds });
  };

  const toggleWishlist = (productId) => {
    const id = String(productId);
    updateWishlist((ids) => ids.includes(id)
      ? ids.filter((savedId) => savedId !== id)
      : [...ids, id]);
  };

  const removeFromWishlist = (productId) => {
    const id = String(productId);
    updateWishlist((ids) => ids.filter((savedId) => savedId !== id));
  };

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, ready: !loading, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
