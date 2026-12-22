import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import BrandLogo from "../../components/BrandLogo";

const NEXT_STATUS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = () => api("/orders").then((d) => setOrders(d || [])).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    setError("");
    try { await api(`/orders/${id}/status`, { method: "PUT", body: { status } }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/dashboard" className="btn btn-outline-dark btn-sm">Dashboard</Link>
          <Link to="/admin/products" className="btn btn-outline-dark btn-sm">Products</Link>
          <Link to="/admin/categories" className="btn btn-outline-dark btn-sm">Categories</Link>
          <Link to="/admin/customers" className="btn btn-outline-dark btn-sm">Customers</Link>
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
        </div>
      </div>
      <h1 className="h4 mb-3">Orders Management</h1>
      {error && <div className="alert alert-danger small">{error}</div>}
      <div className="card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
          <tbody>
            {orders.map((o) => {
              const opts = NEXT_STATUS[o.status] || [];
              return (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customerName}<div className="small text-muted">{o.customerEmail}</div></td>
                  <td className="small">{(o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join(", ")}</td>
                  <td className="fw-semibold">${Number(o.totalAmount).toFixed(2)}</td>
                  <td>{o.status}</td>
                  <td>
                    {opts.length === 0 ? <span className="small text-muted">Final</span> : (
                      <select className="form-select form-select-sm" style={{ width: "auto" }} value="" onChange={(e) => e.target.value && updateStatus(o.id, e.target.value)}>
                        <option value="">Move to...</option>
                        {opts.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}