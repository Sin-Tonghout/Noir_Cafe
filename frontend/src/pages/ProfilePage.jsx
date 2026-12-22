import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setSession } from "../api/client";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

export default function ProfilePage() {
  const { token, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    api("/auth/me")
      .then((me) => {
        setProfile(me);
        setFullName(me.fullName || "");
        setPhone(me.phone || "");
      })
      .catch((e) => setError(e.message));
  }, [token, navigate]);

  const onSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      const updated = await api("/users/me", {
        method: "PUT",
        body: { fullName: fullName.trim(), phone: phone.trim() || null },
      });
      setProfile(updated);
      setSession(token, updated);
      setUser(updated);
      setMsg("Profile updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 600 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <BrandLogo />
        <div className="d-flex gap-2">
          <Link to="/menu" className="btn btn-outline-dark btn-sm">Menu</Link>
          <Link to="/orders" className="btn btn-outline-dark btn-sm">Orders</Link>
          <button className="btn btn-outline-danger btn-sm" onClick={() => { logout(); navigate("/login"); }}>
            Logout
          </button>
        </div>
      </div>
      <h1 className="h3 mb-3">My Profile</h1>
      {msg && <div className="alert alert-success small">{msg}</div>}
      {error && <div className="alert alert-danger small">{error}</div>}
      {profile && (
        <form onSubmit={onSave} className="card p-4">
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full Name</label>
            <input className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={100} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Phone</label>
            <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Email (read-only)</label>
            <input className="form-control" value={profile.email || ""} readOnly disabled />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Role (read-only)</label>
            <input className="form-control" value={profile.role || ""} readOnly disabled />
          </div>
          <button className="btn btn-dark">Save Changes</button>
        </form>
      )}
    </div>
  );
}