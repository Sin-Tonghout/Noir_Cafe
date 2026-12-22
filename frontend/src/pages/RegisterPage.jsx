import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
      });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 460 }}>
      <div className="text-center mb-4">
        <BrandLogo />
        <h1 className="h3 mt-3">Create Account</h1>
      </div>
      {error && <div className="alert alert-danger small">{error}</div>}
      <form onSubmit={onSubmit} className="card p-4">
        <div className="mb-3">
          <label className="form-label small fw-semibold">Full Name</label>
          <input className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={100} />
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Email</label>
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={150} />
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Phone (optional)</label>
          <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold">Password</label>
          <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={100} placeholder="At least 6 characters" />
        </div>
        <button className="btn btn-dark w-100" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
      <p className="text-center mt-3 small" style={{ color: "var(--cn-muted)" }}>
        Already have an account? <Link to="/login" style={{ color: "var(--cn-coffee)" }}>Sign in</Link>
      </p>
    </div>
  );
}