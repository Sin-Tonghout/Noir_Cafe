import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import { CoffeeIcon, ClockIcon } from "../components/shared/Icons";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

function isUsableImage(url) {
  return Boolean(url && /^https?:\/\//i.test(url) && !/example\.com/i.test(url));
}

function getInitials(name = "CN") {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function HomePage() {
  const { addItem } = useCart();
  const { toast } = useToast();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/categories"), api("/products")])
      .then(([cats, prods]) => {
        if (cancelled) return;
        setCategories(Array.isArray(cats) ? cats.filter((c) => c.active !== false) : []);
        setProducts(Array.isArray(prods) ? prods : []);
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
          setProducts([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredProducts = products.filter((p) => p.available !== false).slice(0, 4);

  const handleAdd = (product) => {
    if (product.available === false) return;
    addItem(product, 1);
    toast.success(`${product.name} added to your cart.`, "Added to Cart");
  };

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="cn-hero">
        <div className="cn-container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="cn-eyebrow">Specialty Coffee · Est. Café Noir</span>
              <h1 className="cn-hero-title mt-2 mb-3">
                A Better Cup.
                <br />
                A Better Moment.
              </h1>
              <p className="cn-hero-lead mb-4">
                Small-batch beans, dialed-in espresso, and warm hospitality crafted to order.
                Browse the menu online and pick up fresh at our counter with easy cash payment.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-lg">
                  Explore Our Menu
                </Link>
                <Link to="/about" className="cn-btn cn-btn-outline cn-btn-lg">
                  Discover Our Story
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div
                className="cn-card cn-card-flat p-5 text-center"
                style={{
                  background: "linear-gradient(145deg, #211A17 0%, #4A3325 60%, #6F4E37 100%)",
                  color: "var(--cn-cream)",
                  border: "none",
                }}
              >
                <div
                  className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    border: "1px solid rgba(245, 235, 221, 0.35)",
                    color: "var(--cn-caramel)",
                  }}
                >
                  <CoffeeIcon size={30} />
                </div>
                <p
                  className="mb-2"
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "1.9rem",
                    letterSpacing: "0.02em",
                  }}
                >
                  Café Noir<span style={{ color: "var(--cn-caramel)" }}>.</span>
                </p>
                <p
                  className="small mb-4"
                  style={{
                    letterSpacing: "0.24em",
                    opacity: 0.8,
                    textTransform: "uppercase",
                  }}
                >
                  Coffee · Craft · Culture
                </p>
                <p className="small mb-0" style={{ opacity: 0.85, lineHeight: 1.7 }}>
                  Daily counter pickup · 7:00 AM – 8:00 PM
                  <br />
                  Freshly pulled to order · Cash payment only
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Introduction */}
      <section className="cn-section" style={{ backgroundColor: "var(--cn-cream)" }}>
        <div className="cn-container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <span className="cn-eyebrow">Our Philosophy</span>
              <h2 className="cn-section-title mt-1 mb-0">
                More Than Coffee. It’s a Culture.
              </h2>
            </div>
            <div className="col-lg-7">
              <p className="cn-muted mb-3" style={{ lineHeight: 1.8 }}>
                Every cup at Café Noir starts with carefully selected beans roasted for
                clarity, sweetness, and depth. Whether it is your morning espresso or an afternoon
                iced latte, our baristas prepare every order fresh with precision and warmth.
              </p>
              <Link to="/about" className="cn-btn cn-btn-outline cn-btn-sm">
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Menu Categories */}
      {categories.length > 0 && (
        <section className="cn-section">
          <div className="cn-container">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
              <div>
                <span className="cn-eyebrow">Browse By Style</span>
                <h2 className="cn-section-title mb-0">Menu Categories</h2>
              </div>
              <Link to="/menu" className="cn-btn cn-btn-ghost cn-btn-sm">
                View All →
              </Link>
            </div>
            <div className="row g-3">
              {categories.map((cat) => (
                <div key={cat.id} className="col-6 col-md-4 col-lg-3">
                  <Link
                    to={`/menu?category=${cat.id}`}
                    className="cn-card cn-card-flat p-4 d-block text-decoration-none h-100"
                    style={{ color: "inherit" }}
                  >
                    <h3 className="h6 mb-1" style={{ color: "var(--cn-espresso)" }}>
                      {cat.name}
                    </h3>
                    <p className="small cn-muted mb-0">
                      {cat.description || "Handcrafted drinks"}
                    </p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="cn-section" style={{ paddingTop: 0 }}>
        <div className="cn-container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <div>
              <span className="cn-eyebrow">Freshly Brewed</span>
              <h2 className="cn-section-title mb-0">Featured Drinks</h2>
            </div>
            <Link to="/menu" className="cn-btn cn-btn-outline cn-btn-sm">
              Full Menu
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading featured drinks..." />
          ) : featuredProducts.length === 0 ? (
            <div className="cn-card cn-card-flat p-5 text-center">
              <p className="cn-muted mb-3">Visit our full menu to browse all available drinks.</p>
              <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-sm">
                Explore Menu
              </Link>
            </div>
          ) : (
            <div className="cn-product-grid">
              {featuredProducts.map((product) => {
                const showImg = isUsableImage(product.imageUrl) && !brokenImages[product.id];
                return (
                  <article key={product.id} className="cn-product-card">
                    <Link
                      to="/menu"
                      className="cn-product-media"
                      aria-label={`View ${product.name} on the menu`}
                    >
                      {showImg ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="cn-product-img"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                        />
                      ) : (
                        <div className="cn-product-fallback">
                          <span className="cn-product-fallback-mark">
                            {getInitials(product.name)}
                          </span>
                          <span className="cn-product-fallback-label">
                            {product.categoryName || "Coffee"}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="cn-product-body">
                      <span className="cn-product-cat">
                        {product.categoryName || "Coffee"}
                      </span>
                      <h3 className="cn-product-name">{product.name}</h3>
                      <p className="cn-product-desc">
                        {product.description || "Freshly brewed to order at Caf\u00e9 Noir."}
                      </p>
                      <div className="cn-product-foot">
                        <span className="cn-product-price">
                          ${Number(product.price).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          className="cn-btn cn-btn-primary cn-btn-sm"
                          disabled={product.available === false}
                          onClick={() => handleAdd(product)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Café Noir */}
      <section className="cn-section" style={{ backgroundColor: "var(--cn-cream)" }}>
        <div className="cn-container">
          <div className="text-center mb-5">
            <span className="cn-eyebrow">The Standard</span>
            <h2 className="cn-section-title mb-0">Why Choose Café Noir</h2>
          </div>
          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" /></svg>
                </div>
                <h3 className="h6 mb-2">Selected Beans</h3>
                <p className="small cn-muted mb-0">
                  Balanced specialty lots chosen for aroma, natural sweetness, and clean finish.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <CoffeeIcon size={22} />
                </div>
                <h3 className="h6 mb-2">Skilled Baristas</h3>
                <p className="small cn-muted mb-0">
                  Every espresso shot and milk pour is crafted carefully to your order.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <ClockIcon size={22} />
                </div>
                <h3 className="h6 mb-2">Prepared Fresh</h3>
                <p className="small cn-muted mb-0">
                  Order ahead online and track live status from Pending to Ready for pickup.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="cn-card cn-card-flat p-4 h-100">
                <div className="mb-3" style={{ color: "var(--cn-coffee)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                </div>
                <h3 className="h6 mb-2">Simple Cash Pickup</h3>
                <p className="small cn-muted mb-0">
                  No hidden online fees — just pay cash right at the counter when you collect.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="cn-section text-center">
        <div className="cn-container" style={{ maxWidth: 680 }}>
          <span className="cn-eyebrow">Ready To Order?</span>
          <h2 className="cn-section-title mt-1 mb-3">
            Your Next Favorite Cup Is Waiting.
          </h2>
          <p className="cn-muted mb-4">
            Browse our full lineup of hot espresso drinks, iced lattes, and seasonal favorites.
          </p>
          <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-lg">
            Explore the Menu
          </Link>
        </div>
      </section>
    </CustomerLayout>
  );
}