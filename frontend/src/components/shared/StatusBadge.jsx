const STATUS_CONFIG = {
  PENDING: { cls: "cn-badge-pending", label: "Pending" },
  CONFIRMED: { cls: "cn-badge-confirmed", label: "Confirmed" },
  PREPARING: { cls: "cn-badge-preparing", label: "Preparing" },
  READY: { cls: "cn-badge-ready", label: "Ready" },
  COMPLETED: { cls: "cn-badge-completed", label: "Completed" },
  CANCELLED: { cls: "cn-badge-cancelled", label: "Cancelled" },
  AVAILABLE: { cls: "cn-badge-available", label: "Available" },
  UNAVAILABLE: { cls: "cn-badge-unavailable", label: "Unavailable" },
  ACTIVE: { cls: "cn-badge-active", label: "Active" },
  INACTIVE: { cls: "cn-badge-inactive", label: "Inactive" },
  ADMIN: { cls: "cn-badge-role", label: "Admin" },
  CUSTOMER: { cls: "cn-badge-neutral", label: "Customer" },
};

export default function StatusBadge({ status, label, dot = true, className = "" }) {
  const key = String(status || "").toUpperCase();
  const cfg = STATUS_CONFIG[key] || { cls: "cn-badge-neutral", label: status || "Unknown" };

  return (
    <span className={`cn-badge ${cfg.cls} ${className}`}>
      {dot && <span className="cn-badge-dot" aria-hidden="true" />}
      {label || cfg.label}
    </span>
  );
}