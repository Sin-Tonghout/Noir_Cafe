import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import BrandLogo from "../components/BrandLogo";

export default function MenuPage() {
  const { addItem, count } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState("ALL");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/categories"), api("/products")])
      .then(([cats, prods]) => {
        setCategories(cats || []);
        setProducts(prods || []);
      })
      .catch((e) => setError(e.message));
  }, []);

  const visible = selectedCat === "ALL"
    ? products
    : products.filter((p) => String(p.categoryId) === String(selectedCat));

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <BrandLogo />
        <div className="d-flex gap-2">
          <Link to="/cart" className="btn btn-outline-dark btn-sm">Cart ({count})</Link>
          <Link to="/orders" className="btn btn-outline-dark btn-sm">My Orders</Link>
          <Link to="/login" className="btn btn-dark btn-sm">Login</Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          className={`btn btn-sm ${selectedCat === "ALL" ? "btn-dark" : "btn-outline-dark"}`}
          onClick={() => setSelectedCat("ALL")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`btn btn-sm ${String(selectedCat) === String(c.id) ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setSelectedCat(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="row g-3">
        {visible.map((p) => (
          <div className="col-md-4" key={p.id}>
            <div className="card h-100 p-3">
              <h2 className="h5">{p.name}</h2>
              <p className="text-muted small flex-grow-1">{p.description}</p>
              <div className="d-flex justify-content-between align-items-center">
                <strong>${Number(p.price).toFixed(2)}</strong>
                <button className="btn btn-dark btn-sm" onClick={() => addItem(p, 1)}>
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}