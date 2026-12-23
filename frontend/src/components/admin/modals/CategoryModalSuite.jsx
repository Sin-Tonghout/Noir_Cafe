import { useEffect, useState } from "react";

export function CategoryFormModal({ open, initialCategory, saving, onClose, onSave }) {
  const isEdit = Boolean(initialCategory?.id);
  const [form, setForm] = useState({ name: "", description: "", active: true });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (initialCategory) {
      setForm({
        name: initialCategory.name || "",
        description: initialCategory.description || "",
        active: Boolean(initialCategory.active),
      });
    } else {
      setForm({ name: "", description: "", active: true });
    }
  }, [open, initialCategory]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: "Category name is required." });
      return;
    }
    onSave({
      id: initialCategory?.id || null,
      name: form.name.trim(),
      description: form.description.trim(),
      active: Boolean(form.active),
    });
  };

  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <form className="cnm-dialog" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className={`bi ${isEdit ? "bi-pencil-square" : "bi-tag"}`} style={{ color: "#c68b59" }} />
            <span>{isEdit ? `Edit Category #${initialCategory.id}` : "Add New Category"}</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="cnm-body d-grid gap-3">
          <div>
            <label className="cnm-label">Category Name *</label>
            <input
              className={`cnm-input ${errors.name ? "is-invalid" : ""}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Signature Drinks"
            />
            {errors.name && <div className="cnm-error">{errors.name}</div>}
          </div>
          <div>
            <label className="cnm-label">Description</label>
            <textarea
              rows={3}
              className="cnm-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short summary for this category..."
            />
          </div>
          <div className="form-check form-switch">
            <input
              id="cnm-cat-active"
              type="checkbox"
              className="form-check-input"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label className="form-check-label small fw-medium" htmlFor="cnm-cat-active">
              Active (visible to customers)
            </label>
          </div>
        </div>
        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="cnm-btn-primary" disabled={saving}>
            <i className="bi bi-check-lg" />
            <span>{saving ? "Saving..." : isEdit ? "Update Category" : "Save Category"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function CategoryDetailsModal({ category, onClose, onEdit }) {
  if (!category) return null;
  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <div className="cnm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className="bi bi-tags" style={{ color: "#c68b59" }} />
            <span>Category Details</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="cnm-body d-grid gap-3">
          <div className="cnm-detail-grid">
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Category ID</div>
              <div className="cnm-detail-value">#{category.id}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Status</div>
              <div className="cnm-detail-value">{category.active ? "Active" : "Inactive"}</div>
            </div>
          </div>
          <div className="cnm-detail-item">
            <div className="cnm-detail-label">Name</div>
            <div className="cnm-detail-value">{category.name}</div>
          </div>
          <div className="cnm-detail-item">
            <div className="cnm-detail-label">Description</div>
            <div className="small">{category.description || "No description provided."}</div>
          </div>
        </div>
        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Back
          </button>
          {onEdit && (
            <button type="button" className="cnm-btn-primary" onClick={() => onEdit(category)}>
              <i className="bi bi-pencil" />
              <span>Edit Category</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}