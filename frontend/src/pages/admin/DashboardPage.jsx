import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";

const STATUS_STYLE = {
  PENDING: { backgroundColor: "#FFF3CD", color: "#856404" },
  CONFIRMED: { backgroundColor: "#E3EEFF", color: "#1D4ED8" },
  PREPARING: { backgroundColor: "#FDEBD0", color: "#9C4221" },
  READY: { backgroundColor: "#E6F4EA", color: "#1E6B3B" },
  COMPLETED: { backgroundColor: "#D4EDDA", color: "#155724" },
  CANCELLED: { backgroundColor: "#F8D7DA", color: "#842029" },
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([api("/dashboard/summary"), api("/dashboard/recent-orders")])
      .then(([s, r]) => {
        setSummary(s);
        setRecent(r || []);
      })
      .catch((e) => setError(e.message || "Failed to load dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Overview of Café Noir sales, orders, customers, and menu."
      actions={
        <Link to="/admin/orders" className="btn btn-dark btn-sm">
          Manage Orders
        </Link>
      }
    >
      {error && <div className="alert alert-danger small">{error}</div>}

      {loading ? (
        <div className="text-center py-5 text-muted">Loading dashboard...</div>
      ) : (
        <>
          {summary && (
            <div className="row g-3 mb-4">
              <div className="col-6 col-xl-3">
                <div className="card p-3 h-100">
                  <small style={{ color: "var(--cn-muted)" }}>Total Sales</small>
                  <div className="fs-4 fw-bold mt-1" style={{ color: "var(--cn-coffee)" }}>
                    ${Number(summary.totalSales || 0).toFixed(2)}
                  </div>
                  <small className="text-muted">Excludes cancelled</small>
                </div>
              </div>
              <div className="col-6 col-xl-3">
                <div className="card p-3 h-100">
                  <small style={{ color: "var(--cn-muted)" }}>Total Orders</small>
                  <div className="fs-4 fw-bold mt-1">{summary.totalOrders ?? 0}</div>
                  <small className="text-muted">
                    {summary.pendingOrders ?? 0} pending · {summary.completedOrders ?? 0} completed
                  </small>
                </div>
              </div>
              <div className="col-6 col-xl-3">
                <div className="card p-3 h-100">
                  <small style={{ color: "var(--cn-muted)" }}>Customers</small>
                  <div className="fs-4 fw-bold mt-1">{summary.totalCustomers ?? 0}</div>
                  <small className="text-muted">Registered accounts</small>
                </div>
              </div>
              <div className="col-6 col-xl-3">
                <div className="card p-3 h-100">
                  <small style={{ color: "var(--cn-muted)" }}>Products</small>
                  <div className="fs-4 fw-bold mt-1">{summary.totalProducts ?? 0}</div>
                  <small className="text-muted">
                    {summary.availableProducts ?? 0} available · {summary.totalCategories ?? 0} categories
                  </small>
                </div>
              </div>
            </div>
          )}

          <div className="card p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 mb-0">Recent Orders</h2>
              <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">
                View All
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        No recent orders.
                      </td>
                    </tr>
                  ) : (
                    recent.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-semibold">#{o.id}</td>
                        <td>
                          {o.customerName || "-"}
                          <div className="small text-muted">{o.customerEmail}</div>
                        </td>
                        <td className="small">
                          {(o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join(", ") || "-"}
                        </td>
                        <td className="fw-semibold">${Number(o.totalAmount).toFixed(2)}</td>
                        <td>
                          <span
                            className="badge rounded-pill px-3 py-2"
                            style={STATUS_STYLE[o.status] || { backgroundColor: "#EEE", color: "#333" }}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}