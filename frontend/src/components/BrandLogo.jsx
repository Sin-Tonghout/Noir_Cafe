import { Link } from "react-router-dom";

export default function BrandLogo({
  dark = false,
  size = "md",
  to = "/",
  staticLogo = false,
  className = "",
}) {
  const classes = [
    "brand-logo",
    dark ? "brand-logo--dark" : "",
    size === "sm" ? "brand-logo--sm" : "",
    size === "lg" ? "brand-logo--lg" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <span className="brand-name">
        Caf&eacute; Noir<span className="brand-dot">.</span>
      </span>
      <span className="brand-tagline">
        COFFEE &middot; CRAFT &middot; CULTURE
      </span>
    </>
  );

  if (staticLogo) {
    return (
      <div className={classes} aria-label={"Caf\u00e9 Noir"}>
        {inner}
      </div>
    );
  }

  return (
    <Link to={to} className={classes} aria-label={"Caf\u00e9 Noir home"}>
      {inner}
    </Link>
  );
}