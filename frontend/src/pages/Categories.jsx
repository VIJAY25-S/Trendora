import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCategories } from "../context/useCategories";
import { useProducts } from "../context/useProducts";
import { useCart } from "../context/useCart";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function Categories() {
  const { categories, loading, error, retry } = useCategories();
  const { products, loading: productsLoading, error: productsError, retry: retryProducts } = useProducts();
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedName = searchParams.get("category") || "";
  const selectedSubcategoryName = searchParams.get("subcategory") || "";
  const selectedCategory = categories.find((category) => category.name === selectedName);
  const selectedSubcategory = selectedCategory?.subcategories.find(
    (subcategory) => subcategory.name === selectedSubcategoryName
  );
  const productCounts = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
    return counts;
  }, {});
  const categoryProducts = useMemo(
    () => products.filter((product) => (
      product.category === selectedCategory?.name
      && (!selectedSubcategoryName || product.subcategory === selectedSubcategoryName)
    )),
    [products, selectedCategory, selectedSubcategoryName]
  );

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
              {selectedSubcategory && (
                <button
                  className="text-button category-back-button"
                  type="button"
                  onClick={() => setSearchParams({ category: selectedCategory.name })}
                >
                  ← All {selectedCategory.name} subcategories
                </button>
              )}
              <div className="category-detail-heading">
                <img src={selectedCategory.image || "/favicon.svg"} alt="" />
                <div><p className="hero-label">THE COLLECTION</p><h2>{selectedCategory.name}</h2><p>{productCounts[selectedCategory.name] || 0} products</p></div>
              </div>
              <div className="category-card-grid subcategory-full-grid">
                {selectedCategory.subcategories.map((subcategory) => (
                  <Link
                    className="subcategory-feature-card"
                    key={subcategory._id}
                    to={`/categories?category=${encodeURIComponent(selectedCategory.name)}&subcategory=${encodeURIComponent(subcategory.name)}`}
                  >
                    <img src={subcategory.image || "/favicon.svg"} alt={subcategory.name} loading="lazy" />
                    <span>{subcategory.name}</span>
                  </Link>
                ))}
                {selectedCategory.subcategories.length === 0 && <p className="empty-message">No subcategories have been added yet.</p>}
              </div>
              <section className="category-products-section">
                <div className="section-heading">
                  <p className="hero-label">SHOP THE COLLECTION</p>
                  <h2>{selectedSubcategory ? `${selectedSubcategory.name} products` : `${selectedCategory.name} products`}</h2>
                </div>
                {productsError && (
                  <div className="api-notice" role="alert">
                    <span>{productsError}</span>
                    <button type="button" onClick={retryProducts}>Try again</button>
                  </div>
                )}
                {productsLoading && <p className="page-message">Loading products...</p>}
                {!productsLoading && categoryProducts.length > 0 && (
                  <div className="product-grid">
                    {categoryProducts.map((product) => (
                      <article className="product-card" key={product._id}>
                        <div className="product-image">
                          <img src={product.image || "/favicon.svg"} alt={product.name} loading="lazy" />
                          {product.stock <= 0 && <span className="product-tag">Sold out</span>}
                        </div>
                        <div className="product-info">
                          <p className="product-category">
                            {product.subcategory ? `${product.category} · ${product.subcategory}` : product.category}
                          </p>
                          {product.brand && <p className="product-brand">{product.brand}</p>}
                          <h3>{product.name}</h3>
                          <p className="product-description">{product.description}</p>
                          <div className="price"><strong>₹{Number(product.price).toLocaleString("en-IN")}</strong></div>
                          <button
                            className="add-button"
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => addToCart(product)}
                          >
                            {product.stock <= 0 ? "Out of stock" : "Add to cart +"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                {!productsLoading && !productsError && categoryProducts.length === 0 && (
                  <p className="empty-message">No products in this collection yet.</p>
                )}
              </section>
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
