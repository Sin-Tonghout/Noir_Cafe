import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import StatusBadge from "../components/shared/StatusBadge";
import ConfirmModal from "../components/shared/ConfirmModal";
import EmptyState from "../components/shared/EmptyState";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { CoffeeIcon } from "../components/shared/Icons";
import { api } from "../api/client";
import { useToast } from "../context/ToastContext";

const TRACKER_STEPS = ["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED"];

const TABS = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function OrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/orders/my-orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const counts = useMemo(() => {
    const active = orders.filter(
      (o) => o.status !== "COMPLETED" && o.status !== "CANCELLED"
    ).length;
    const completed = orders.filter((o) => o.status === "COMPLETED").length;
    const cancelled = orders.filter((o) => o.status === "CANCELLED").length;
    return { ALL: orders.length, ACTIVE: active, COMPLETED: completed, CANCELLED: cancelled };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "ACTIVE") {
      return orders.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED");
    }
    if (activeTab === "COMPLETED") {
      return orders.filter((o) => o.status === "COMPLETED");
    }
    if (activeTab === "CANCELLED") {
      return orders.filter((o) => o.status === "CANCELLED");
    }
    return orders;
  }, [orders, activeTab]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    const orderId = pendingCancel.id;
    setCancelling(true);
    setError("");
    try {
      await api(`/orders/${orderId}/cancel`, { method: "PUT" });
      toast.warning(`Order #${orderId} has been cancelled.`, "Order Cancelled");
      setPendingCancel(null);
      await loadOrders();
    } catch (err) {
      const message = err.message || "Could not cancel order.";
      setError(message);
      toast.error(message, "Cancel Failed");
    } finally {
      setCancelling(false);
    }
  };

  const renderTracker = (status) => {
    if (status === "CANCELLED") return null;
    const currentIdx = TRACKER_STEPS.indexOf(status);

    return (
      <div className="cn-tracker my-3" aria-label={`Order progress: ${status}`}>
        {TRACKER_STEPS.map((step, idx) => {
          const isDone = currentIdx > idx;
          const isActive = currentIdx === idx;
          const cls = isDone
            ? "cn-tracker-step cn-tracker-step--done"
            : isActive
            ? "cn-tracker-step cn-tracker-step--active"
            : "cn-tracker-step";
          return (
            <div key={step} className={cls}>
              <span className="cn-tracker-dot" />
              <span className="cn-tracker-label">{step}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container d-flex flex-wrap justify-content-between align-items-end gap-3">
          <div>
            <span className="cn-eyebrow">Order History</span>
            <h1 className="cn-page-title">My Orders</h1>
            <p className="cn-muted mb-0">
              Track preparation progress live and cancel pending orders before pickup.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="cn-btn cn-btn-outline cn-btn-sm"
              onClick={loadOrders}
              disabled={loading}
            >
              Refresh
            </button>
            <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-sm">
              Order Again
            </Link>
          </div>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container" style={{ maxWidth: 900 }}>
          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {!loading && orders.length > 0 && (
            <div className="cn-filter-tabs mb-4" role="tablist" aria-label="Filter orders">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`cn-filter-tab ${
                    activeTab === tab.key ? "cn-filter-tab--active" : ""
                  }`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                  <span className="cn-filter-tab-count">{counts[tab.key]}</span>
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <LoadingSpinner label="Loading your orders..." />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={<CoffeeIcon size={24} />}
              title={orders.length === 0 ? "No orders yet" : "No orders in this filter"}
              description={
                orders.length === 0
                  ? "Your placed orders will appear here with real-time pickup status."
                  : "Switch tabs above to view your other orders."
              }
              action={
                orders.length === 0 ? (
                  <Link to="/menu" className="cn-btn cn-btn-primary">
                    Browse Menu
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="cn-btn cn-btn-outline cn-btn-sm"
                    onClick={() => setActiveTab("ALL")}
                  >
                    Show All Orders
                  </button>
                )
              }
            />
          ) : (
            <div className="d-grid gap-4">
              {filteredOrders.map((order) => (
                <article key={order.id} className="cn-card cn-card-flat p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom">
                    <div>
                      <h2 className="h5 mb-1">Order #{order.id}</h2>
                      <div className="small cn-muted">
                        {order.createdAt
                          ? String(order.createdAt).replace("T", " ").slice(0, 16)
                          : ""}
                        {order.paymentMethod ? ` | Payment: ${order.paymentMethod}` : ""}
                      </div>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  {renderTracker(order.status)}

                  <div className="py-3 border-top border-bottom">
                    {(order.items || []).map((item) => (
                      <div
                        key={item.id || `${item.productId}-${item.productName}`}
                        className="d-flex justify-content-between small py-1"
                      >
                        <span>
                          {item.quantity} x {item.productName} (${Number(item.unitPrice).toFixed(2)})
                        </span>
                        <span className="fw-semibold cn-tabular">
                          ${Number(item.subtotal).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3">
                    <div>
                      <span className="small cn-muted me-2">Total</span>
                      <span className="cn-product-price fs-5 cn-tabular">
                        ${Number(order.totalAmount).toFixed(2)}
                      </span>
                    </div>

                    {order.status === "PENDING" && (
                      <button
                        type="button"
                        className="cn-btn cn-btn-danger-outline cn-btn-sm"
                        onClick={() => setPendingCancel(order)}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(pendingCancel)}
        title={pendingCancel ? `Cancel Order #${pendingCancel.id}?` : "Cancel Order"}
        message="This order is still pending and can be cancelled before preparation starts."
        confirmLabel="Yes, Cancel Order"
        cancelLabel="Keep Order"
        variant="danger"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => {
          if (!cancelling) setPendingCancel(null);
        }}
      />
    </CustomerLayout>
  );
}