import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import {
  ChevronDownIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ShoppingBagIcon,
  UserIcon,
  XIcon,
} from "../shared/Icons";

export default function CustomerNavbar() {
  const { user, token, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";
  const initial = (user?.fullName || user?.email || "U").trim().charAt(0).toUpperCase();
  const shortName = (user?.fullName || "Account").trim().split(/\s+/)[0];

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDrawerOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    setDrawerOpen(false);
    logout();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? "cn-nav-link cn-nav-link--active" : "cn-nav-link";

  return (
    <>
      <header className="cn-navbar">
        <div className="cn-container cn-navbar-inner">
          <BrandLogo size="sm" to="/" />

          <nav aria-label="Primary navigation">
            <ul className="cn-nav-links">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/menu" className={navLinkClass}>
                  Menu
                </NavLink>
              </li>
              <li>
                <Link
                  to="/#about"
                  className={
                    location.pathname === "/" && location.hash === "#about"
                      ? "cn-nav-link cn-nav-link--active"
                      : "cn-nav-link"
                  }
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/#contact"
                  className={
                    location.pathname === "/" && location.hash === "#contact"
                      ? "cn-nav-link cn-nav-link--active"
                      : "cn-nav-link"
                  }
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div className="cn-nav-actions">
            <Link to="/cart" className="cn-cart-btn" aria-label={`Cart with ${count} items`}>
              <ShoppingBagIcon size={16} />
              <span className="cn-nav-desktop-only">Cart</span>
              <span className="cn-cart-badge">{count}</span>
            </Link>

            {token && user ? (
              <div className="cn-user-dropdown cn-nav-desktop-only" ref={dropdownRef}>
                <button
                  type="button"
                  className="cn-user-trigger"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                >
                  <span className="cn-avatar" style={{ width: 28, height: 28, fontSize: "0.78rem" }}>
                    {initial}
                  </span>
                  <span>{shortName}</span>
                  <ChevronDownIcon size={14} />
                </button>

                {menuOpen && (
                  <div className="cn-user-menu">
                    <div className="cn-user-menu-header">
                      <div className="fw-semibold" style={{ fontSize: "0.85rem" }}>
                        {user.fullName || "Member"}
                      </div>
                      <div className="cn-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                        {user.email}
                      </div>
                    </div>

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        className="cn-user-menu-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <LayoutDashboardIcon size={15} />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/orders"
                      className="cn-user-menu-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ClipboardListIcon size={15} />
                      My Orders
                    </Link>

                    <Link
                      to="/profile"
                      className="cn-user-menu-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <UserIcon size={15} />
                      Profile
                    </Link>

                    <button
                      type="button"
                      className="cn-user-menu-item cn-user-menu-item--danger"
                      onClick={handleLogout}
                    >
                      <LogOutIcon size={15} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2 cn-nav-desktop-only">
                <Link to="/login" className="cn-btn cn-btn-ghost cn-btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="cn-btn cn-btn-primary cn-btn-sm">
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              className="cn-btn-icon cn-mobile-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <MenuIcon size={19} />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className="cn-drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="cn-mobile-drawer" aria-label="Mobile navigation">
            <div className="cn-mobile-drawer-header">
              <BrandLogo size="sm" to="/" />
              <button
                type="button"
                className="cn-btn-icon cn-btn-icon--sm cn-btn-icon--ghost"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
              >
                <XIcon size={18} />
              </button>
            </div>

            <div className="cn-mobile-drawer-links">
              <NavLink
                to="/"
                end
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  isActive ? "cn-mobile-drawer-link cn-mobile-drawer-link--active" : "cn-mobile-drawer-link"
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/menu"
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  isActive
                    ? "cn-mobile-drawer-link cn-mobile-drawer-link--active"
                    : "cn-mobile-drawer-link"
                }
              >
                Menu
              </NavLink>
              <Link
                to="/#about"
                onClick={() => setDrawerOpen(false)}
                className="cn-mobile-drawer-link"
              >
                About
              </Link>
              <Link
                to="/#contact"
                onClick={() => setDrawerOpen(false)}
                className="cn-mobile-drawer-link"
              >
                Contact
              </Link>
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="cn-mobile-drawer-link"
              >
                <span>Cart</span>
                <span className="cn-cart-badge">{count}</span>
              </Link>

              {token && user && (
                <>
                  <Link
                    to="/orders"
                    onClick={() => setDrawerOpen(false)}
                    className="cn-mobile-drawer-link"
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setDrawerOpen(false)}
                    className="cn-mobile-drawer-link"
                  >
                    Profile
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setDrawerOpen(false)}
                      className="cn-mobile-drawer-link"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </>
              )}
            </div>

            <div className="cn-mobile-drawer-footer">
              {token && user ? (
                <>
                  <div className="px-2 pb-2">
                    <div className="fw-semibold" style={{ fontSize: "0.875rem" }}>
                      {user.fullName || "Member"}
                    </div>
                    <div className="cn-muted text-truncate" style={{ fontSize: "0.78rem" }}>
                      {user.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cn-btn cn-btn-danger-outline cn-btn-block"
                    onClick={handleLogout}
                  >
                    <LogOutIcon size={15} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="cn-btn cn-btn-primary cn-btn-block"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setDrawerOpen(false)}
                    className="cn-btn cn-btn-outline cn-btn-block"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}