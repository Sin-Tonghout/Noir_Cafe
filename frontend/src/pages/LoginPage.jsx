import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user?.fullName || "friend"}!`, "Signed In");
      const fromPath =
        typeof location.state?.from === "string"
          ? location.state.from
          : location.state?.from?.pathname;
      if (user?.role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate(fromPath || "/menu", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cn-auth-shell">
      <div className="cn-auth-visual">
        <div className="cn-auth-visual-content">
          <BrandLogo dark size="lg" />
          <h2 className="cn-auth-visual-title mt-4">
            Handcrafted Espresso, Poured to Order.
          </h2>
          <p className="cn-auth-visual-desc">
            Sign in to place orders ahead, track live preparation status, and manage your Café Noir profile.
          </p>
        </div>
      </div>

      <div className="cn-auth-panel">
        <div className="cn-auth-card">
          <div className="mb-4">
            <div className="d-lg-none mb-3">
              <BrandLogo />
            </div>
            <span className="cn-eyebrow">Welcome Back</span>
            <h1 className="cn-page-title mb-1">Sign In</h1>
            <p className="cn-muted mb-0">
              Enter your email and password to continue.
            </p>
          </div>

          {error && <div className="cn-alert cn-alert-error mb-3">{error}</div>}

          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div className="cn-field">
              <label htmlFor="login-email" className="cn-label">Email</label>
              <input
                id="login-email"
                type="email"
                className="cn-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="cn-field">
              <label htmlFor="login-password" className="cn-label">Password</label>
              <div className="cn-input-password">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="cn-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="cn-password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="cn-btn cn-btn-primary cn-btn-block cn-btn-lg mt-2"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center cn-muted mt-4 mb-2">
            New to Café Noir?{" "}
            <Link to="/register" className="fw-semibold" style={{ color: "var(--cn-coffee)" }}>
              Create an account
            </Link>
          </p>
          <p className="text-center mb-0">
            <Link to="/menu" className="small cn-muted text-decoration-none">
              ← Continue browsing menu
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}