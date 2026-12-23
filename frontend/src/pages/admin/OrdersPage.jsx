import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import { useToast } from "../../context/ToastContext";

const STATUS_STYLE = {
  PENDING: { backgroundColor: "#FFF3CD", color: "#856404" },
  CONFIRMED: { backgroundColor: "#E3EEFF", color: "#1D4ED8" },
  PREPARING: { backgroundColor: "#FDEBD0", color: "#9C4221" },
  READY: { backgroundColor: "#E6F4EA", color: "#1E6B3B" },
  COMPLETED: { backgroundColor: "#D4EDDA", color: "#155724" },
  CANCELLED: { backgroundColor: "#F8D7DA", color: "#842029" },
};

const NEXT_STATUSES = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

const FILTER_TABS = ["ALL", "PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"];

export default function OrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const loadOrders = () => {
    setLoading(true);
    setError("");
    api("/orders")
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    setUpdatingId(orderId);
    setError("");
    try {
      const updated = await api(`/orders/${orderId}/status`, {
        method: "PUT",
        body: { status: nextStatus },
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success(`Order #${orderId} updated to ${nextStatus}.`);
    } catch (e) {
      setError(e.message || "Failed to update order status.");
      toast.error(e.message || "Status update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const map = { ALL: orders.length };
    orders.forEach((o) => {
      map[o.status] = (map[o.status] || 0) + 1;
    });
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "ALL" && o.status !== filter) return false;
      if (!q) return true;
      return (
        String(o.id).includes(q) ||
        (o.customerName || "").toLowerCase().includes(q) ||
        (o.customerEmail || "").toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  return (
    <AdminLayout
      title="Orders"
      subtitle="Manage incoming customer orders and update preparation status."
      actions={
        <button type="button" className="btn btn-outline-dark btn-sm rounded-pill px-3" onClick={loadOrders}>
          Refresh
        </button>
      }
    >
      {error && <div className="alert alert-danger small">{error}</div>}

      {/* Clean Filter & Search Toolbar */}
      <div className="d-flex flex-column flex-xl-row justify-content-between align-items-stretch align-items-xl-center gap-3 mb-4">
        <div
          className="d-flex align-items-center gap-1 p-1 rounded-pill overflow-auto"
          style={{
            backgroundColor: "#F5EBDD",
            border: "1px solid var(--cn-border, #E6D8C8)",
            scrollbarWidth: "none",
          }}
        >
          {FILTER_TABS.map((status) => {
            const active = filter === status;
            const count = counts[status] || 0;
            const label = status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase();
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className="btn btn-sm rounded-pill border-0 d-inline-flex align-items-center gap-2 text-nowrap px-3 py-1"
                style={{
                  backgroundColor: active ? "#6F4E37" : "transparent",
                  color: active ? "#FFFDF8" : "#4A372B",
                  fontWeight: active ? 600 : 500,
                  fontSize: "0.82rem",
                  transition: "all 0.15s ease",
                }}
              >
                <span>{label}</span>
                <span
                  className="rounded-pill px-2"
                  style={{
                    fontSize: "0.72rem",
                    lineHeight: "1.4",
                    backgroundColor: active ? "rgba(255,255,255,0.22)" : "rgba(111,78,55,0.12)",
                    color: active ? "#FFFDF8" : "#6F4E37",
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <input
          type="search"
          className="form-control form-control-sm rounded-pill px-3"
          style={{
            maxWidth: 280,
            backgroundColor: "#FFFFFF",
            borderColor: "var(--cn-border, #E6D8C8)",
            height: 38,
          }}
          placeholder="Search #ID, name, or email..."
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
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const options = NEXT_STATUSES[o.status] || [];
                  return (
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
                      <td className="small">{o.paymentMethod || "CASH"}</td>
                      <td>
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={STATUS_STYLE[o.status] || { backgroundColor: "#EEE", color: "#333" }}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td>
                        {options.length === 0 ? (
                          <span className="small text-muted">Final</span>
                        ) : (
                          <div className="d-flex flex-wrap gap-1">
                            {options.map((next) => (
                              <button
                                key={next}
                                type="button"
                                disabled={updatingId === o.id}
                                className={`btn btn-sm rounded-pill px-3 ${
                                  next === "CANCELLED" ? "btn-outline-danger" : "btn-outline-dark"
                                }`}
                                onClick={() => updateStatus(o.id, next)}
                              >
                                {updatingId === o.id ? "..." : next.charAt(0) + next.slice(1).toLowerCase()}
                              </button>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}