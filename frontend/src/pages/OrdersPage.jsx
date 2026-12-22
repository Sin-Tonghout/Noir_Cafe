import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    api("/orders/my-orders")
      .then(setOrders)
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const cancelOrder = async (id) => {
    await api(`/orders/${id}/cancel`, { method: "PUT" });
    load();
  };

  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>My Orders</h1>
      {orders.map((o) => (
        <div key={o.id}>
          <strong>Order #{o.id}</strong> — {o.status} — ${Number(o.totalAmount).toFixed(2)}
          {o.status === "PENDING" && (
            <button onClick={() => cancelOrder(o.id)}>Cancel</button>
          )}
        </div>
      ))}
    </div>
  );
}