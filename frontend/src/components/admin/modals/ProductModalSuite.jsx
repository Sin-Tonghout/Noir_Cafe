import { useEffect, useState } from "react";

export function ProductFormModal({ open, initialProduct, categories = [], saving, onClose, onSave }) {
  const isEdit = Boolean(initialProduct?.id);
  const [form, setForm] = useState({
    name: "",
    price: "",
    categoryId: "",
    imageUrl: "",
    description: "",
    available: true,
  });
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (initialProduct) {
      setForm({
        name: initialProduct.name || "",
        price: initialProduct.price ?? "",
        categoryId: initialProduct.categoryId ? String(initialProduct.categoryId) : "",
        imageUrl: initialProduct.imageUrl || "",
        description: initialProduct.description || "",
        available: Boolean(initialProduct.available),
      });
      setPreviewUrl(initialProduct.imageUrl || "");
    } else {
      setForm({
        name: "",
        price: "",
        categoryId: categories[0]?.id ? String(categories[0].id) : "",
        imageUrl: "",
        description: "",
        available: true,
      });
      setPreviewUrl("");
    }
  }, [open, initialProduct, categories]);

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Product name is required.";
    if (form.price === "" || Number(form.price) < 0) next.price = "Enter a valid non-negative price.";
    if (!form.categoryId) next.categoryId = "Please select a category.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      id: initialProduct?.id || null,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
      categoryId: Number(form.categoryId),
      available: Boolean(form.available),
    });
  };

  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <form className="cnm-dialog cnm-dialog--wide" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className={`bi ${isEdit ? "bi-pencil-square" : "bi-plus-circle"}`} style={{ color: "#c68b59" }} />
            <span>{isEdit ? `Edit Product #${initialProduct.id}` : "Add New Product"}</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>

        <div className="cnm-body">
          <div className="row g-3">
            <div className="col-12 col-md-5">
              <label className="cnm-label">Image Preview</label>
              <div className="cnm-image-preview mb-2">
                {previewUrl ? (
                  <img src={previewUrl} alt="Product preview" />
                ) : (
                  <div className="text-center text-muted small">
                    <i className="bi bi-image fs-2 d-block mb-1 opacity-50" />
                    No image selected
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                className="form-control form-control-sm"
                onChange={handleFileChange}
              />
            </div>

            <div className="col-12 col-md-7 d-grid gap-3">
              <div>
                <label className="cnm-label">Product Name *</label>
                <input
                  className={`cnm-input ${errors.name ? "is-invalid" : ""}`}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Caramel Macchiato"
                />
                {errors.name && <div className="cnm-error">{errors.name}</div>}
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="cnm-label">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className={`cnm-input ${errors.price ? "is-invalid" : ""}`}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="4.50"
                  />
                  {errors.price && <div className="cnm-error">{errors.price}</div>}
                </div>
                <div className="col-6">
                  <label className="cnm-label">Category *</label>
                  <select
                    className={`cnm-select ${errors.categoryId ? "is-invalid" : ""}`}
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="">Select...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  {errors.categoryId && <div className="cnm-error">{errors.categoryId}</div>}
                </div>
              </div>

              <div>
                <label className="cnm-label">Image URL</label>
                <input
                  className="cnm-input"
                  value={form.imageUrl}
                  onChange={(e) => {
                    setForm({ ...form, imageUrl: e.target.value });
                    setPreviewUrl(e.target.value);
                  }}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="cnm-label">Description</label>
                <textarea
                  rows={2}
                  className="cnm-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Tasting notes or ingredients..."
                />
              </div>

              <div className="form-check form-switch">
                <input
                  id="cnm-prod-available"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.available}
                  onChange={(e) => setForm({ ...form, available: e.target.checked })}
                />
                <label className="form-check-label small fw-medium" htmlFor="cnm-prod-available">
                  Available on storefront menu
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="cnm-btn-primary" disabled={saving}>
            <i className={`bi ${saving ? "bi-hourglass-split" : "bi-check-lg"}`} />
            <span>{saving ? "Saving..." : isEdit ? "Update Product" : "Save Product"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProductDetailsModal({ product, onClose, onEdit }) {
  if (!product) return null;
  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <div className="cnm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className="bi bi-cup-hot" style={{ color: "#c68b59" }} />
            <span>Product Details</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="cnm-body d-grid gap-3">
          {product.imageUrl && (
            <div className="cnm-image-preview" style={{ height: 190 }}>
              <img src={product.imageUrl} alt={product.name} />
            </div>
          )}
          <div className="cnm-detail-grid">
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Name</div>
              <div className="cnm-detail-value">{product.name}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Price</div>
              <div className="cnm-detail-value">${Number(product.price).toFixed(2)}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Category</div>
              <div className="cnm-detail-value">{product.categoryName || "-"}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Status</div>
              <div className="cnm-detail-value">{product.available ? "Available" : "Hidden"}</div>
            </div>
          </div>
          <div className="cnm-detail-item">
            <div className="cnm-detail-label">Description</div>
            <div className="small">{product.description || "No description provided."}</div>
          </div>
        </div>
        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Back
          </button>
          {onEdit && (
            <button type="button" className="cnm-btn-primary" onClick={() => onEdit(product)}>
              <i className="bi bi-pencil" />
              <span>Edit Product</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}