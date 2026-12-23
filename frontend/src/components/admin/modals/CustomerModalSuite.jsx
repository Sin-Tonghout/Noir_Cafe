import { useEffect, useState } from "react";

export function CustomerFormModal({ open, initialCustomer, saving, onClose, onSave }) {
  const isEdit = Boolean(initialCustomer?.id);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (initialCustomer) {
      setForm({
        fullName: initialCustomer.fullName || "",
        email: initialCustomer.email || "",
        phone: initialCustomer.phone || "",
        password: "",
      });
    } else {
      setForm({ fullName: "", email: "", phone: "", password: "" });
    }
  }, [open, initialCustomer]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!isEdit && !form.email.trim()) next.email = "Email is required.";
    if (!isEdit && form.password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSave({
      id: initialCustomer?.id || null,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      password: form.password || undefined,
    });
  };

  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <form className="cnm-dialog" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className={`bi ${isEdit ? "bi-person-gear" : "bi-person-plus"}`} style={{ color: "#c68b59" }} />
            <span>{isEdit ? `Edit Customer #${initialCustomer.id}` : "Add New Customer"}</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="cnm-body d-grid gap-3">
          <div>
            <label className="cnm-label">Full Name *</label>
            <input
              className={`cnm-input ${errors.fullName ? "is-invalid" : ""}`}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Sokha Chan"
            />
            {errors.fullName && <div className="cnm-error">{errors.fullName}</div>}
          </div>
          <div>
            <label className="cnm-label">Email *</label>
            <input
              type="email"
              className={`cnm-input ${errors.email ? "is-invalid" : ""}`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              disabled={isEdit}
              readOnly={isEdit}
              placeholder="customer@example.com"
            />
            {errors.email && <div className="cnm-error">{errors.email}</div>}
          </div>
          <div>
            <label className="cnm-label">Phone</label>
            <input
              className="cnm-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="012 345 678"
            />
          </div>
          {!isEdit && (
            <div>
              <label className="cnm-label">Temporary Password *</label>
              <input
                type="password"
                className={`cnm-input ${errors.password ? "is-invalid" : ""}`}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 characters"
              />
              {errors.password && <div className="cnm-error">{errors.password}</div>}
            </div>
          )}
        </div>
        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="cnm-btn-primary" disabled={saving}>
            <i className="bi bi-check-lg" />
            <span>{saving ? "Saving..." : isEdit ? "Update Customer" : "Save Customer"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function CustomerDetailsModal({ customer, onClose, onEdit }) {
  if (!customer) return null;
  return (
    <div className="cnm-backdrop" onClick={onClose}>
      <div className="cnm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cnm-header">
          <h2 className="cnm-title">
            <i className="bi bi-person-badge" style={{ color: "#c68b59" }} />
            <span>Customer Details</span>
          </h2>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="cnm-body">
          <div className="cnm-detail-grid">
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Customer ID</div>
              <div className="cnm-detail-value">#{customer.id}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Role</div>
              <div className="cnm-detail-value">{customer.role || "CUSTOMER"}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Full Name</div>
              <div className="cnm-detail-value">{customer.fullName || "-"}</div>
            </div>
            <div className="cnm-detail-item">
              <div className="cnm-detail-label">Phone</div>
              <div className="cnm-detail-value">{customer.phone || "-"}</div>
            </div>
          </div>
          <div className="cnm-detail-item mt-3">
            <div className="cnm-detail-label">Email</div>
            <div className="cnm-detail-value">{customer.email}</div>
          </div>
          <div className="cnm-detail-item mt-3">
            <div className="cnm-detail-label">Joined Date</div>
            <div className="cnm-detail-value">
              {customer.createdAt ? String(customer.createdAt).replace("T", " ").slice(0, 19) : "-"}
            </div>
          </div>
        </div>
        <div className="cnm-footer">
          <button type="button" className="cnm-btn-outline" onClick={onClose}>
            Back
          </button>
          {onEdit && (
            <button type="button" className="cnm-btn-primary" onClick={() => onEdit(customer)}>
              <i className="bi bi-pencil" />
              <span>Edit Customer</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}