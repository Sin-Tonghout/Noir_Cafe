import { useEffect, useState } from "react";

function formatElapsed(createdAt) {
  if (!createdAt) return "-";
  const start = new Date(createdAt).getTime();
  if (Number.isNaN(start)) return "-";
  const diffSec = Math.max(0, Math.floor((Date.now() - start) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function OrderTimer({ createdAt, status }) {
  const isFinal = status === "COMPLETED" || status === "CANCELLED";
  const [elapsed, setElapsed] = useState(() => formatElapsed(createdAt));

  useEffect(() => {
    setElapsed(formatElapsed(createdAt));
    if (isFinal) return;
    const id = setInterval(() => {
      setElapsed(formatElapsed(createdAt));
    }, 1000);
    return () => clearInterval(id);
  }, [createdAt, isFinal]);

  if (!createdAt) return <span>-</span>;

  return (
    <span
      className="d-inline-flex align-items-center gap-1 fw-medium"
      style={{
        fontSize: "0.82rem",
        fontVariantNumeric: "tabular-nums",
        color: isFinal ? "var(--cn-text-muted, #6c5d52)" : "var(--cn-coffee, #6f4e37)",
      }}
      title={`Placed at ${String(createdAt).replace("T", " ").slice(0, 19)}`}
    >
      <i className={`bi ${isFinal ? "bi-clock" : "bi-stopwatch"}`} />
      <span>{isFinal ? "Done" : elapsed}</span>
    </span>
  );
}