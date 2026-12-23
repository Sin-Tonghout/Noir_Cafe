import { useState } from "react";
import { Link } from "react-router-dom";
import { XIcon } from "../shared/Icons";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div
      style={{
        backgroundColor: "var(--cn-espresso)",
        color: "var(--cn-cream)",
        fontSize: "0.78rem",
        letterSpacing: "0.04em",
        padding: "0.5rem 1rem",
        position: "relative",
        textAlign: "center",
      }}
    >
      <span>
        Freshly roasted specialty coffee · Order ahead and pay{" "}
        <strong>cash at pickup</strong>.{" "}
        <Link
          to="/menu"
          style={{
            color: "var(--cn-caramel)",
            fontWeight: 600,
            textDecoration: "underline",
            textUnderlineOffset: "3px",
          }}
        >
          Explore Menu
        </Link>
      </span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss announcement"
        style={{
          position: "absolute",
          right: "0.75rem",
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: "none",
          color: "var(--cn-cream)",
          opacity: 0.75,
          cursor: "pointer",
          display: "inline-flex",
          padding: "0.2rem",
        }}
      >
        <XIcon size={14} />
      </button>
    </div>
  );
}