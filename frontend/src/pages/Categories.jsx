import { Link, useSearchParams } from "react-router-dom";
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
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedName = searchParams.get("category") || "";
  const selectedCategory = categories.find((category) => category.name === selectedName);
  const productCounts = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
    return counts;
  }, {});

  return (
    <div className="app">
      <SiteHeader />
      <main>
        <section className="page-banner">
          <p className="hero-label">EXPLORE THE EDIT</p>
          <h1>Shop by category</h1>
          <p>{selectedCategory ? `Explore ${selectedCategory.name} by collection.` : "Browse everything by the collection that suits your style."}</p>
        </section>

        <section className="category-page">
          {loading && <p className="page-message">Loading categories...</p>}
          {error && (
            <div className="api-notice" role="alert">
              <span>{error}</span>
              <button type="button" onClick={retry}>Try again</button>
            </div>
          )}
          {!loading && selectedCategory && (
            <section className="category-subcategory-view">
              <button className="text-button category-back-button" type="button" onClick={() => setSearchParams({})}>← All categories</button>
              <div className="category-detail-heading">
                <img src={selectedCategory.image || "/favicon.svg"} alt="" onError={handleImageError} />
                <div><p className="hero-label">THE COLLECTION</p><h2>{selectedCategory.name}</h2><p>{productCounts[selectedCategory.name] || 0} products</p></div>
              </div>
              <div className="category-card-grid subcategory-full-grid">
                {selectedCategory.subcategories.map((subcategory) => (
                  <Link
                    className="subcategory-feature-card"
                    key={subcategory._id}
                    to={`/shop?category=${encodeURIComponent(selectedCategory.name)}&subcategory=${encodeURIComponent(subcategory.name)}&categoryId=${encodeURIComponent(selectedCategory._id)}&subcategoryId=${encodeURIComponent(subcategory._id)}`}
                  >
                    <img src={subcategory.image || "/favicon.svg"} alt={subcategory.name} loading="lazy" onError={handleImageError} />
                    <span>{subcategory.name}</span>
                  </Link>
                ))}
                {selectedCategory.subcategories.length === 0 && <p className="empty-message">No subcategories have been added yet.</p>}
              </div>
            </section>
          )}
          {!loading && !selectedCategory && (
            <div className="category-card-grid">
              {categories.map((category) => {
                return (
                  <article className="category-card" key={category}>
                    <Link
                      className="category-card-main"
                      to={`/categories?category=${encodeURIComponent(category.name)}`}
                    >
                      <img
                        src={category.image || "/favicon.svg"}
                        alt={`${category.name} collection`}
                        onError={handleImageError}
                      />
                      <div>
                        <h2>{category.name}</h2>
                        <p>{productCounts[category.name] || 0} products · {category.subcategories.length} subcategories</p>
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
