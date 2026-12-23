import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import TablePagination from "../../components/admin/TablePagination";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  active: true,
};

const PAGE_SIZE = 10;

export default function CategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = () => {
    setLoading(true);
    setError("");
    api("/categories/all")
      .then((d) => setCategories(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message || "Failed to load categories."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setForm({
      id: c.id,
      name: c.name || "",
      description: c.description || "",
      active: Boolean(c.active),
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
      active: Boolean(form.active),
    };
    try {
      if (form.id) {
        await api(`/categories/${form.id}`, { method: "PUT", body: payload });
        toast.success(`Updated "${payload.name}".`);
      } else {
        await api("/categories", { method: "POST", body: payload });
        toast.success(`Created "${payload.name}".`);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message || "Failed to save category.");
      toast.error(err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c) => {
    setError("");
    try {
      await api(`/categories/${c.id}`, {
        method: "PUT",
        body: { name: c.name, description: c.description, active: !c.active },
      });
      toast.success(`${c.name} is now ${!c.active ? "active" : "inactive"}.`);
      load();
    } catch (err) {
      setError(err.message || "Failed to update category.");
      toast.error(err.message || "Update failed.");
    }
  };

  const removeCat = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    setError("");
    try {
      await api(`/categories/${c.id}`, { method: "DELETE" });
      toast.success(`Deleted "${c.name}".`);
      load();
    } catch (err) {
      setError(err.message || "Failed to delete category.");
      toast.error(err.message || "Delete failed.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
    );
  }, [categories, search]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AdminLayout
      title="Categories"
      subtitle="Organize drinks into clean storefront categories."
    >
      {error && <div className="alert alert-danger small rounded-3">{error}</div>}

      <div className="cn-table-card">
        <div className="cn-table-toolbar">
          <div className="fw-semibold" style={{ fontSize: "1.05rem" }}>
            All Categories ({filtered.length})
          </div>
          <div className="cn-toolbar-controls">
            <input
              type="search"
              className="form-control cn-input"
              style={{ width: 220 }}
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="cn-btn-primary" onClick={openCreate}>
              <i className="bi bi-plus-lg" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        <div className="cn-table-scroll">
          <table className="cn-data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j}><div className="cn-skeleton" style={{ width: "75%" }} /></td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2 opacity-50" />
                    No matching categories found.
                  </td>
                </tr>
              ) : (
                paged.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-semibold">#{c.id}</td>
                    <td className="fw-semibold">{c.name}</td>
                    <td className="text-muted">{c.description || "-"}</td>
                    <td>
                      <span className={`cn-status-badge ${c.active ? "cn-status-active" : "cn-status-inactive"}`}>
                        {c.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex align-items-center gap-1">
                        <button
                          type="button"
                          className="cn-action-btn"
                          title="Edit"
                          aria-label={`Edit ${c.name}`}
                          onClick={() => openEdit(c)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn"
                          title={c.active ? "Disable category" : "Enable category"}
                          aria-label={c.active ? `Disable ${c.name}` : `Enable ${c.name}`}
                          onClick={() => toggleActive(c)}
                        >
                          <i className={`bi ${c.active ? "bi-eye-slash" : "bi-eye"}`} />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn cn-action-btn--danger"
                          title="Delete"
                          aria-label={`Delete ${c.name}`}
                          onClick={() => removeCat(c)}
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
                  {form.id ? `Edit Category #${form.id}` : "Add Category"}
                </h2>
                <button type="button" className="btn-close" onClick={() => setModalOpen(false)} />
              </div>
              <div className="modal-body d-grid gap-3">
                <div>
                  <label className="form-label fw-semibold">Category Name</label>
                  <input
                    className="form-control cn-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    maxLength={100}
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
                    id="cat-active-switch"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="cat-active-switch">
                    Active (visible to customers)
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="cn-btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="cn-btn-primary" disabled={saving}>
                  <i className="bi bi-check-lg" />
                  <span>{saving ? "Saving..." : "Save Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}