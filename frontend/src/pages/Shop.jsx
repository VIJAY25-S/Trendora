import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { useProducts } from "../context/useProducts";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useCategories } from "../context/useCategories";
import { getProductAvailability } from "../productAvailability";

const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = "/favicon.svg";
};

function Shop() {
  const [search, setSearch] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState("grid");
  const { products, loading, error, retry } = useProducts();
  const {
    categories: categoryData,
    loading: categoriesLoading,
    error: categoryError,
    retry: retryCategories,
  } = useCategories();
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const categoryIcons = {
    All: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    Accessories: <path d="M4 9h16L12 20 4 9Zm8 0V5a2 2 0 1 1 2 2" />,
    Shoes: <path d="M3 14c3 0 5-1 7-5l3 3c2 2 4 2 8 2v5H3v-5Zm3 3h2m2 0h2m2 0h2" />,
    Clothing: <path d="m8 4 4 2 4-2 5 4-3 4-2-1v9H8v-9l-2 1-3-4 5-4Z" />,
    Bags: <path d="M5 8h14l1 13H4L5 8Zm3 0V6a4 4 0 0 1 8 0v2" />,
    Drinkware: <path d="M6 8h12l-1 13H7L6 8Zm4-4h8l-2 4m-9 4h10" />,
    Makeup: <path d="m5 19 10-10m0 0 3-3a2 2 0 0 1 3 3l-3 3m-3-3 3 3M4 20l1-1" />,
    Skincare: <path d="M7 4h10v3H7V4Zm-2 5h14v12H5V9Zm3-2v2m8-2v2" />,
    Perfume: <path d="M10 3h4v3h-4V3Zm-2 3h8v3l3 4v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5l3-4V6Z" />,
  };

  const categories = ["All", ...categoryData.map((item) => item.name)];
  const category = searchParams.get("category") || "All";
  const selectedCategory = categoryData.find((item) => item.name === category);
  const categoryId = selectedCategory?._id || searchParams.get("categoryId") || "";
  const pageLoading = loading || categoriesLoading;
  const allCategories = [
    ...categories,
    ...new Set(products.map((product) => product.category).filter((item) => item && !categories.includes(item))),
  ];
  const query = search.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.description || ""}`.toLowerCase().includes(query);
    const matchesCategory = category === "All" || (
      categoryId && product.categoryId
        ? String(product.categoryId) === String(categoryId)
        : product.category === category
    );
    return matchesSearch && matchesCategory;
  });

  if (sort === "price-low") filteredProducts.sort((a, b) => a.price - b.price);
  if (sort === "price-high") filteredProducts.sort((a, b) => b.price - a.price);
  if (sort === "newest") {
    filteredProducts.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  return (
    <div className="app">
      <SiteHeader />
      <main className="shop-page">
        <section className="shop-hero">
          <div className="shop-hero-copy">
            <p className="hero-label">THE COLLECTION</p>
            <h1>
              {category !== "All"
                ? <>{selectedCategory?.name || category}<br /><span>collection</span></>
                : <>Find your next<br /><span>favourite.</span></>}
            </h1>
            <p>
              {category !== "All"
                ? `Explore products in ${selectedCategory?.name || category}.`
                : <>Explore our curated collection of premium<br />fashion essentials.</>}
            </p>
          </div>
          <div className="shop-hero-image" role="img" aria-label="A premium fashion collection display">
            <img
              src="/shop-hero.png"
              alt="Premium dresses and fashion accessories displayed in a boutique"
            />
          </div>
        </section>

        <div className="shop-controls">
          <div className="shop-search-row">
            <label className="shop-search">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
              </svg>
              <input type="search" aria-label="Search products" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label className="sort-control">
              <span>Sort by</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>
          <div className="shop-category-list">
            {allCategories.map((item) => (
              <button
                key={item}
                type="button"
                className={`shop-category-chip${category === item ? " active-category" : ""}${item === "All" ? " all-category" : ""}`}
                onClick={() => navigate(item === "All" ? "/shop" : `/shop?category=${encodeURIComponent(item)}`)}
              >
                <span className="shop-category-icon">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    {categoryIcons[item] || categoryIcons.All}
                  </svg>
                </span>
                <span>{item}</span>
              </button>
            ))}
          </div>
          {category !== "All" && (
            <Link
              className="category-back-button"
              to="/categories"
            >
              ← Back to Categories
            </Link>
          )}
        </div>
        {error && (
          <div className="api-notice" role="alert">
            <span>{error}</span>
            <button type="button" onClick={retry}>Try again</button>
          </div>
        )}
        {categoryError && (
          <div className="api-notice" role="alert">
            <span>{categoryError}</span>
            <button type="button" onClick={retryCategories}>Retry categories</button>
          </div>
        )}
        {pageLoading && <p className="page-message">Loading products...</p>}
        {!pageLoading && (
          <>
            <div className="shop-results-heading">
              {filteredProducts.length > 0 && (
                <p className="result-count">{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}</p>
              )}
              <div className="view-toggle" aria-label="Product view">
                <button type="button" className={view === "grid" ? "active" : ""} aria-label="Grid view" onClick={() => setView("grid")}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                </button>
                <button type="button" className={view === "list" ? "active" : ""} aria-label="List view" onClick={() => setView("list")}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="18" height="3" rx="1" /><rect x="3" y="10.5" width="18" height="3" rx="1" /><rect x="3" y="17" width="18" height="3" rx="1" /></svg>
                </button>
              </div>
            </div>
            {filteredProducts.length > 0 ? (
              <div className={`product-grid${view === "list" ? " product-grid-list" : ""}`}>
                {filteredProducts.map((product) => {
                  const availability = getProductAvailability(product);
                  return (
                    <article className="product-card" key={product._id}>
                      <div className="product-image">
                        <img src={product.image || "/favicon.svg"} alt={product.name} onError={handleImageError} />
                        {availability.isSoldOut && <span className="product-tag">Sold out</span>}
                        <button
                          type="button"
                          className={`wishlist-button${wishlistIds.includes(product._id) ? " active" : ""}`}
                          aria-label={wishlistIds.includes(product._id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                          onClick={() => toggleWishlist(product._id)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill={wishlistIds.includes(product._id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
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
                        <div className="price"><strong>{product.price == null ? "Price not set" : `₹${Number(product.price).toLocaleString("en-IN")}`}</strong></div>
                        <button type="button" className="add-button" disabled={!availability.canAddToCart} onClick={() => addToCart(product)}>
                          {availability.label}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="empty-message">
                {search.trim()
                  ? "No products match your search."
                  : category !== "All"
                    ? `No products are available in ${selectedCategory?.name || category} yet.`
                    : "No products are available yet."}
              </p>
            )}
          </>
        )}
        <Link className="shop-back-banner" to="/">
          <span className="shop-back-button" aria-hidden="true">←</span>
          <span className="shop-back-copy"><strong>Back to Home</strong><small>Return to the main page</small></span>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Shop;
