import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AdminCategories() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    API.get("/products")
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("The products API returned an invalid response.");
        }
        if (active) setProducts(data);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Categories could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const categories = useMemo(() => {
    const counts = new Map();
    products.forEach((product) => {
      if (product.category) {
        counts.set(product.category, (counts.get(product.category) || 0) + 1);
      }
    });
    return [...counts.entries()]
      .map(([name, productCount]) => ({ name, productCount }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const retry = () => {
    setError("");
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page">
        <p className="hero-label">STORE MANAGEMENT</p>
        <h1>Manage categories</h1>
        <p className="back-link"><Link to="/admin">← Back to dashboard</Link></p>
        <p>Categories are based on the categories assigned to your products. Edit products to rename or reorganize categories.</p>
        <p className="back-link"><Link className="primary-button" to="/admin/products/add">+ Add a product</Link></p>

        {error && (
          <div className="error-panel" role="alert">
            <p>{error}</p>
            <button className="secondary-button" type="button" onClick={retry}>Try again</button>
          </div>
        )}
        {loading && <p className="page-message">Loading categories...</p>}
        {!loading && !error && categories.length === 0 && (
          <p className="empty-message">No categories yet. Add a product to create one.</p>
        )}
        {!loading && !error && categories.length > 0 && (
          <div className="admin-list">
            {categories.map((category) => (
              <article className="admin-card category-admin-card" key={category.name}>
                <div>
                  <h2>{category.name}</h2>
                  <p>{category.productCount} {category.productCount === 1 ? "product" : "products"}</p>
                </div>
                <Link
                  className="secondary-button category-manage-link"
                  to={`/admin/products?category=${encodeURIComponent(category.name)}`}
                >
                  Manage products
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default AdminCategories;
