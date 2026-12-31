
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import API from "../services/api";
import { useCategories } from "../context/useCategories";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("10");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { categories: categoryData, error: categoriesError, retry: retryCategories } = useCategories();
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
    if (stock === "" || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      setError("Please enter a valid stock quantity.");
      return;
    }
    if (!editId && (!categoryId || categoryId === "legacy" || !subcategoryId || !image.trim())) {
      setError("Choose a category, subcategory, and product image.");
      return;
    }

    const productData = {
      name,
      price: Number(price),
      categoryId: categoryId && categoryId !== "legacy" ? categoryId : "",
      subcategoryId: categoryId && categoryId !== "legacy" ? subcategoryId : "",
      category: categoryData.find((item) => item._id === categoryId)?.name || category,
      subcategory: categoryData.find((item) => item._id === categoryId)?.subcategories.find((item) => item._id === subcategoryId)?.name || subcategory,
      brand,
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
    setPrice(product.price ?? "");
    setCategory(product.category);
    setSubcategory(product.subcategory || "");
    const matchedCategory = categoryData.find((item) => item._id === product.categoryId || item.name === product.category);
    setCategoryId(matchedCategory?._id || "legacy");
    setSubcategoryId(matchedCategory?.subcategories.find((item) => item._id === product.subcategoryId || item.name === product.subcategory)?._id || "");
    setBrand(product.brand || "");
    setImage(product.image || "");
    setDescription(product.description || "");
    setStock(product.stock ?? "");
  };

  const clearForm = () => {
    setName("");
    setPrice("");
    setCategory("");
    setSubcategory("");
    setCategoryId("");
    setSubcategoryId("");
    setBrand("");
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
      {categoriesError && <div className="error-panel" role="alert"><p>{categoriesError}</p><button className="secondary-button" type="button" onClick={retryCategories}>Retry categories</button></div>}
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

        <label>
          Main category
          <select
            value={categoryId}
            onChange={(event) => {
              const selected = categoryData.find((item) => item._id === event.target.value);
              setCategoryId(event.target.value);
              setCategory(selected?.name || "");
              setSubcategory("");
              setSubcategoryId("");
            }}
            required
          >
            <option value="">Select a category</option>
            {category && !categoryData.some((item) => item.name === category) && <option value="legacy">{category} (legacy product)</option>}
            {categoryData.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>

        <label>
          Subcategory
          <select
            value={subcategoryId}
            required={!editId && categoryId !== "legacy"}
            onChange={(event) => {
              const selected = categoryData.find((item) => item._id === categoryId)?.subcategories.find((item) => item._id === event.target.value);
              setSubcategoryId(event.target.value);
              setSubcategory(selected?.name || "");
            }}
            disabled={!categoryId || categoryId === "legacy"}
          >
            <option value="">Select a subcategory</option>
            {categoryData.find((item) => item._id === categoryId)?.subcategories.map((item) => (
              <option key={item._id} value={item._id}>{item.name}</option>
            ))}
          </select>
        </label>

        <input placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />

        <input
          placeholder="Product Image URL"
          value={image}
          required={!editId}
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
          required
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
            <p>Category: {product.category}{product.subcategory ? ` · ${product.subcategory}` : ""}</p>
            <p>Price: {product.price == null ? "Price not set" : `₹${Number(product.price).toLocaleString("en-IN")}`}</p>
            <p>Stock: {product.stock == null ? "Not set" : product.stock}</p>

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
