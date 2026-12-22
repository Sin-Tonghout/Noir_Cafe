import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import BrandLogo from "../../components/BrandLogo";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    Promise.all([api("/products/all"), api("/categories/all")])
      .then(([p, c]) => {
        setProducts(p || []); setCategories(c || []);
        setCategoryId((cur) => cur || (c?.[0]?.id ? String(c[0].id) : ""));
      })
      .catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const createProd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/products", {
        method: "POST",
        body: { name: name.trim(), price: Number(price), categoryId: Number(categoryId), description: description.trim(), available: true },
      });
      setName(""); setPrice(""); setDescription(""); load();
    } catch (err) { setError(err.message); }
  };

  const toggleAvail = async (p) => {
    setError("");
    try {
      await api(`/products/${p.id}`, {
        method: "PUT",
        body: { name: p.name, description: p.description, price: Number(p.price), imageUrl: p.imageUrl || null, categoryId: Number(p.categoryId), available: !p.available },
      });
      load();
    } catch (err) { setError(err.message); }
  };

  const removeProd = async (id) => {
    setError("");
    try { await api(`/products/${id}`, { method: "DELETE" }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/dashboard" className="btn btn-outline-dark btn-sm">Dashboard</Link>
          <Link to="/admin/categories" className="btn btn-outline-dark btn-sm">Categories</Link>
          <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">Orders</Link>
          <Link to="/admin/customers" className="btn btn-outline-dark btn-sm">Customers</Link>
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
        </div>
      </div>
      <h1 className="h4 mb-3">Products</h1>
      {error && <div className="alert alert-danger small">{error}</div>}
      <form onSubmit={createProd} className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-3"><input className="form-control" placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={150} /></div>
          <div className="col-md-2"><input type="number" step="0.01" min="0" className="form-control" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} required /></div>
          <div className="col-md-2">
            <select className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-3"><input className="form-control" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="col-md-2"><button className="btn btn-dark w-100">Add</button></div>
        </div>
      </form>
      <div className="card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th className="text-end">Actions</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td><td className="fw-semibold">{p.name}</td><td>{p.categoryName}</td>
                <td>${Number(p.price).toFixed(2)}</td><td>{p.available ? "Available" : "Hidden"}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-dark me-2" onClick={() => toggleAvail(p)}>{p.available ? "Hide" : "Show"}</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => removeProd(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}