import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import EmptyState from "../components/shared/EmptyState";
import { CoffeeIcon } from "../components/shared/Icons";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function getInitials(name = "CN") {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, count, subtotal } = useCart();
  const { token, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (!token) {
      toast.info("Please sign in to place your order.", "Sign In Required");
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const order = await api("/orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          paymentMethod: "CASH",
        },
      });
      clearCart();
      toast.success(
        order?.id
          ? `Order #${order.id} placed! Pay cash at pickup.`
          : "Order placed! Pay cash at pickup.",
        "Order Confirmed"
      );
      navigate("/orders");
    } catch (err) {
      const msg = err.message || "Could not place your order. Please try again.";
      setError(msg);
      toast.error(msg, "Order Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Counter Pickup</span>
          <h1 className="cn-page-title">Your Cart & Checkout</h1>
          <p className="cn-muted mb-0">
            Review your drinks below. Final totals are verified by the backend when placing your order.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container">
          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {items.length === 0 ? (
            <EmptyState
              icon={<CoffeeIcon size={24} />}
              title="Your cart is empty"
              description="Explore our handcrafted coffee menu and add your favorite drinks."
              action={
                <Link to="/menu" className="cn-btn cn-btn-primary">
                  Browse Menu
                </Link>
              }
            />
          ) : (
            <div className="row g-4">
              {/* Left Column — Cart Items */}
              <div className="col-lg-8">
                <div className="cn-card cn-card-flat p-4">
                  <div className="d-flex justify-content-between align-items-center pb-3 border-bottom">
                    <h2 className="h5 mb-0">
                      Selected Items ({count})
                    </h2>
                    <button
                      type="button"
                      className="cn-btn cn-btn-ghost cn-btn-sm"
                      onClick={() => {
                        clearCart();
                        setError("");
                      }}
                    >
                      Clear Cart
                    </button>
                  </div>

                  <div className="d-grid">
                    {items.map((item) => (
                      <div
                        key={item.productId}
                        className="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 border-bottom"
                      >
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: 60,
                              height: 60,
                              borderRadius: 14,
                              background:
                                "linear-gradient(135deg, #3D2B22 0%, #6F4E37 65%, #C68B59 125%)",
                              color: "#FFFDF8",
                              fontFamily: "Georgia, serif",
                              fontWeight: 700,
                              fontSize: "1.1rem",
                            }}
                          >
                            {getInitials(item.name)}
                          </div>
                          <div>
                            <div className="fw-semibold" style={{ color: "var(--cn-espresso)" }}>
                              {item.name}
                            </div>
                            <div className="small cn-muted">
                              {item.category || "Coffee"} · $
                              {Number(item.unitPrice).toFixed(2)} each
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-3 ms-auto">
                          <div className="d-inline-flex align-items-center border rounded-pill overflow-hidden">
                            <button
                              type="button"
                              className="cn-btn cn-btn-ghost cn-btn-sm rounded-0 px-3"
                              onClick={() => updateQty(item.productId, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              −
                            </button>
                            <span className="px-2 fw-semibold cn-tabular">{item.quantity}</span>
                            <button
                              type="button"
                              className="cn-btn cn-btn-ghost cn-btn-sm rounded-0 px-3"
                              onClick={() => updateQty(item.productId, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          <div
                            className="cn-product-price text-end cn-tabular"
                            style={{ minWidth: 74 }}
                          >
                            ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                          </div>

                          <button
                            type="button"
                            className="cn-btn cn-btn-ghost cn-btn-sm text-danger"
                            onClick={() => removeItem(item.productId)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column — Order Summary */}
              <div className="col-lg-4">
                <div className="cn-card cn-card-flat p-4">
                  <h2 className="h5 mb-3">Order Summary</h2>

                  {user && (
                    <div
                      className="small p-3 rounded-3 mb-3"
                      style={{ backgroundColor: "var(--cn-cream)" }}
                    >
                      <div className="fw-semibold" style={{ color: "var(--cn-espresso)" }}>
                        Ordering as {user.fullName || user.email}
                      </div>
                      <div className="cn-muted">{user.email}</div>
                    </div>
                  )}

                  <div className="d-flex justify-content-between small py-2">
                    <span className="cn-muted">Items</span>
                    <span className="fw-semibold cn-tabular">{count}</span>
                  </div>
                  <div className="d-flex justify-content-between small py-2">
                    <span className="cn-muted">Subtotal</span>
                    <span className="fw-semibold cn-tabular">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between small py-2">
                    <span className="cn-muted">Payment Method</span>
                    <span className="cn-badge cn-badge-available">CASH ONLY</span>
                  </div>

                  <hr className="my-3" />

                  <div className="d-flex justify-content-between align-items-baseline mb-3">
                    <span className="fw-bold">Estimated Total</span>
                    <span className="cn-product-price fs-4 cn-tabular">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div
                    className="small p-3 rounded-3 mb-3"
                    style={{
                      backgroundColor: "var(--cn-cream)",
                      borderLeft: "4px solid var(--cn-caramel)",
                    }}
                  >
                    <strong>Pay at Pickup:</strong> No online payment required. Pay cash right at
                    the Café Noir counter when collecting your drinks.
                  </div>

                  <button
                    type="button"
                    className="cn-btn cn-btn-primary cn-btn-block cn-btn-lg"
                    disabled={submitting}
                    onClick={placeOrder}
                  >
                    {submitting
                      ? "Placing Order..."
                      : token
                      ? "Place Order (Cash)"
                      : "Sign In to Checkout"}
                  </button>
                  <Link
                    to="/menu"
                    className="cn-btn cn-btn-outline cn-btn-block mt-2"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </CustomerLayout>
  );
}