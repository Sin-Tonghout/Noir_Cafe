import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { api, setSession } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function ProfilePage() {
  const { token, logout, setUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    api("/auth/me")
      .then((me) => {
        if (cancelled) return;
        setProfile(me);
        setFullName(me.fullName || "");
        setPhone(me.phone || "");
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || "Failed to load profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  const onSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const updated = await api("/users/me", {
        method: "PUT",
        body: { fullName: fullName.trim(), phone: phone.trim() || null },
      });
      setProfile(updated);
      setSession(token, updated);
      setUser(updated);
      toast.success("Your profile changes have been saved.", "Profile Updated");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("You have been signed out.");
    navigate("/login");
  };

  const initial = (profile?.fullName || profile?.email || "C").charAt(0).toUpperCase();

  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Account</span>
          <h1 className="cn-page-title">My Profile</h1>
          <p className="cn-muted mb-0">
            Update your name and phone number used for counter pickup.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container" style={{ maxWidth: 920 }}>
          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {loading ? (
            <LoadingSpinner label="Loading your profile..." />
          ) : (
            profile && (
              <div className="cn-two-col-layout">
                <aside className="cn-summary-card text-center">
                  <div className="cn-avatar cn-avatar--lg cn-avatar--caramel mx-auto mb-3">
                    {initial}
                  </div>
                  <h2 className="h5 mb-1">{profile.fullName || "Member"}</h2>
                  <p className="cn-muted small mb-2">{profile.email}</p>
                  <span className="cn-badge cn-badge-role mb-3">
                    {profile.role || "CUSTOMER"}
                  </span>
                  {profile.createdAt && (
                    <div className="small cn-muted mb-4">
                      Member since {String(profile.createdAt).slice(0, 10)}
                    </div>
                  )}

                  <div className="d-grid gap-2">
                    <Link to="/orders" className="cn-btn cn-btn-outline cn-btn-block">
                      My Orders
                    </Link>
                    <Link to="/menu" className="cn-btn cn-btn-outline cn-btn-block">
                      Browse Menu
                    </Link>
                    <button
                      type="button"
                      className="cn-btn cn-btn-danger-outline cn-btn-block"
                      onClick={handleLogout}
                    >
                      Sign Out
                    </button>
                  </div>
                </aside>

                <form onSubmit={onSave} className="cn-card cn-card-flat p-4 d-grid gap-3">
                  <h2 className="h5 mb-1">Personal Details</h2>

                  <div className="cn-field">
                    <label htmlFor="prof-name" className="cn-label">Full Name</label>
                    <input
                      id="prof-name"
                      className="cn-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="cn-field">
                    <label htmlFor="prof-phone" className="cn-label">Phone</label>
                    <input
                      id="prof-phone"
                      className="cn-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      maxLength={20}
                      placeholder="Optional"
                    />
                  </div>

                  <div className="cn-field">
                    <label htmlFor="prof-email" className="cn-label">Email (read-only)</label>
                    <input
                      id="prof-email"
                      className="cn-input"
                      value={profile.email || ""}
                      readOnly
                      disabled
                    />
                  </div>

                  <div className="cn-field">
                    <label htmlFor="prof-role" className="cn-label">Role (read-only)</label>
                    <input
                      id="prof-role"
                      className="cn-input"
                      value={profile.role || ""}
                      readOnly
                      disabled
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="cn-btn cn-btn-primary cn-btn-lg"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            )
          )}
        </div>
      </section>
    </CustomerLayout>
  );
}