import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import TablePagination from "../../components/admin/TablePagination";
import { useToast } from "../../context/ToastContext";

const PAGE_SIZE = 10;

export default function CustomersPage() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [viewCustomer, setViewCustomer] = useState(null);
  const [editCustomer, setEditCustomer] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "" });

  const load = () => {
    setLoading(true);
    setError("");
    api("/users/customers")
      .then((d) => setCustomers(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message || "Failed to load customers."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const openEdit = (c) => {
    setEditCustomer(c);
    setForm({ fullName: c.fullName || "", phone: c.phone || "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editCustomer) return;
    setSaving(true);
    setError("");
    try {
      const updated = await api(`/users/${editCustomer.id}`, {
        method: "PUT",
        body: { fullName: form.fullName.trim(), phone: form.phone.trim() || null },
      });
      setCustomers((prev) => prev.map((c) => (c.id === editCustomer.id ? updated : c)));
      toast.success(`Updated customer "${updated.fullName}".`);
      setEditCustomer(null);
    } catch (err) {
      setError(err.message || "Failed to update customer.");
      toast.error(err.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete customer "${c.fullName || c.email}"?`)) return;
    setError("");
    try {
      await api(`/users/${c.id}`, { method: "DELETE" });
      setCustomers((prev) => prev.filter((item) => item.id !== c.id));
      toast.success(`Deleted customer "${c.fullName || c.email}".`);
    } catch (err) {
      setError(err.message || "Failed to delete customer.");
      toast.error(err.message || "Delete failed.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        String(c.id).includes(q) ||
        (c.fullName || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AdminLayout
      title="Customers"
      subtitle="View and manage registered customer accounts."
    >
      {error && <div className="alert alert-danger small rounded-3">{error}</div>}

      <div className="cn-table-card">
        <div className="cn-table-toolbar">
          <div className="fw-semibold" style={{ fontSize: "1.05rem" }}>
            All Customers ({filtered.length})
          </div>
          <div className="cn-toolbar-controls">
            <input
              type="search"
              className="form-control cn-input"
              style={{ width: 240 }}
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="cn-btn-outline" onClick={load}>
              <i className="bi bi-arrow-clockwise" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="cn-table-scroll">
          <table className="cn-data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j}>
                        <div className="cn-skeleton mx-auto" style={{ width: "70%" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    <i className="bi bi-people fs-2 d-block mb-2 opacity-50" />
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                paged.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-semibold">#{c.id}</td>
                    <td className="fw-semibold">{c.fullName || "-"}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || "-"}</td>
                    <td>
                      <span className="cn-status-badge cn-status-confirmed">
                        {c.role || "CUSTOMER"}
                      </span>
                    </td>
                    <td className="text-muted">
                      {c.createdAt ? String(c.createdAt).slice(0, 10) : "-"}
                    </td>
                    <td className="text-nowrap">
                      <div className="d-inline-flex align-items-center justify-content-center gap-1">
                        <button
                          type="button"
                          className="cn-action-btn"
                          title="View Details"
                          aria-label={`View ${c.fullName}`}
                          onClick={() => setViewCustomer(c)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn"
                          title="Edit Customer"
                          aria-label={`Edit ${c.fullName}`}
                          onClick={() => openEdit(c)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="cn-action-btn cn-action-btn--danger"
                          title="Delete Customer"
                          aria-label={`Delete ${c.fullName}`}
                          onClick={() => handleDelete(c)}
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

      {viewCustomer && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(33,26,23,0.55)" }}
          onClick={() => setViewCustomer(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content cn-modal-content">
              <div className="modal-header">
                <h2 className="modal-title h5 mb-0">Customer #{viewCustomer.id}</h2>
                <button type="button" className="btn-close" onClick={() => setViewCustomer(null)} />
              </div>
              <div className="modal-body d-grid gap-2">
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Full Name</span>
                  <span className="fw-semibold">{viewCustomer.fullName || "-"}</span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Email</span>
                  <span className="fw-semibold">{viewCustomer.email}</span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Phone</span>
                  <span className="fw-semibold">{viewCustomer.phone || "-"}</span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Role</span>
                  <span className="cn-status-badge cn-status-confirmed">{viewCustomer.role || "CUSTOMER"}</span>
                </div>
                <div className="d-flex justify-content-between py-2">
                  <span className="text-muted">Joined Date</span>
                  <span className="fw-semibold">
                    {viewCustomer.createdAt ? String(viewCustomer.createdAt).replace("T", " ").slice(0, 19) : "-"}
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="cn-btn-outline" onClick={() => setViewCustomer(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editCustomer && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(33,26,23,0.55)" }}
          onClick={() => setEditCustomer(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <form className="modal-content cn-modal-content" onSubmit={handleSave}>
              <div className="modal-header">
                <h2 className="modal-title h5 mb-0">Edit Customer #{editCustomer.id}</h2>
                <button type="button" className="btn-close" onClick={() => setEditCustomer(null)} />
              </div>
              <div className="modal-body d-grid gap-3">
                <div>
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    className="form-control cn-input"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                    maxLength={100}
                  />
                </div>
                <div>
                  <label className="form-label fw-semibold">Phone</label>
                  <input
                    className="form-control cn-input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    maxLength={20}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="form-label fw-semibold">Email (read-only)</label>
                  <input className="form-control cn-input" value={editCustomer.email} readOnly disabled />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="cn-btn-outline" onClick={() => setEditCustomer(null)}>
                  Cancel
                </button>
                <button type="submit" className="cn-btn-primary" disabled={saving}>
                  <i className="bi bi-check-lg" />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}