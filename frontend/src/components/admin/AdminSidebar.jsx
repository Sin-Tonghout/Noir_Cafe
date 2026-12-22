import { Link, NavLink, useNavigate } from "react-router-dom";
import BrandLogo from "../BrandLogo";
import { useAuth } from "../../context/AuthContext";
import {
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  StoreIcon,
  TagIcon,
  UsersIcon,
  XIcon,
} from "../shared/Icons";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", Icon: LayoutDashboardIcon },
  { to: "/admin/orders", label: "Orders", Icon: ClipboardListIcon },
  { to: "/admin/products", label: "Products", Icon: PackageIcon },
  { to: "/admin/categories", label: "Categories", Icon: TagIcon },
  { to: "/admin/customers", label: "Customers", Icon: UsersIcon },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    onClose?.();
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`cn-admin-sidebar ${isOpen ? "cn-admin-sidebar--open" : ""}`}
      aria-label="Admin navigation"
    >
      <div className="cn-admin-sidebar-header">
        <BrandLogo dark size="sm" to="/admin/dashboard" />
        <button
          type="button"
          className="cn-btn-icon cn-btn-icon--sm cn-btn-icon--ghost cn-admin-menu-btn"
          style={{ color: "var(--cn-cream)" }}
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <XIcon size={18} />
        </button>
      </div>

      <nav className="cn-admin-nav">
        <div className="cn-admin-nav-label">Management</div>
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              isActive
                ? "cn-admin-nav-link cn-admin-nav-link--active"
                : "cn-admin-nav-link"
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="cn-admin-sidebar-footer">
        <Link to="/menu" onClick={onClose} className="cn-admin-nav-link">
          <StoreIcon size={17} />
          <span>View Storefront</span>
        </Link>
        <button type="button" className="cn-admin-nav-link" onClick={handleLogout}>
          <LogOutIcon size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}