import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import BrandLogo from "../../components/BrandLogo";

export default function DashboardPage() {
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <BrandLogo />
        <div className="d-flex gap-2">
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
        </div>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {summary && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3"><div className="card p-3"><small>Total Sales</small><div className="fs-4 fw-bold">${Number(summary.totalSales || 0).toFixed(2)}</div></div></div>
          <div className="col-6 col-md-3"><div className="card p-3"><small>Customers</small><div className="fs-4 fw-bold">{summary.totalCustomers ?? 0}</div></div></div>
          <div className="col-6 col-md-3"><div className="card p-3"><small>Products</small><div className="fs-4 fw-bold">{summary.totalProducts ?? 0}</div></div></div>
          <div className="col-6 col-md-3"><div className="card p-3"><small>Categories</small><div className="fs-4 fw-bold">{summary.totalCategories ?? 0}</div></div></div>
        </div>
      )}
      <h2 className="h5">Recent Orders</h2>
      <div className="table-responsive">
        <table className="table">
          <thead><tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.customerName || o.customerEmail}</td>
                <td>${Number(o.totalAmount).toFixed(2)}</td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}