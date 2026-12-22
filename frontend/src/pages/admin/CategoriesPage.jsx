import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import BrandLogo from "../../components/BrandLogo";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const load = () => api("/categories/all").then((d) => setCategories(d || [])).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const createCat = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/categories", { method: "POST", body: { name: name.trim(), description: description.trim(), active: true } });
      setName(""); setDescription(""); load();
    } catch (err) { setError(err.message); }
  };

  const toggleActive = async (c) => {
    setError("");
    try {
      await api(`/categories/${c.id}`, { method: "PUT", body: { name: c.name, description: c.description, active: !c.active } });
      load();
    } catch (err) { setError(err.message); }
  };

  const removeCat = async (id) => {
    setError("");
    try { await api(`/categories/${id}`, { method: "DELETE" }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <BrandLogo />
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/dashboard" className="btn btn-outline-dark btn-sm">Dashboard</Link>
          <Link to="/admin/products" className="btn btn-outline-dark btn-sm">Products</Link>
          <Link to="/admin/orders" className="btn btn-outline-dark btn-sm">Orders</Link>
          <Link to="/admin/customers" className="btn btn-outline-dark btn-sm">Customers</Link>
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
        </div>
      </div>
      <h1 className="h4 mb-3">Categories</h1>
      {error && <div className="alert alert-danger small">{error}</div>}
      <form onSubmit={createCat} className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4"><input className="form-control" placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} /></div>
          <div className="col-md-5"><input className="form-control" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="col-md-3"><button className="btn btn-dark w-100">Add Category</button></div>
        </div>
      </form>
      <div className="card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>ID</th><th>Name</th><th>Description</th><th>Status</th><th className="text-end">Actions</th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>#{c.id}</td><td className="fw-semibold">{c.name}</td><td>{c.description || "-"}</td>
                <td>{c.active ? "Active" : "Inactive"}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-dark me-2" onClick={() => toggleActive(c)}>{c.active ? "Disable" : "Enable"}</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => removeCat(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}