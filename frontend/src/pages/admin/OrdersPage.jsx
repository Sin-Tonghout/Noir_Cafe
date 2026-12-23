import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import TablePagination from "../../components/admin/TablePagination";
import OrderTimer from "../../components/shared/OrderTimer";
import { useToast } from "../../context/ToastContext";

const NEXT_STATUSES = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

const FILTER_TABS = ["ALL", "PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"];
const PAGE_SIZE = 10;

export default function OrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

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

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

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
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(updated);
      }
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

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AdminLayout
      title="Orders"
      subtitle="Manage incoming customer orders and update preparation status."
    >
      {error && <div className="alert alert-danger small rounded-3">{error}</div>}

      <div className="cn-table-card">
        <div className="cn-table-toolbar">
          <div
            className="d-flex flex-wrap align-items-center gap-1 p-1 rounded-pill"
            style={{ backgroundColor: "var(--cn-cream)", border: "1px solid var(--cn-border)" }}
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
                  className="btn btn-sm rounded-pill border-0 d-inline-flex align-items-center gap-1 text-nowrap px-3 py-1"
                  style={{
                    backgroundColor: active ? "var(--cn-coffee)" : "transparent",
                    color: active ? "#FFFDF8" : "var(--cn-espresso)",
                    fontWeight: active ? 600 : 500,
                    fontSize: "0.8rem",
                  }}
                >
                  <span>{label}</span>
                  <span
                    className="rounded-pill px-2"
                    style={{
                      fontSize: "0.7rem",
                      backgroundColor: active ? "rgba(255,255,255,0.22)" : "rgba(111,78,55,0.12)",
                      color: active ? "#FFFDF8" : "var(--cn-coffee)",
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="cn-toolbar-controls">
            <input
              type="search"
              className="form-control cn-input"
              style={{ width: 220 }}
              placeholder="Search #ID, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="cn-btn-outline" onClick={loadOrders}>
              <i className="bi bi-arrow-clockwise" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="cn-table-scroll">
          <table className="cn-data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Wait Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j}>
                        <div className="cn-skeleton mx-auto" style={{ width: "70%" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2 opacity-50" />
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                paged.map((o) => {
                  const options = NEXT_STATUSES[o.status] || [];
                  const slug = String(o.status || "").toLowerCase();
                  return (
                    <tr key={o.id}>
                      <td className="fw-semibold">#{o.id}</td>
                      <td>
                        <div className="fw-semibold">{o.customerName || "-"}</div>
                        <div className="small text-muted">{o.customerEmail}</div>
                      </td>
                      <td className="small">
                        {(o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join(", ") || "-"}
                      </td>
                      <td className="fw-semibold">${Number(o.totalAmount).toFixed(2)}</td>
                      <td className="small">{o.paymentMethod || "CASH"}</td>
                      <td>
                        <span className={`cn-status-badge cn-status-${slug}`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <OrderTimer createdAt={o.createdAt} status={o.status} />
                      </td>
                      <td className="text-nowrap">
                        <div className="d-inline-flex align-items-center justify-content-center gap-1">
                          <button
                            type="button"
                            className="cn-action-btn"
                            title="View Order Details"
                            aria-label={`View order ${o.id}`}
                            onClick={() => setSelectedOrder(o)}
                          >
                            <i className="bi bi-eye" />
                          </button>
                          {options.map((next) => (
                            <button
                              key={next}
                              type="button"
                              disabled={updatingId === o.id}
                              className={`cn-action-btn ${next === "CANCELLED" ? "cn-action-btn--danger" : ""}`}
                              title={`Mark as ${next}`}
                              aria-label={`Mark order ${o.id} as ${next}`}
                              onClick={() => updateStatus(o.id, next)}
                            >
                              <i className={`bi ${next === "CANCELLED" ? "bi-x-lg" : "bi-check-lg"}`} />
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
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

      {selectedOrder && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(33,26,23,0.55)" }}
          onClick={() => setSelectedOrder(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content cn-modal-content">
              <div className="modal-header">
                <h2 className="modal-title h5 mb-0">Order #{selectedOrder.id} Details</h2>
                <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)} />
              </div>
              <div className="modal-body d-grid gap-3">
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Customer</span>
                  <span className="fw-semibold">{selectedOrder.customerName} ({selectedOrder.customerEmail})</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Status</span>
                  <span className={`cn-status-badge cn-status-${String(selectedOrder.status).toLowerCase()}`}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Payment Method</span>
                  <span className="fw-semibold">{selectedOrder.paymentMethod || "CASH"}</span>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2">
                  <span className="text-muted">Created At</span>
                  <span className="fw-semibold">
                    {selectedOrder.createdAt ? String(selectedOrder.createdAt).replace("T", " ").slice(0, 19) : "-"}
                  </span>
                </div>
                <div>
                  <div className="fw-semibold mb-2">Items</div>
                  <div className="d-grid gap-1">
                    {(selectedOrder.items || []).map((i) => (
                      <div key={i.id} className="d-flex justify-content-between small py-1 border-bottom">
                        <span>{i.quantity}x {i.productName} (${Number(i.unitPrice).toFixed(2)})</span>
                        <span className="fw-semibold">${Number(i.subtotal).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="d-flex justify-content-between pt-2">
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold fs-5" style={{ color: "var(--cn-coffee)" }}>
                    ${Number(selectedOrder.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                {(NEXT_STATUSES[selectedOrder.status] || []).map((next) => (
                  <button
                    key={next}
                    type="button"
                    disabled={updatingId === selectedOrder.id}
                    className={next === "CANCELLED" ? "btn btn-outline-danger rounded-pill px-3" : "cn-btn-primary"}
                    onClick={() => updateStatus(selectedOrder.id, next)}
                  >
                    Mark as {next}
                  </button>
                ))}
                <button type="button" className="cn-btn-outline" onClick={() => setSelectedOrder(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}