import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  active: true,
};

export default function CategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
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

  return (
    <AdminLayout
      title="Categories"
      subtitle="Organize drinks into clean storefront categories."
      actions={
        <button
          type="button"
          className="btn btn-dark rounded-pill px-4"
          onClick={openCreate}
        >
          + Add Category
        </button>
      }
    >
      {error && <div className="alert alert-danger small">{error}</div>}

      <div className="d-flex justify-content-end mb-4">
        <input
          type="search"
          className="form-control rounded-pill px-3"
          style={{ maxWidth: 280, borderColor: "var(--cn-border, #E6D8C8)" }}
          placeholder="Search categories..."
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
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    Loading categories...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    No matching categories found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-semibold">#{c.id}</td>
                    <td className="fw-semibold">{c.name}</td>
                    <td className="text-muted">{c.description || "-"}</td>
                    <td>
                      <span
                        className="badge rounded-pill px-3 py-2"
                        style={
                          c.active
                            ? { backgroundColor: "#D4EDDA", color: "#155724" }
                            : { backgroundColor: "#F8D7DA", color: "#842029" }
                        }
                      >
                        {c.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark rounded-pill px-3 me-2"
                        onClick={() => openEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill px-3 me-2"
                        onClick={() => toggleActive(c)}
                      >
                        {c.active ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                        onClick={() => removeCat(c)}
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

      {/* Add / Edit Modal */}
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
                  {form.id ? `Edit Category #${form.id}` : "Add Category"}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setModalOpen(false)}
                />
              </div>
              <div className="modal-body d-grid gap-3">
                <div>
                  <label className="form-label fw-semibold">Category Name</label>
                  <input
                    className="form-control"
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
                    className="form-control"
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
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}