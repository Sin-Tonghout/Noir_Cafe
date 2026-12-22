import { Link } from "react-router-dom";

export default function BrandLogo({ dark = false, to = "/" }) {
  return (
    <Link
      to={to}
      className={dark ? "brand-logo brand-logo--dark" : "brand-logo"}
      aria-label="Café Noir home"
    >
      <span className="brand-name">
        Café Noir<span className="brand-dot">.</span>
      </span>
      <span className="brand-tagline">COFFEE · CRAFT · CULTURE</span>
    </Link>
  );
}