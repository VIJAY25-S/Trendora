import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function AddProduct() {
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    image: "",
    description: "",
    stock: "10",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await API.post("/products", {
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setMessage("Product added successfully.");
      setForm({
        name: "",
        price: "",
        category: "",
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
            Category
            <input name="category" value={form.category} onChange={updateField} required />
          </label>
          <label>
            Image URL
            <input name="image" type="url" value={form.image} onChange={updateField} />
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
