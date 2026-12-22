import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import BrandLogo from "../components/BrandLogo";

const STATUS_STYLE = {
  PENDING: { backgroundColor: "#FFF3CD", color: "#856404" },
  CONFIRMED: { backgroundColor: "#E3EEFF", color: "#1D4ED8" },
  PREPARING: { backgroundColor: "#FDEBD0", color: "#9C4221" },
  READY: { backgroundColor: "#E6F4EA", color: "#1E6B3B" },
  COMPLETED: { backgroundColor: "#D4EDDA", color: "#155724" },
  CANCELLED: { backgroundColor: "#F8D7DA", color: "#842029" },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    return api("/orders/my-orders")
      .then((data) => setOrders(data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const cancelOrder = async (id) => {
    setMsg("");
    setError("");
    setCancellingId(id);
    try {
      await api(`/orders/${id}/cancel`, { method: "PUT" });
      setMsg(`Order #${id} cancelled.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 820 }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
          <Link to="/cart" className="btn btn-outline-dark btn-sm">Cart</Link>
          <Link to="/profile" className="btn btn-outline-dark btn-sm">Profile</Link>
        </div>
      </div>

      <h1 className="h3 mb-3">My Orders</h1>
      {msg && <div className="alert alert-warning small">{msg}</div>}
      {error && <div className="alert alert-danger small">{error}</div>}

      {loading ? (
        <div className="card p-4 text-center text-muted">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="card p-5 text-center">
          <h2 className="h5">No orders yet</h2>
          <p className="small text-muted mb-3">Your placed orders will appear here.</p>
          <div>
            <Link to="/menu" className="btn btn-dark btn-sm px-4">Browse Menu</Link>
          </div>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {orders.map((o) => (
            <div key={o.id} className="card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom">
                <div>
                  <div className="fw-bold">Order #{o.id}</div>
                  <div className="small text-muted">
                    {o.createdAt ? String(o.createdAt).replace("T", " ").slice(0, 16) : ""}
                    {o.paymentMethod ? ` | Payment: ${o.paymentMethod}` : ""}
                  </div>
                </div>
                <span
                  className="badge rounded-pill px-3 py-2"
                  style={STATUS_STYLE[o.status] || { backgroundColor: "#EEE", color: "#333" }}
                >
                  {o.status}
                </span>
              </div>

              <div className="py-3">
                {(o.items || []).map((i) => (
                  <div key={i.id} className="d-flex justify-content-between small py-1">
                    <span>
                      {i.quantity} x {i.productName} (${Number(i.unitPrice).toFixed(2)})
                    </span>
                    <span className="fw-semibold">${Number(i.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top">
                <div>
                  <span className="small text-muted me-2">Total</span>
                  <span className="fw-bold fs-5" style={{ color: "var(--cn-coffee)" }}>
                    ${Number(o.totalAmount).toFixed(2)}
                  </span>
                </div>
                {o.status === "PENDING" && (
                  <button
                    className="btn btn-outline-danger btn-sm rounded-pill px-3"
                    disabled={cancellingId === o.id}
                    onClick={() => cancelOrder(o.id)}
                  >
                    {cancellingId === o.id ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}