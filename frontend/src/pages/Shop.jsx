import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { useProducts } from "../context/useProducts";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { useCategories } from "../context/useCategories";

const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = "/favicon.svg";
};

function Shop() {
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const subcategory = searchParams.get("subcategory") || "";
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState("grid");
  const { products, loading, error, retry } = useProducts();
  const { categories: categoryData, error: categoryError, retry: retryCategories } = useCategories();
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

  const categories = useMemo(() => ["All", ...categoryData.map((item) => item.name)], [categoryData]);
  const selectedCategory = categoryData.find((item) => item.name === category);
  const selectedSubcategory = selectedCategory?.subcategories.find((item) => item.name === subcategory);
  const categoryId = searchParams.get("categoryId") || selectedCategory?._id || "";
  const subcategoryId = searchParams.get("subcategoryId") || selectedSubcategory?._id || "";
  const allCategories = useMemo(() => [
    ...categories,
    ...new Set(products.map((product) => product.category).filter((item) => item && !categories.includes(item))),
  ], [categories, products]);
  const subcategories = useMemo(
    () => {
      const configured = categoryData.find((item) => item.name === category);
      if (configured) return configured.subcategories;
      const seen = new Set();
      return products
        .filter((product) => product.category === category && product.subcategory)
        .filter((product) => {
          if (seen.has(product.subcategory)) return false;
          seen.add(product.subcategory);
          return true;
        })
        .map((product) => ({
          name: product.subcategory,
          image: product.image || "/favicon.svg",
        }));
    },
    [categoryData, category, products]
  );
  const query = search.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.description || ""}`.toLowerCase().includes(query);
    const matchesCategory = category === "All" || (
      categoryId && product.categoryId
        ? String(product.categoryId) === String(categoryId)
        : product.category === category
    );
    const matchesSubcategory = !subcategory || (
      subcategoryId && product.subcategoryId
        ? String(product.subcategoryId) === String(subcategoryId)
        : product.subcategory === subcategory
    );
    return matchesSearch && matchesCategory && matchesSubcategory;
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
              {subcategory
                ? <>{selectedSubcategory?.name || subcategory}<br /><span>collection</span></>
                : category !== "All"
                  ? <>{selectedCategory?.name || category}<br /><span>collection</span></>
                  : <>Find your next<br /><span>favourite.</span></>}
            </h1>
            <p>
              {subcategory
                ? `Browse ${filteredProducts.length} products in ${selectedSubcategory?.name || subcategory}.`
                : category !== "All"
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
                onClick={() => setSearchParams(
                  item === "All" ? {} : { category: item },
                  { replace: true }
                )}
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
              to={selectedCategory
                ? `/categories?category=${encodeURIComponent(selectedCategory.name)}`
                : "/categories"}
            >
              ← Back to Categories
            </Link>
          )}
          {category !== "All" && subcategories.length > 0 && (
            <div className="subcategory-image-grid shop-subcategory-image-grid" aria-label={`${category} subcategories`}>
              {subcategories.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className={`subcategory-image-card${subcategory === item.name ? " active" : ""}`}
                  aria-pressed={subcategory === item.name}
                  onClick={() => setSearchParams(
                    {
                      category,
                      subcategory: item.name,
                      ...(selectedCategory ? { categoryId: selectedCategory._id } : {}),
                      ...(item._id ? { subcategoryId: item._id } : {}),
                    },
                    { replace: true }
                  )}
                >
                  <img src={item.image || "/favicon.svg"} alt={item.name} loading="lazy" onError={handleImageError} />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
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
        {loading && <p className="page-message">Loading products...</p>}
        {!loading && (
          <>
            <div className="shop-results-heading">
              <p className="result-count">{filteredProducts.length} products</p>
              <div className="view-toggle" aria-label="Product view">
                <button type="button" className={view === "grid" ? "active" : ""} aria-label="Grid view" onClick={() => setView("grid")}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                </button>
                <button type="button" className={view === "list" ? "active" : ""} aria-label="List view" onClick={() => setView("list")}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="18" height="3" rx="1" /><rect x="3" y="10.5" width="18" height="3" rx="1" /><rect x="3" y="17" width="18" height="3" rx="1" /></svg>
                </button>
              </div>
            </div>
            <div className={`product-grid${view === "list" ? " product-grid-list" : ""}`}>
              {filteredProducts.map((product) => (
                <article className="product-card" key={product._id}>
                  <div className="product-image">
                    <img src={product.image || "/favicon.svg"} alt={product.name} onError={handleImageError} />
                    {product.stock <= 0 && <span className="product-tag">Sold out</span>}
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
                      {product.subcategory ? `${product.category} · ${product.subcategory}` : product.category}
                    </p>
                    {product.brand && <p className="product-brand">{product.brand}</p>}
                    <h3>{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    <div className="price"><strong>₹{Number(product.price).toLocaleString("en-IN")}</strong></div>
                    <button className="add-button" disabled={product.stock <= 0} onClick={() => addToCart(product)}>
                      {product.stock <= 0 ? "Out of stock" : "Add to cart +"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filteredProducts.length === 0 && <p className="empty-message">No products match your search.</p>}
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
