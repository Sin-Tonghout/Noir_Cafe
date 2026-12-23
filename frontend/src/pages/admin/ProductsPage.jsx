import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import TablePagination from "../../components/admin/TablePagination";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  categoryId: "",
  available: true,
};

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [page, setPage] = useState(1);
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

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter]);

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
      description: p.description || "",
      price: p.price ?? "",
      imageUrl: p.imageUrl || "",
      categoryId: p.categoryId ? String(p.categoryId) : "",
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
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
      categoryId: Number(form.categoryId),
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
      setError(err.message || "Failed to update product.");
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
      if (categoryFilter !== "ALL" && String(p.categoryId) !== String(categoryFilter)) return false;
      if (!q) return true;
      return (
        (p.name || "").toLowerCase().includes(q) ||
        (p.categoryName || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AdminLayout
      title="Products"
      subtitle="Manage coffee drinks, pricing, categories, and availability."
    >
      {error && <div className="alert alert-danger small rounded-3">{error}</div>}

      <div className="cn-table-card">
        <div className="cn-table-toolbar">
          <div className="cn-toolbar-controls">
            <select
              className="form-select cn-select w-auto"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="fw-semibold ms-1" style={{ fontSize: "0.95rem" }}>
              ({filtered.length})
            </div>
          </div>

          <div className="cn-toolbar-controls">
            <input
              type="search"
              className="form-control cn-input"
              style={{ width: 220 }}
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="cn-btn-primary" onClick={openCreate}>
              <i className="bi bi-plus-lg" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        <div className="cn-table-scroll">
          <table className="cn-data-table">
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
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j}>
                        <div className="cn-skeleton" style={{ width: "75%" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <i className="bi bi-cup-hot fs-2 d-block mb-2 opacity-50" />
                    No matching products found.
                  </td>
                </tr>
              ) : (
                paged.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">#{p.id}</td>
                    <td>
                      <div className="fw-semibold">{p.name}</div>
                      {p.description && <div className="small text-muted">{p.description}</div>}
                    </td>
                    <td>{p.categoryName || "-"}</td>
                    <td className="fw-semibold">${Number(p.price).toFixed(2)}</td>
                    <td>
                      <span className={`cn-status-badge ${p.available ? "cn-status-active" : "cn-status-inactive"}`}>
                        {p.available ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex align-items-center gap-1">
                        <button
                          type="button"
                          className="cn-action-btn"
                          title="Edit"
                          aria-label={`Edit ${p.name}`}
                          onClick={() => openEdit(p)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn"
                          title={p.available ? "Hide product" : "Show product"}
                          aria-label={p.available ? `Hide ${p.name}` : `Show ${p.name}`}
                          onClick={() => toggleAvail(p)}
                        >
                          <i className={`bi ${p.available ? "bi-eye-slash" : "bi-eye"}`} />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn cn-action-btn--danger"
                          title="Delete"
                          aria-label={`Delete ${p.name}`}
                          onClick={() => removeProd(p)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={page}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {modalOpen && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(33,26,23,0.55)" }}
          onClick={() => setModalOpen(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <form className="modal-content cn-modal-content" onSubmit={handleSave}>
              <div className="modal-header">
                <h2 className="modal-title h5 mb-0">
                  {form.id ? `Edit Product #${form.id}` : "Add Product"}
                </h2>
                <button type="button" className="btn-close" onClick={() => setModalOpen(false)} />
              </div>
              <div className="modal-body d-grid gap-3">
                <div>
                  <label className="form-label fw-semibold">Product Name</label>
                  <input
                    className="form-control cn-input"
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
                      className="form-control cn-input"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Category</label>
                    <select
                      className="form-select cn-select"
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
                  <label className="form-label fw-semibold">Image URL (optional)</label>
                  <input
                    className="form-control cn-input"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    maxLength={255}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    rows={2}
                    className="form-control cn-input"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                <button type="button" className="cn-btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="cn-btn-primary" disabled={saving}>
                  <i className="bi bi-check-lg" />
                  <span>{saving ? "Saving..." : "Save Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}