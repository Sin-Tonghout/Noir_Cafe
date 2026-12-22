import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import BrandLogo from "../../components/BrandLogo";

const STATUS_STYLE = {
  PENDING: { backgroundColor: "#FFF3CD", color: "#856404" },
  CONFIRMED: { backgroundColor: "#E3EEFF", color: "#1D4ED8" },
  PREPARING: { backgroundColor: "#FDEBD0", color: "#9C4221" },
  READY: { backgroundColor: "#E6F4EA", color: "#1E6B3B" },
  COMPLETED: { backgroundColor: "#D4EDDA", color: "#155724" },
  CANCELLED: { backgroundColor: "#F8D7DA", color: "#842029" },
};

export default function DashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/dashboard/summary"), api("/dashboard/recent-orders")])
      .then(([s, r]) => {
        setSummary(s);
        setRecent(r || []);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/products" className="btn btn-outline-dark btn-sm">Products</Link>
          <Link to="/admin/categories" className="btn btn-outline-dark btn-sm">Categories</Link>
          <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">Orders</Link>
          <Link to="/admin/customers" className="btn btn-outline-dark btn-sm">Customers</Link>
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
          <button
            className="btn btn-outline-danger btn-sm rounded-pill"
            onClick={() => { logout(); navigate("/login"); }}
          >
            Logout
          </button>
        </div>
      </div>

      <h1 className="h4 mb-3">Admin Dashboard</h1>
      {error && <div className="alert alert-danger small">{error}</div>}

      {summary && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card p-3 h-100">
              <small style={{ color: "var(--cn-muted)" }}>Total Sales</small>
              <div className="fs-4 fw-bold" style={{ color: "var(--cn-coffee)" }}>
                ${Number(summary.totalSales || 0).toFixed(2)}
              </div>
              <small className="text-muted">Excludes cancelled</small>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card p-3 h-100">
              <small style={{ color: "var(--cn-muted)" }}>Total Orders</small>
              <div className="fs-4 fw-bold">{summary.totalOrders ?? 0}</div>
              <small className="text-muted">
                {summary.pendingOrders ?? 0} pending · {summary.completedOrders ?? 0} completed
              </small>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card p-3 h-100">
              <small style={{ color: "var(--cn-muted)" }}>Customers</small>
              <div className="fs-4 fw-bold">{summary.totalCustomers ?? 0}</div>
              <small className="text-muted">Registered accounts</small>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card p-3 h-100">
              <small style={{ color: "var(--cn-muted)" }}>Products</small>
              <div className="fs-4 fw-bold">{summary.totalProducts ?? 0}</div>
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
          <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">Manage Orders</Link>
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
                  <td colSpan="5" className="text-center text-muted py-3">No recent orders.</td>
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
    </div>
  );
}