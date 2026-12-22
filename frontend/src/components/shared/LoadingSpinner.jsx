export default function LoadingSpinner({ label = "Loading...", inline = false, size = "md" }) {
  if (inline) {
    return (
      <span
        className={`cn-spinner ${size === "sm" ? "cn-spinner--sm" : ""}`}
        role="status"
        aria-label={label}
      />
    );
  }

  return (
    <div className="cn-spinner-wrap" role="status" aria-live="polite">
      <span className={`cn-spinner ${size === "sm" ? "cn-spinner--sm" : ""}`} aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  );
}