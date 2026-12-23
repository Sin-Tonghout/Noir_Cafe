import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import EmptyState from "../components/shared/EmptyState";
import { ClockIcon, CoffeeIcon, ShoppingBagIcon, XIcon } from "../components/shared/Icons";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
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
  const { token } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (items.length === 0) return;
    if (!token) {
      toast.info("Please sign in to place your order.", "Sign In Required");
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const created = await api("/orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          paymentMethod: "CASH",
        },
      });
      clearCart();
      toast.success(
        `Order #${created?.id ?? ""} placed for cash pickup.`,
        "Order Confirmed"
      );
      navigate("/orders");
    } catch (err) {
      const message = err.message || "Could not place order.";
      setError(message);
      toast.error(message, "Checkout Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Counter Pickup</span>
          <h1 className="cn-page-title">Your Cart</h1>
          <p className="cn-muted mb-0">
            Review your drinks before submitting. Final prices and totals are verified on the server.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container">
          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBagIcon size={24} />}
              title="Your cart is empty"
              description="Explore the Café Noir menu and add handcrafted drinks for counter pickup."
              action={
                <Link to="/menu" className="cn-btn cn-btn-primary">
                  <CoffeeIcon size={17} />
                  Browse Menu
                </Link>
              }
            />
          ) : (
            <div className="cn-two-col-layout">
              <div className="cn-card cn-card-flat p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom">
                  <h2 className="h5 mb-0">Selected Drinks ({count})</h2>
                  <div className="d-flex gap-2">
                    <Link to="/menu" className="cn-btn cn-btn-ghost cn-btn-sm">
                      + Add More
                    </Link>
                    <button
                      type="button"
                      className="cn-btn cn-btn-ghost cn-btn-sm"
                      onClick={() => {
                        clearCart();
                        toast.info("Cart cleared.");
                      }}
                    >
                      Clear Cart
                    </button>
                  </div>
                </div>

                <div className="d-grid gap-3 pt-3">
                  {items.map((item) => (
                    <div key={item.productId} className="cn-cart-row">
                      <div className="cn-cart-thumb">
                        {getInitials(item.name)}
                      </div>

                      <div>
                        <div className="fw-semibold">
                          <Link
                            to={`/products/${item.productId}`}
                            style={{ textDecoration: "none", color: "inherit" }}
                          >
                            {item.name}
                          </Link>
                        </div>
                        <div className="small cn-muted">
                          {item.category || "Coffee"} · ${Number(item.unitPrice).toFixed(2)} each
                        </div>
                      </div>

                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <div className="cn-qty-stepper" aria-label={`Quantity for ${item.name}`}>
                          <button
                            type="button"
                            className="cn-qty-btn"
                            onClick={() => updateQty(item.productId, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            −
                          </button>
                          <span className="cn-qty-val">{item.quantity}</span>
                          <button
                            type="button"
                            className="cn-qty-btn"
                            onClick={() => updateQty(item.productId, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>

                        <div className="cn-product-price" style={{ minWidth: 74, textAlign: "right" }}>
                          ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                        </div>

                        <button
                          type="button"
                          className="cn-btn-icon cn-btn-icon--sm cn-btn-icon--ghost"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <XIcon size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="cn-summary-card">
                <h2 className="h5 mb-3">Order Summary</h2>

                <div className="cn-summary-line">
                  <span className="cn-muted">Items</span>
                  <span className="fw-semibold cn-tabular">{count}</span>
                </div>
                <div className="cn-summary-line">
                  <span className="cn-muted">Payment Method</span>
                  <span className="cn-badge cn-badge-neutral">CASH</span>
                </div>
                <div className="cn-summary-total">
                  <span>Estimated Total</span>
                  <span className="cn-tabular">${subtotal.toFixed(2)}</span>
                </div>

                <div className="cn-field mt-3 mb-3">
                  <label htmlFor="pickup-note" className="cn-label">
                    Barista Note <span className="cn-muted fw-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="pickup-note"
                    className="cn-textarea"
                    rows={2}
                    maxLength={160}
                    placeholder="Less ice, extra napkin, pickup reminder..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div className="cn-cash-callout mb-3">
                  <div className="d-flex align-items-start gap-2">
                    <ClockIcon size={18} />
                    <span>
                      <strong>Cash at Counter:</strong> Pay in cash when your order is ready at pickup.
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="cn-btn cn-btn-primary cn-btn-block cn-btn-lg"
                  disabled={submitting}
                  onClick={placeOrder}
                >
                  {submitting ? "Placing Order..." : "Place Order (Cash)"}
                </button>

                {!token && (
                  <p className="small cn-muted text-center mt-3 mb-0">
                    You will be prompted to <Link to="/login">sign in</Link> before submitting.
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </CustomerLayout>
  );
}