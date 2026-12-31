import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useCategories } from "../context/useCategories";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

const emptyForm = () => ({ name: "", image: "", imageFile: null, preview: "", subcategories: [] });
const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = "/favicon.svg";
};

const readPreview = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error("The selected image could not be previewed."));
  reader.readAsDataURL(file);
});

const imageId = (url) => url.match(/\/api\/categories\/images\/([a-f\d]{24})$/i)?.[1];

function AdminCategories() {
  const { categories, loading, error: loadError, retry } = useCategories();
  const [productCounts, setProductCounts] = useState({});
  const [productError, setProductError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    API.get("/products")
      .then(({ data }) => {
        const counts = {};
        data.forEach((product) => {
          if (!counts[product.category]) counts[product.category] = { total: 0, subcategories: {} };
          counts[product.category].total += 1;
          if (product.subcategory) {
            counts[product.category].subcategories[product.subcategory] =
              (counts[product.category].subcategories[product.subcategory] || 0) + 1;
          }
        });
        if (active) setProductCounts(counts);
      })
      .catch((requestError) => {
        if (active) setProductError(requestError.response?.data?.message || "Product counts could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return categories.filter((category) =>
      `${category.name} ${category.subcategories.map((item) => item.name).join(" ")}`
        .toLocaleLowerCase()
        .includes(query)
    );
  }, [categories, search]);

  const chooseImage = async (file, apply) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setError("Choose a JPG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Images must be 8 MB or smaller.");
      return;
    }
    try {
      const preview = await readPreview(file);
      apply(file, preview);
      setError("");
    } catch (previewError) {
      setError(previewError.message);
    }
  };

  const uploadPendingImage = async (image, file, uploaded) => {
    if (!file) return image;
    const data = new FormData();
    data.append("image", file);
    const { data: result } = await API.post("/categories/images", data);
    uploaded.push(result.url);
    return result.url;
  };

  const clearForm = () => {
    setForm(emptyForm());
    setEditId("");
  };

  const editCategory = (category) => {
    setError("");
    setMessage("");
    setEditId(category._id);
    setForm({
      name: category.name,
      image: category.image || "",
      imageFile: null,
      preview: category.image || "",
      subcategories: category.subcategories.map((item) => ({
        _id: item._id,
        name: item.name,
        image: item.image || "",
        imageFile: null,
        preview: item.image || "",
      })),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!form.name.trim() || (!editId && !(form.image || form.imageFile))) {
      setError("Enter a category name and choose its image.");
      return;
    }
    if (form.subcategories.some((item) => (
      !item.name.trim() || ((!editId || !item._id) && !(item.image || item.imageFile))
    ))) {
      setError("Every subcategory needs a name and its own image.");
      return;
    }

    setSaving(true);
    const uploaded = [];
    try {
      const categoryImage = await uploadPendingImage(form.image, form.imageFile, uploaded);
      const subcategories = [];
      for (const item of form.subcategories) {
        subcategories.push({
          ...(item._id ? { _id: item._id } : {}),
          name: item.name.trim(),
          image: await uploadPendingImage(item.image, item.imageFile, uploaded),
        });
      }
      const payload = { name: form.name.trim(), image: categoryImage, subcategories };
      if (editId) await API.put(`/categories/${editId}`, payload);
      else await API.post("/categories", payload);

      const newUrls = new Set([categoryImage, ...subcategories.map((item) => item.image)]);
      const oldUrls = editId
        ? categories.find((item) => item._id === editId)
          ? [
            categories.find((item) => item._id === editId).image,
            ...categories.find((item) => item._id === editId).subcategories.map((item) => item.image),
          ]
          : []
        : [];
      for (const url of oldUrls) {
        const id = url && imageId(url);
        if (id && !newUrls.has(url)) {
          try {
            await API.delete(`/categories/images/${id}`);
          } catch (cleanupError) {
            if (![404, 409].includes(cleanupError.response?.status)) {
              setMessage("Category saved, but an unused previous image could not be removed.");
            }
          }
        }
      }
      clearForm();
      retry();
      setMessage(editId ? "Category updated successfully." : "Category created successfully.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Category could not be saved.");
      for (const url of uploaded) {
        const id = imageId(url);
        if (id) {
          try {
            await API.delete(`/categories/images/${id}`);
          } catch (cleanupError) {
            if (![404, 409].includes(cleanupError.response?.status)) {
              setMessage("An uploaded image could not be cleaned up after the save failed.");
            }
          }
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete "${category.name}" and its subcategories?`)) return;
    setError("");
    setMessage("");
    try {
      await API.delete(`/categories/${category._id}`);
      for (const url of [category.image, ...category.subcategories.map((item) => item.image)]) {
        const id = url && imageId(url);
        if (!id) continue;
        try {
          await API.delete(`/categories/images/${id}`);
        } catch (cleanupError) {
          if (![404, 409].includes(cleanupError.response?.status)) {
            setMessage("Category deleted, but an unused image could not be removed.");
          }
        }
      }
      retry();
      setMessage("Category deleted successfully.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Category could not be deleted.");
    }
  };

  const setSubcategoryField = (index, field, value, file = null) => {
    setForm((current) => ({
      ...current,
      subcategories: current.subcategories.map((item, itemIndex) => (
        itemIndex === index
          ? { ...item, [field]: value, ...(field === "preview" ? { imageFile: file, image: file ? "" : value ? item.image : "" } : {}) }
          : item
      )),
    }));
  };

  return (
    <div className="app">
      <SiteHeader />
      <main className="admin-page category-management-page">
        <p className="hero-label">STORE MANAGEMENT</p>
        <h1>Manage categories</h1>
        <p className="back-link"><Link to="/admin">← Back to dashboard</Link></p>
        <p>Create image-led collections and organize their subcategories. Existing products stay in the catalog when categories are managed.</p>

        {(error || loadError) && (
          <div className="error-panel" role="alert">
            <p>{error || loadError}</p>
            {loadError && <button className="secondary-button" type="button" onClick={retry}>Try again</button>}
          </div>
        )}
        {productError && <p className="form-error" role="alert">{productError}</p>}
        {message && <p className="success-message" role="status">{message}</p>}

        <form className="form-stack category-editor" onSubmit={saveCategory}>
          <h2>{editId ? "Edit category" : "Add a category"}</h2>
          <label>
            Category name
            <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} maxLength="80" required />
          </label>
          <label>
            Category image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(event) => chooseImage(event.target.files?.[0], (file, preview) => setForm((current) => ({ ...current, imageFile: file, preview })))}
            />
          </label>
          {(form.preview || form.image) && (
            <div className="category-image-preview">
              <img src={form.preview || form.image} alt="Category preview" onError={handleImageError} />
              <button type="button" className="secondary-button" onClick={() => setForm((current) => ({ ...current, image: "", imageFile: null, preview: "" }))}>Remove image</button>
            </div>
          )}
          <div className="category-editor-subcategories">
            <div className="category-editor-heading">
              <h3>Subcategories</h3>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setForm((current) => ({ ...current, subcategories: [...current.subcategories, { name: "", image: "", imageFile: null, preview: "" }] }))}
              >
                + Add subcategory
              </button>
            </div>
            {form.subcategories.map((item, index) => (
              <div className="category-editor-subcategory" key={item._id || `new-${index}`}>
                <label>
                  Subcategory name
                  <input value={item.name} maxLength="80" onChange={(event) => setSubcategoryField(index, "name", event.target.value)} required />
                </label>
                <label>
                  Subcategory image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(event) => chooseImage(event.target.files?.[0], (file, preview) => setSubcategoryField(index, "preview", preview, file))}
                  />
                </label>
                {(item.preview || item.image) && (
                  <div className="category-image-preview">
                    <img src={item.preview || item.image} alt={`${item.name || "Subcategory"} preview`} onError={handleImageError} />
                    <button type="button" className="secondary-button" onClick={() => setSubcategoryField(index, "preview", "", null)}>Remove image</button>
                  </div>
                )}
                <button type="button" className="text-button" onClick={() => setForm((current) => ({ ...current, subcategories: current.subcategories.filter((_, itemIndex) => itemIndex !== index) }))}>Remove subcategory</button>
              </div>
            ))}
          </div>
          <div className="category-editor-actions">
            <button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : editId ? "Save changes" : "Create category"}</button>
            {editId && <button className="secondary-button" type="button" onClick={clearForm}>Cancel edit</button>}
          </div>
        </form>

        <div className="category-list-heading">
          <h2>All categories ({categories.length})</h2>
          <label>
            Search categories
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search category or subcategory" />
          </label>
        </div>
        {loading && <p className="page-message">Loading categories...</p>}
        {!loading && !loadError && filteredCategories.length === 0 && <p className="empty-message">No matching categories found.</p>}
        {!loading && filteredCategories.length > 0 && (
          <div className="admin-list">
            {filteredCategories.map((category) => {
              const productCount = productCounts[category.name]?.total || 0;
              return (
                <article className="admin-card category-admin-card" key={category._id}>
                  <img className="category-admin-image" src={category.image || "/favicon.svg"} alt="" onError={handleImageError} />
                  <div className="category-admin-copy">
                    <h3>{category.name}</h3>
                    <p>
                      {productCount > 0 && `${productCount} ${productCount === 1 ? "product" : "products"} · `}
                      {category.subcategories.length} subcategories
                    </p>
                    <div className="category-admin-subcategory-grid">
                      {category.subcategories.map((item) => {
                        const subcategoryProductCount = productCounts[category.name]?.subcategories[item.name] || 0;
                        return (
                          <span key={item._id}>
                            <img src={item.image || "/favicon.svg"} alt="" onError={handleImageError} />
                            {item.name}{subcategoryProductCount > 0 && ` (${subcategoryProductCount})`}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className="category-admin-actions">
                    <Link className="secondary-button category-manage-link" to={`/admin/products?category=${encodeURIComponent(category.name)}`}>Products</Link>
                    <button className="secondary-button" type="button" onClick={() => editCategory(category)}>Edit</button>
                    <button className="secondary-button danger-button" type="button" onClick={() => deleteCategory(category)}>Delete</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default AdminCategories;
