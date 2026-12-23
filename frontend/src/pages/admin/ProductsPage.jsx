import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  id: null,
  name: "",
  price: "",
  categoryId: "",
  description: "",
  imageUrl: "",
  available: true,
};

export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([api("/products/all"), api("/categories/all")])
      .then(([p, c]) => {
        setProducts(Array.isArray(p) ? p : []);
        setCategories(Array.isArray(c) ? c : []);
      })
      .catch((e) => setError(e.message || "Failed to load products."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ? String(categories[0].id) : "",
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name || "",
      price: p.price ?? "",
      categoryId: p.categoryId ? String(p.categoryId) : "",
      description: p.description || "",
      imageUrl: p.imageUrl || "",
      available: Boolean(p.available),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      categoryId: Number(form.categoryId),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || null,
      available: Boolean(form.available),
    };
    try {
      if (form.id) {
        await api(`/products/${form.id}`, { method: "PUT", body: payload });
        toast.success(`Updated "${payload.name}".`);
      } else {
        await api("/products", { method: "POST", body: payload });
        toast.success(`Created "${payload.name}".`);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message || "Failed to save product.");
      toast.error(err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleAvail = async (p) => {
    setError("");
    try {
      await api(`/products/${p.id}`, {
        method: "PUT",
        body: {
          name: p.name,
          description: p.description,
          price: Number(p.price),
          imageUrl: p.imageUrl || null,
          categoryId: Number(p.categoryId),
          available: !p.available,
        },
      });
      toast.success(`${p.name} is now ${!p.available ? "available" : "hidden"}.`);
      load();
    } catch (err) {
      setError(err.message || "Failed to update availability.");
      toast.error(err.message || "Update failed.");
    }
  };

  const removeProd = async (p) => {
    if (!window.confirm(`Delete product "${p.name}"?`)) return;
    setError("");
    try {
      await api(`/products/${p.id}`, { method: "DELETE" });
      toast.success(`Deleted "${p.name}".`);
      load();
    } catch (err) {
      setError(err.message || "Failed to delete product.");
      toast.error(err.message || "Delete failed.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "ALL" && String(p.categoryId) !== String(catFilter)) return false;
      if (!q) return true;
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.categoryName || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter]);

  return (
    <AdminLayout
      title="Products"
      subtitle="Create, edit, and manage Caf&eacute; Noir menu items."
      actions={
        <button
          type="button"
          className="btn btn-dark rounded-pill px-4"
          onClick={openCreate}
        >
          + Add Product
        </button>
      }
    >
      {error && <div className="alert alert-danger small">{error}</div>}

      <div className="d-flex flex-column flex-xl-row justify-content-between align-items-stretch align-items-xl-center gap-3 mb-4">
        <div
          className="d-flex align-items-center gap-1 p-1 rounded-pill overflow-auto"
          style={{
            backgroundColor: "#F5EBDD",
            border: "1px solid var(--cn-border, #E6D8C8)",
            scrollbarWidth: "none",
          }}
        >
          <button
            type="button"
            onClick={() => setCatFilter("ALL")}
            className="btn btn-sm rounded-pill border-0 text-nowrap px-3 py-1"
            style={{
              backgroundColor: catFilter === "ALL" ? "#6F4E37" : "transparent",
              color: catFilter === "ALL" ? "#FFFDF8" : "#4A372B",
              fontWeight: catFilter === "ALL" ? 600 : 500,
            }}
          >
            All ({products.length})
          </button>
          {categories.map((c) => {
            const active = String(catFilter) === String(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(String(c.id))}
                className="btn btn-sm rounded-pill border-0 text-nowrap px-3 py-1"
                style={{
                  backgroundColor: active ? "#6F4E37" : "transparent",
                  color: active ? "#FFFDF8" : "#4A372B",
                  fontWeight: active ? 600 : 500,
                }}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          className="form-control rounded-pill px-3"
          style={{ maxWidth: 280, borderColor: "var(--cn-border, #E6D8C8)" }}
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    Loading products...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">#{p.id}</td>
                    <td>
                      <div className="fw-semibold">{p.name}</div>
                      {p.description && (
                        <div className="small text-muted">{p.description}</div>
                      )}
                    </td>
                    <td>
                      <span className="badge rounded-pill bg-light text-dark border px-3 py-2">
                        {p.categoryName || "-"}
                      </span>
                    </td>
                    <td className="fw-semibold">${Number(p.price).toFixed(2)}</td>
                    <td>
                      <span
                        className="badge rounded-pill px-3 py-2"
                        style={
                          p.available
                            ? { backgroundColor: "#D4EDDA", color: "#155724" }
                            : { backgroundColor: "#F8D7DA", color: "#842029" }
                        }
                      >
                        {p.available ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark rounded-pill px-3 me-2"
                        onClick={() => openEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill px-3 me-2"
                        onClick={() => toggleAvail(p)}
                      >
                        {p.available ? "Hide" : "Show"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                        onClick={() => removeProd(p)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(33,26,23,0.55)" }}
          onClick={() => setModalOpen(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <form className="modal-content" onSubmit={handleSave}>
              <div className="modal-header">
                <h2 className="modal-title h5 mb-0">
                  {form.id ? `Edit Product #${form.id}` : "Add Product"}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setModalOpen(false)}
                />
              </div>
              <div className="modal-body d-grid gap-3">
                <div>
                  <label className="form-label fw-semibold">Name</label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    maxLength={150}
                  />
                </div>
                <div className="row g-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Category</label>
                    <select
                      className="form-select"
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                      required
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label fw-semibold">
                    Image URL <span className="text-muted fw-normal">(Optional)</span>
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
                <div className="form-check form-switch">
                  <input
                    id="prod-avail-switch"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="prod-avail-switch">
                    Available on menu
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-dark rounded-pill px-4"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-dark rounded-pill px-4"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}