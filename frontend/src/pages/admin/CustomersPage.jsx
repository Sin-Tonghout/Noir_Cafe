import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import BrandLogo from "../../components/BrandLogo";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/users/customers").then((d) => setCustomers(d || [])).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/dashboard" className="btn btn-outline-dark btn-sm">Dashboard</Link>
          <Link to="/admin/products" className="btn btn-outline-dark btn-sm">Products</Link>
          <Link to="/admin/categories" className="btn btn-outline-dark btn-sm">Categories</Link>
          <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">Orders</Link>
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
        </div>
      </div>
      <h1 className="h4 mb-3">Customers</h1>
      {error && <div className="alert alert-danger small">{error}</div>}
      <div className="card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
          <tbody>
            {customers.map((u) => (
              <tr key={u.id}>
                <td>#{u.id}</td><td className="fw-semibold">{u.fullName}</td><td>{u.email}</td>
                <td>{u.phone || "-"}</td><td>{u.role}</td><td>{String(u.createdAt || "").slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}