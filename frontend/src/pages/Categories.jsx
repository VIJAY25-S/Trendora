import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/useProducts";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function Categories() {
  const { products, loading, error, retry } = useProducts();

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );

  return (
    <div className="app">
      <SiteHeader />
      <main>
        <section className="page-banner">
          <p className="hero-label">EXPLORE THE EDIT</p>
          <h1>Shop by category</h1>
          <p>Browse everything by the collection that suits your style.</p>
        </section>

        <section className="category-page">
          {loading && <p className="page-message">Loading categories...</p>}
          {error && (
            <div className="api-notice" role="alert">
              <span>{error}</span>
              <button type="button" onClick={retry}>Try again</button>
            </div>
          )}
          {!loading && (
            <div className="category-card-grid">
              {categories.map((category) => {
                const categoryProducts = products.filter((product) => product.category === category);
                const featured = categoryProducts[0];
                return (
                  <Link
                    className="category-card"
                    key={category}
                    to={`/shop?category=${encodeURIComponent(category)}`}
                  >
                    <img
                      src={featured?.image || "/favicon.svg"}
                      alt={`${category} collection`}
                    />
                    <div>
                      <h2>{category}</h2>
                      <p>{categoryProducts.length} products</p>
                      <span>Shop collection →</span>
                    </div>
                  </Link>
                );
              })}
              {!error && categories.length === 0 && (
                <p className="empty-message">Products and categories will appear here soon.</p>
              )}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Categories;
