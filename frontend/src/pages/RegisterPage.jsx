import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
      });
      toast.success("Account created! Please sign in.", "Welcome to Caf\u00e9 Noir");
      navigate("/login");
    } catch (err) {
      setError(err.message || "Could not create account.");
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
            Order Ahead, Pay Cash at Pickup.
          </h2>
          <p className="cn-auth-visual-desc">
            Create your free customer account to save order history and follow every drink from Pending to Ready.
          </p>
        </div>
      </div>

      <div className="cn-auth-panel">
        <div className="cn-auth-card">
          <div className="mb-4">
            <div className="d-lg-none mb-3">
              <BrandLogo />
            </div>
            <span className="cn-eyebrow">Join Us</span>
            <h1 className="cn-page-title mb-1">Create Account</h1>
            <p className="cn-muted mb-0">
              Sign up in seconds to start ordering online.
            </p>
          </div>

          {error && <div className="cn-alert cn-alert-error mb-3">{error}</div>}

          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div className="cn-field">
              <label htmlFor="reg-name" className="cn-label">Full Name</label>
              <input
                id="reg-name"
                className="cn-input"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                maxLength={100}
              />
            </div>

            <div className="cn-field">
              <label htmlFor="reg-email" className="cn-label">Email</label>
              <input
                id="reg-email"
                type="email"
                className="cn-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={150}
              />
            </div>

            <div className="cn-field">
              <label htmlFor="reg-phone" className="cn-label">
                Phone <span className="cn-muted fw-normal">(Optional)</span>
              </label>
              <input
                id="reg-phone"
                className="cn-input"
                placeholder="012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={20}
              />
            </div>

            <div className="cn-field">
              <label htmlFor="reg-password" className="cn-label">Password</label>
              <div className="cn-input-password">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  className="cn-input"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  maxLength={100}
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

            <div className="cn-field">
              <label htmlFor="reg-confirm" className="cn-label">Confirm Password</label>
              <input
                id="reg-confirm"
                type={showPassword ? "text" : "password"}
                className="cn-input"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                maxLength={100}
              />
            </div>

            <button
              type="submit"
              className="cn-btn cn-btn-primary cn-btn-block cn-btn-lg mt-2"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center cn-muted mt-4 mb-2">
            Already have an account?{" "}
            <Link to="/login" className="fw-semibold" style={{ color: "var(--cn-coffee)" }}>
              Sign in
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