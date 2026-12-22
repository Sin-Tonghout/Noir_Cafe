import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout({ title, subtitle = "", actions = null, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [sidebarOpen]);

  return (
    <div className="cn-admin-shell">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div
        className={`cn-admin-overlay ${sidebarOpen ? "cn-admin-overlay--open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <div className="cn-admin-main">
        <AdminHeader
          title={title}
          subtitle={subtitle}
          actions={actions}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="cn-admin-content">{children}</main>
      </div>
    </div>
  );
}