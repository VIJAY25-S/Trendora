import { useMemo } from "react";
import { Link } from "react-router-dom";
import "../App.css";
import { useProducts } from "../context/useProducts";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function CategoryIcon({ category }) {
  const icon = {
    All: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    Accessories: <path d="M4 9h16L12 20 4 9Zm8 0V5a2 2 0 1 1 2 2" />,
    Shoes: <path d="M3 14c3 0 5-1 7-5l3 3c2 2 4 2 8 2v5H3v-5Zm3 3h2m2 0h2m2 0h2" />,
    Clothing: <path d="m8 4 4 2 4-2 5 4-3 4-2-1v9H8v-9l-2 1-3-4 5-4Z" />,
    Bags: <path d="M5 8h14l1 13H4L5 8Zm3 0V6a4 4 0 0 1 8 0v2" />,
    Drinkware: <path d="M6 8h12l-1 13H7L6 8Zm4-4h8l-2 4m-9 4h10" />,
    Makeup: <path d="m5 19 10-10m0 0 3-3a2 2 0 0 1 3 3l-3 3m-3-3 3 3M4 20l1-1" />,
    Skincare: <path d="M7 4h10v3H7V4Zm-2 5h14v12H5V9Zm3-2v2m8-2v2" />,
    Perfume: <path d="M10 3h4v3h-4V3Zm-2 3h8v3l3 4v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5l3-4V6Z" />,
  }[category];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
}

function BenefitIcon({ name }) {
  const icon = {
    shipping: <><path d="M3 7h11v11H3z" /><path d="M14 11h4l3 3v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="17.5" cy="19" r="1.5" /></>,
    secure: <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    returns: <><path d="M4 9V4m0 0h5M4 4l3.2 3.2A8 8 0 1 1 4 14" /><path d="M12 8v4l3 2" /></>,
    support: <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><path d="M4 13h3v6H6a2 2 0 0 1-2-2v-4Zm16 0h-3v6h1a2 2 0 0 0 2-2v-4ZM17 20h-5" /></>,
  }[name];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
}

function Home() {
  const { products, loading, error, retry } = useProducts();

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );

  return (
    <div className="app">
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="hero-label">THE TRENDORA EDIT</p>
            <h1>Discover Your<br /><span>Perfect Style.</span></h1>
            <p className="hero-description">
              Explore considered essentials and fresh finds, selected to make every day feel like your own.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="shop-button">Explore the shop →</Link>
              <Link to="/shop" className="hero-secondary-link">Shop the latest</Link>
            </div>
          </div>
          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
              alt="A thoughtfully curated fashion store"
            />
          </div>
        </section>

        <section className="features" aria-label="Shopping benefits">
          <div className="benefit-item">
            <span className="benefit-icon"><BenefitIcon name="shipping" /></span>
            <strong>Free Shopping</strong><small>Orders above ₹999</small>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon"><BenefitIcon name="secure" /></span>
            <strong>Secure Checkout</strong><small>Cash on delivery</small>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon"><BenefitIcon name="returns" /></span>
            <strong>Easy Returns</strong><small>7-day return policy</small>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon"><BenefitIcon name="support" /></span>
            <strong>Here to Help</strong><small>Customer-first support</small>
          </div>
        </section>

        <section className="categories" id="categories">
          <div className="section-heading">
            <div className="category-eyebrow"><span>Explore collections</span></div>
            <h2>Shop by category</h2>
          </div>
          {error && (
            <div className="api-notice" role="alert">
              <span>{error}</span>
              <button type="button" onClick={retry}>Try again</button>
            </div>
          )}
          {loading ? (
            <p className="page-message">Loading categories...</p>
          ) : (
            <div className="category-list">
              {categories.map((item) => (
                <Link
                  key={item}
                  className={`category-chip${item === "All" ? " category-chip-all" : ""}`}
                  to={item === "All" ? "/shop" : `/shop?category=${encodeURIComponent(item)}`}
                >
                  <span className="category-chip-icon"><CategoryIcon category={item} /></span>
                  <span>{item}</span>
                </Link>
              ))}
              {!error && categories.length === 0 && (
                <p className="empty-message">Products and categories will appear here soon.</p>
              )}
            </div>
          )}
        </section>

        <section className="reading-feature" aria-labelledby="home-reading-title">
          <div className="reading-feature-copy">
            <p className="reading-feature-eyebrow">A MOMENT TO UNWIND</p>
            <h2 id="home-reading-title">A good book makes every day a little richer.</h2>
            <p>Make room for a quiet moment and a story worth getting lost in.</p>
          </div>
          <img src="/book-cover.svg" alt="Illustration of a warm-toned hardcover book" />
        </section>

        <section className="offer">
          <img
            className="offer-background"
            src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1400&q=85"
            alt=""
            aria-hidden="true"
          />
          <div className="offer-content">
            <p>YOUR NEXT FAVOURITE IS HERE</p>
            <h2>Good finds, made simple.</h2>
            <span>Browse the collection and find something that feels like you.</span>
            <Link to="/shop" className="shop-button">Explore products →</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Home;
