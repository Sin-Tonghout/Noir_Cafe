import { useAuth } from "../../context/AuthContext";
import { MenuIcon } from "../shared/Icons";

export default function AdminHeader({ title, subtitle = "", actions = null, onOpenSidebar }) {
  const { user } = useAuth();
  const initial = (user?.fullName || user?.email || "A").trim().charAt(0).toUpperCase();

  return (
    <header className="cn-admin-header">
      <div className="cn-admin-header-left">
        <button
          type="button"
          className="cn-btn-icon cn-admin-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open admin menu"
        >
          <MenuIcon size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="cn-admin-header-title text-truncate">{title}</h1>
          {subtitle && <div className="cn-admin-header-sub text-truncate">{subtitle}</div>}
        </div>
      </div>

      <div className="d-flex align-items-center gap-3 flex-shrink-0">
        {actions}
        <div className="d-none d-sm-flex align-items-center gap-2 ps-2 border-start" style={{ borderColor: "var(--cn-border-subtle)" }}>
          <div className="cn-avatar cn-avatar--caramel" style={{ width: 32, height: 32, fontSize: "0.82rem" }}>
            {initial}
          </div>
          <div className="d-none d-md-block lh-sm">
            <div className="fw-semibold" style={{ fontSize: "0.82rem", color: "var(--cn-espresso)" }}>
              {user?.fullName || "Admin"}
            </div>
            <div className="cn-muted" style={{ fontSize: "0.7rem" }}>
              Administrator
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}