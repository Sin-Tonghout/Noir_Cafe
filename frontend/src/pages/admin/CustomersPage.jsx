import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (u) =>
        String(u.id).includes(q) ||
        (u.fullName || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <AdminLayout
      title="Customers"
      subtitle="Registered Café Noir customer accounts."
      actions={
        <button
          type="button"
          className="btn btn-outline-dark rounded-pill px-4"
          onClick={load}
        >
          Refresh
        </button>
      }
    >
      {error && <div className="alert alert-danger small">{error}</div>}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <span className="text-muted">
          Showing <strong>{filtered.length}</strong> of {customers.length} customers
        </span>
        <input
          type="search"
          className="form-control rounded-pill px-3"
          style={{ maxWidth: 280, borderColor: "var(--cn-border, #E6D8C8)" }}
          placeholder="Search name, email, or phone..."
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
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    Loading customers...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">#{u.id}</td>
                    <td className="fw-semibold">{u.fullName || "-"}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || "-"}</td>
                    <td>
                      <span className="badge rounded-pill bg-light text-dark border px-3 py-2">
                        {u.role}
                      </span>
                    </td>
                    <td className="text-muted">
                      {u.createdAt ? String(u.createdAt).slice(0, 10) : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}