
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("10");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const categoryFilter = searchParams.get("category") || "";
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort();
  const filteredProducts = categoryFilter
    ? products.filter((product) => product.category === categoryFilter)
    : products;

  useEffect(() => {
    API.get("/products")
      .then(({ data }) => setProducts(data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Products could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!name.trim() || Number(price) <= 0 || !category.trim()) {
      setError("Please enter a name, category, and a price greater than zero.");
      return;
    }

    const productData = {
      name,
      price: Number(price),
      category,
      image,
      description,
      stock: Number(stock),
    };

    try {
      if (editId) {
        await API.put(`/products/${editId}`, productData);
        setMessage("Product updated successfully.");
      } else {
        await API.post("/products", productData);
        setMessage("Product added successfully.");
      }

      clearForm();
      const { data } = await API.get("/products");
      setProducts(data);
    } catch (error) {
      setError(error.response?.data?.message || "Product could not be saved.");
    }
  };

  const startEdit = (product) => {
    setEditId(product._id);
    setName(product.name);
    setPrice(product.price);
    setCategory(product.category);
    setImage(product.image || "");
    setDescription(product.description || "");
    setStock(product.stock ?? 10);
  };

  const clearForm = () => {
    setName("");
    setPrice("");
    setCategory("");
    setImage("");
    setDescription("");
    setStock("10");
    setEditId(null);
  };

  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${id}`);
      setMessage("Product deleted successfully.");
      const { data } = await API.get("/products");
      setProducts(data);
    } catch (error) {
      setError(error.response?.data?.message || "Product could not be deleted.");
    }
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page">
      <p className="hero-label">STORE MANAGEMENT</p>
      <h1>Manage products</h1>
      <p className="back-link"><Link to="/admin">← Back to dashboard</Link></p>
      <p className="back-link"><Link className="primary-button" to="/admin/products/add">+ Add a product</Link></p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="success-message" role="status">{message}</p>}
      <label className="admin-category-filter">
        Filter products by category
        <select
          value={categoryFilter}
          onChange={(event) => setSearchParams(
            event.target.value ? { category: event.target.value } : {},
            { replace: true }
          )}
        >
          <option value="">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <h2>{editId ? "Edit product" : "Add a product"}</h2>

      <form
        onSubmit={handleSubmit}
        className="form-stack admin-product-form"
      >
        <input
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="1"
          required
        />

        <input
          placeholder="Category (Shoes, Fashion, Accessories)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />

        <input
          placeholder="Product Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />

        <textarea
          placeholder="Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="number"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          min="0"
        />

        <button type="submit">
          {editId ? "Update Product" : "Add Product"}
        </button>

        {editId && (
          <button type="button" onClick={clearForm}>
            Cancel Edit
          </button>
        )}
      </form>

      <h2>{categoryFilter ? `${categoryFilter} products (${filteredProducts.length})` : `All Products (${products.length})`}</h2>

      {loading ? (
        <p className="page-message">Loading products...</p>
      ) : error && products.length === 0 ? (
        <p className="empty-message">Unable to show products until the API is available.</p>
      ) : filteredProducts.length === 0 ? (
        <p className="empty-message">No products available.</p>
      ) : (
        <div className="admin-list">{filteredProducts.map((product) => (
          <div
            key={product._id}
            className="admin-card product-admin-card"
          >
            <h3>{product.name}</h3>
            <p>Category: {product.category}</p>
            <p>Price: ₹{product.price}</p>
            <p>Stock: {product.stock}</p>

            <button onClick={() => startEdit(product)}>
              Edit ✏️
            </button>

            <button onClick={() => deleteProduct(product._id)}>
              Delete 🗑️
            </button>
          </div>
        ))}</div>
      )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default AdminProducts;
