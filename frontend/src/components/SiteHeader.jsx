import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { useEffect, useState } from "react";
import API from "../services/api";
import { useCategories } from "../context/useCategories";

function SiteHeader() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistIds } = useWishlist();
  const [unreadCount, setUnreadCount] = useState(0);
  const { categories } = useCategories();

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return undefined;
    }
    const loadUnread = () => {
      API.get("/notifications")
        .then(({ data }) => setUnreadCount(data.unreadCount))
        .catch(() => setUnreadCount(0));
    };
    loadUnread();
    const interval = window.setInterval(loadUnread, 30000);
    return () => window.clearInterval(interval);
  }, [user]);

  return (
    <>
      <div className="announcement">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
          <path d="M3 8.3 10.2 2l7.6 7.6-6.7 7.1-7.6-7.6L3 8.3Zm4.4 1.2a1.4 1.4 0 1 0 2 0 1.4 1.4 0 0 0-2 0Z" />
        </svg>
        <span>Free shopping on orders above ₹999</span>
      </div>

      <header className="navbar">
        <Link className="logo" to="/">
          Trend<span>ora.</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>

        </nav>

        <div className="nav-actions">
          <Link className="cart-button" to="/cart">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 9H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            <span>Cart ({itemCount})</span>
          </Link>
          <Link className="cart-button wishlist-nav-button" to="/wishlist">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
            <span>Wishlist ({wishlistIds.length})</span>
          </Link>

          {user ? (
            <>
              <Link
                className="notification-bell"
                to={user.role === "admin" ? "/admin/notifications" : "/notifications"}
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                  <path d="M10 21h4" />
                </svg>
                {unreadCount > 0 && <b>{unreadCount > 99 ? "99+" : unreadCount}</b>}
              </Link>
              <span className="nav-user">
                Hi, {user.name.split(" ")[0]}
              </span>
              <button className="login-button" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <Link className="login-button" to="/login">
              Log in
            </Link>
          )}
        </div>
      </header>
      <nav className="store-category-nav" aria-label="Browse product categories">
        {categories.map((category) => (
          <details className="store-category-menu" key={category._id}>
            <summary>{category.name}</summary>
            <div className="store-category-dropdown">
              <Link to={`/shop?category=${encodeURIComponent(category.name)}`}>
                Shop all {category.name}
              </Link>
              {category.subcategories.map((subcategory) => (
                <Link
                  key={subcategory._id}
                  to={`/shop?category=${encodeURIComponent(category.name)}&subcategory=${encodeURIComponent(subcategory.name)}`}
                >
                  {subcategory.name}
                </Link>
              ))}
            </div>
          </details>
        ))}
      </nav>
    </>
  );
}

export default SiteHeader;