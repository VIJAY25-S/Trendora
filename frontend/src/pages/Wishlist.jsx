import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { useCart } from "../context/useCart";
import { useProducts } from "../context/useProducts";
import { useWishlist } from "../context/useWishlist";
import { getProductAvailability } from "../productAvailability";

function Wishlist() {
  const { wishlistIds, ready, removeFromWishlist } = useWishlist();
  const { products, loading, error, retry } = useProducts();
  const { addToCart } = useCart();
  const wishlistProducts = products.filter((product) =>
    wishlistIds.includes(product._id)
  );

  return (
    <div className="app">
      <SiteHeader />
      <main className="wishlist-page">
        <div className="notification-page-heading">
          <div>
            <p className="hero-label">SAVED FOR LATER</p>
            <h1>My wishlist</h1>
          </div>
          <Link className="primary-button button-link" to="/shop">
            Continue shopping
          </Link>
        </div>

        {error && (
          <div className="api-notice" role="alert">
            <span>{error}</span>
            <button type="button" onClick={retry}>Try again</button>
          </div>
        )}
        {(!ready || loading) && (
          <p className="page-message" role="status">Loading your wishlist...</p>
        )}
        {ready && !loading && !error && wishlistProducts.length > 0 && (
          <>
            <p className="wishlist-count">
              {wishlistProducts.length} {wishlistProducts.length === 1 ? "item" : "items"} saved
            </p>
            <div className="product-grid">
              {wishlistProducts.map((product) => {
                const availability = getProductAvailability(product);
                return (
                  <article className="product-card" key={product._id}>
                    <div className="product-image">
                      <img src={product.image || "/favicon.svg"} alt={product.name} />
                      {availability.isSoldOut && <span className="product-tag">Sold out</span>}
                      <button
                        type="button"
                        className="wishlist-button active"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => removeFromWishlist(product._id)}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                        </svg>
                      </button>
                    </div>
                    <div className="product-info">
                      <p className="product-category">
                        {product.category}
                      </p>
                      <p className="product-brand">Brand: {product.brand || "—"}</p>
                      <h3>{product.name}</h3>
                      {product.description && <p className="product-description">{product.description}</p>}
                      <div className="price">
                        <strong>{product.price == null ? "Price not set" : `₹${Number(product.price).toLocaleString("en-IN")}`}</strong>
                      </div>
                      <button
                        type="button"
                        className="add-button"
                        disabled={!availability.canAddToCart}
                        onClick={() => addToCart(product)}
                      >
                        {availability.label}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
        {ready && !loading && !error && wishlistProducts.length === 0 && (
          <div className="wishlist-empty">
            <p>Your wishlist is empty for now.</p>
            <Link to="/shop">Browse the collection →</Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default Wishlist;
