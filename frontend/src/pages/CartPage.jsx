import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, subtotal } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (!token) {
      navigate("/login");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await api("/orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          paymentMethod: "CASH",
        },
      });
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 720 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Your Cart</h1>
        <Link to="/menu" className="btn btn-outline-dark btn-sm">Back to Menu</Link>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {items.length === 0 ? (
        <p className="text-muted">Your cart is empty.</p>
      ) : (
        <>
          {items.map((i) => (
            <div key={i.productId} className="card p-3 mb-2 d-flex flex-row justify-content-between align-items-center">
              <div>
                <div className="fw-semibold">{i.name}</div>
                <div className="small text-muted">${Number(i.unitPrice).toFixed(2)} each</div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button className="btn btn-sm btn-outline-dark" onClick={() => updateQty(i.productId, -1)}>-</button>
                <span>{i.quantity}</span>
                <button className="btn btn-sm btn-outline-dark" onClick={() => updateQty(i.productId, 1)}>+</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(i.productId)}>Remove</button>
              </div>
            </div>
          ))}
          <div className="card p-3 mt-3">
            <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
              <span>Total (CASH at counter)</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <button className="btn btn-dark w-100" onClick={placeOrder} disabled={submitting}>
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}