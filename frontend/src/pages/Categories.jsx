import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useCategories } from "../context/useCategories";
import { useProducts } from "../context/useProducts";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = "/favicon.svg";
};

function Categories() {
  const { categories, loading, error, retry } = useCategories();
  const { products } = useProducts();
  const [searchParams] = useSearchParams();
  const selectedName = searchParams.get("category") || "";
  const selectedCategory = categories.find((category) => category.name === selectedName);
  const countCategoryProducts = (category) => products.filter((product) => (
    product.categoryId
      ? String(product.categoryId) === String(category._id)
      : product.category === category.name
  )).length;

  if (!loading && selectedCategory) {
    return <Navigate to={`/shop?category=${encodeURIComponent(selectedCategory.name)}`} replace />;
  }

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
                const productCount = countCategoryProducts(category);
                return (
                  <article className="category-card" key={category._id}>
                    <Link
                      className="category-card-main"
                      to={`/shop?category=${encodeURIComponent(category.name)}`}
                    >
                      <img
                        src={category.image || "/favicon.svg"}
                        alt={`${category.name} collection`}
                        onError={handleImageError}
                      />
                      <div>
                        <h2>{category.name}</h2>
                        {productCount > 0 && <p>{productCount} {productCount === 1 ? "product" : "products"}</p>}
                        <span>Explore collection →</span>
                      </div>
                    </Link>
                  </article>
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
