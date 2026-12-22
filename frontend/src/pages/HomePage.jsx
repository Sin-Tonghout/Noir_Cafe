import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import {
  ClockIcon,
  CoffeeIcon,
  MapPinIcon,
  ShoppingBagIcon,
} from "../components/shared/Icons";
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
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api("/products")
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Unable to load featured drinks.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableProducts = products.filter((p) => p.available !== false);
  const featured = (availableProducts.length > 0 ? availableProducts : products).slice(0, 6);
  const spotlight = featured[0] || null;

  const markBroken = (id) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleQuickAdd = (product) => {
    if (product.available === false) return;
    addItem(product, 1);
    toast.success(`${product.name} added to your cart.`, "Added to Cart");
  };

  const renderMedia = (product) => {
    if (isUsableImage(product.imageUrl) && !brokenImages[product.id]) {
      return (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="cn-product-img"
          onError={() => markBroken(product.id)}
        />
      );
    }
    return (
      <div className="cn-product-fallback">
        <span className="cn-product-fallback-mark">{getInitials(product.name)}</span>
        <span className="cn-product-fallback-label">{product.categoryName || "Coffee"}</span>
      </div>
    );
  };

  return (
    <CustomerLayout>
      <section className="cn-hero">
        <div className="cn-container cn-hero-grid">
          <div>
            <span className="cn-eyebrow cn-eyebrow--light">Small-Batch Craft</span>
            <h1 className="cn-hero-title">
              Handcrafted Espresso, <span className="cn-hero-accent">Poured to Order.</span>
            </h1>
            <p className="cn-hero-lead">
              Explore the Café Noir menu, order your drinks ahead, and pay easily with cash right at the counter when you pick up.
            </p>
            <div className="cn-hero-actions">
              <Link to="/menu" className="cn-btn cn-btn-caramel cn-btn-lg">
                Explore Menu
              </Link>
              <Link to="/register" className="cn-btn cn-btn-outline-light cn-btn-lg">
                Create Account
              </Link>
            </div>
            <div className="cn-hero-meta">
              <div>
                <div className="cn-hero-meta-value">Fresh</div>
                <div className="cn-hero-meta-label">Roasted Daily</div>
              </div>
              <div>
                <div className="cn-hero-meta-value">Cash</div>
                <div className="cn-hero-meta-label">Pay at Pickup</div>
              </div>
              <div>
                <div className="cn-hero-meta-value">Live</div>
                <div className="cn-hero-meta-label">Order Status</div>
              </div>
            </div>
          </div>

          <div className="cn-hero-media">
            {spotlight ? (
              <Link
                to={`/products/${spotlight.id}`}
                style={{ textDecoration: "none", display: "block", height: "100%" }}
              >
                <div className="cn-product-media" style={{ height: "100%", minHeight: 320 }}>
                  {renderMedia(spotlight)}
                </div>
                <div className="cn-hero-caption">
                  <div className="d-flex justify-content-between align-items-center gap-3">
                    <div>
                      <div className="small" style={{ opacity: 0.8 }}>
                        {spotlight.categoryName || "Signature Drink"}
                      </div>
                      <div className="fw-semibold fs-5">{spotlight.name}</div>
                    </div>
                    <div className="fw-bold fs-5">${Number(spotlight.price).toFixed(2)}</div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="cn-product-fallback" style={{ minHeight: 320 }}>
                <span className="cn-product-fallback-mark">CN</span>
                <span className="cn-product-fallback-label">
                  COFFEE · CRAFT · CULTURE
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="cn-section">
        <div className="cn-container">
          <div className="cn-section-head">
            <div>
              <span className="cn-eyebrow">Curated Menu</span>
              <h2 className="cn-section-title">Featured Drinks</h2>
              <p className="cn-section-sub">
                Live menu selections straight from the Café Noir bar.
              </p>
            </div>
            <Link to="/menu" className="cn-btn cn-btn-outline">
              View Full Menu →
            </Link>
          </div>

          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {loading ? (
            <LoadingSpinner label="Loading featured drinks..." />
          ) : featured.length === 0 ? (
            <div className="cn-card cn-card-flat p-4 text-center">
              <p className="cn-muted mb-3">No drinks are available on the menu right now.</p>
              <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-sm">
                Open Menu
              </Link>
            </div>
          ) : (
            <div className="cn-product-grid">
              {featured.map((product) => {
                const isAvailable = product.available !== false;
                return (
                  <article key={product.id} className="cn-product-card">
                    <Link
                      to={`/products/${product.id}`}
                      className="cn-product-media"
                      aria-label={`View details for ${product.name}`}
                    >
                      {renderMedia(product)}
                    </Link>

                    <div className="cn-product-body">
                      <span className="cn-product-cat">
                        {product.categoryName || "Coffee"}
                      </span>
                      <Link
                        to={`/products/${product.id}`}
                        style={{ textDecoration: "none" }}
                      >
                        <h3 className="cn-product-name">{product.name}</h3>
                      </Link>
                      <p className="cn-product-desc">
                        {product.description || "Freshly prepared to order at Caf\u00e9 Noir."}
                      </p>
                      <div className="cn-product-foot">
                        <span className="cn-product-price">
                          ${Number(product.price).toFixed(2)}
                        </span>
                        <div className="d-flex align-items-center gap-2">
                          <Link
                            to={`/products/${product.id}`}
                            className="cn-btn cn-btn-outline cn-btn-sm"
                          >
                            Details
                          </Link>
                          <button
                            type="button"
                            className="cn-btn cn-btn-primary cn-btn-sm"
                            disabled={!isAvailable}
                            onClick={() => handleQuickAdd(product)}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="cn-section cn-section--cream">
        <div className="cn-container">
          <div className="text-center mb-4">
            <span className="cn-eyebrow cn-eyebrow--plain">Simple Pickup</span>
            <h2 className="cn-section-title">How Ordering Works</h2>
            <p className="cn-section-sub mx-auto">
              Skip the wait in line. Order online and pay in cash when you pick up at the bar.
            </p>
          </div>
          <div className="cn-feature-grid">
            <div className="cn-feature-card">
              <div className="cn-feature-icon">
                <CoffeeIcon size={22} />
              </div>
              <h3 className="h5 mb-2">1. Choose Your Drinks</h3>
              <p className="cn-muted small mb-0">
                Browse categories, search the live menu, inspect drink details, and add your favorites to the cart.
              </p>
            </div>
            <div className="cn-feature-card">
              <div className="cn-feature-icon">
                <ShoppingBagIcon size={22} />
              </div>
              <h3 className="h5 mb-2">2. Place Your Order</h3>
              <p className="cn-muted small mb-0">
                Sign in to submit your order. Totals are verified directly by our server with zero hidden fees.
              </p>
            </div>
            <div className="cn-feature-card">
              <div className="cn-feature-icon">
                <ClockIcon size={22} />
              </div>
              <h3 className="h5 mb-2">3. Pay Cash & Enjoy</h3>
              <p className="cn-muted small mb-0">
                Track progress from Pending to Ready in My Orders, then pay cash right at the pickup counter.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cn-section">
        <div className="cn-container cn-story-grid">
          <div className="cn-story-media">
            <div className="cn-product-fallback" style={{ minHeight: 300 }}>
              <span className="cn-product-fallback-mark">CN</span>
              <span className="cn-product-fallback-label">Est. Café Noir</span>
            </div>
          </div>
          <div>
            <span className="cn-eyebrow">Our Craft</span>
            <h2 className="cn-section-title">Calm Mornings, Bold Espresso.</h2>
            <p className="cn-muted mb-3">
              Every drink at Café Noir is pulled fresh and balanced for smoothness — from crisp dark Americanos to silky iced caramel lattes.
            </p>
            <div className="cn-cash-callout mb-4">
              <div className="d-flex align-items-start gap-2">
                <MapPinIcon size={18} />
                <span>
                  <strong>Counter Pickup Only:</strong> All online orders are prepared fresh for pickup and settled in cash at the register.
                </span>
              </div>
            </div>
            <Link to="/menu" className="cn-btn cn-btn-espresso">
              Browse Full Menu
            </Link>
          </div>
        </div>
      </section>

      <section className="cn-section cn-section--espresso">
        <div className="cn-container text-center">
          <span className="cn-eyebrow cn-eyebrow--light">Ready for a Cup?</span>
          <h2 className="cn-section-title text-white mb-3">
            Order Your Next Favorite Drink
          </h2>
          <p className="cn-hero-lead mx-auto mb-4">
            Create an account to save your order history and track preparation status in real time.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/menu" className="cn-btn cn-btn-caramel cn-btn-lg">
              Order Now
            </Link>
            <Link to="/orders" className="cn-btn cn-btn-outline-light cn-btn-lg">
              Track My Orders
            </Link>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}