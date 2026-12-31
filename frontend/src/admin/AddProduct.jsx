import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useCategories } from "../context/useCategories";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AddProduct() {
  const { categories, loading: categoriesLoading, error: categoriesError, retry } = useCategories();
  const [form, setForm] = useState({
    name: "",
    price: "",
    categoryId: "",
    subcategoryId: "",
    brand: "",
    image: "",
    description: "",
    stock: "10",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "categoryId" ? { subcategoryId: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const selectedCategory = categories.find((category) => category._id === form.categoryId);
      const selectedSubcategory = selectedCategory?.subcategories.find((item) => item._id === form.subcategoryId);
      await API.post("/products", {
        ...form,
        name: form.name.trim(),
        category: selectedCategory?.name || "",
        subcategory: selectedSubcategory?.name || "",
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setMessage("Product added successfully.");
      setForm({
        name: "",
        price: "",
        categoryId: "",
        subcategoryId: "",
        brand: "",
        image: "",
        description: "",
        stock: "10",
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Product could not be added.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page">
        <p className="hero-label">STORE MANAGEMENT</p>
        <h1>Add a product</h1>
        <p className="back-link"><Link to="/admin/products">← Back to products</Link></p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}

        <form className="form-stack admin-product-form" onSubmit={handleSubmit}>
          <label>
            Product name
            <input name="name" value={form.name} onChange={updateField} required />
          </label>
          <label>
            Price (₹)
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Main category
            <select name="categoryId" value={form.categoryId} onChange={updateField} required disabled={categoriesLoading}>
              <option value="">{categoriesLoading ? "Loading categories..." : "Select a category"}</option>
              {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </select>
          </label>
          <label>
            Subcategory
            <select name="subcategoryId" value={form.subcategoryId} onChange={updateField} required disabled={!form.categoryId}>
              <option value="">Select a subcategory</option>
              {categories.find((category) => category._id === form.categoryId)?.subcategories.map((subcategory) => (
                <option key={subcategory._id} value={subcategory._id}>{subcategory.name}</option>
              ))}
            </select>
          </label>
          {categoriesError && <div className="error-panel" role="alert"><p>{categoriesError}</p><button className="secondary-button" type="button" onClick={retry}>Try again</button></div>}
          <label>
            Brand
            <input name="brand" value={form.brand} onChange={updateField} />
          </label>
          <label>
            Product image URL
            <input name="image" type="url" value={form.image} onChange={updateField} required />
          </label>
          <label>
            Description
            <textarea name="description" rows="4" value={form.description} onChange={updateField} />
          </label>
          <label>
            Stock
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={updateField}
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Adding product..." : "Add product"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}

export default AddProduct;
