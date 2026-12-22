import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";
import {
  ChevronLeftIcon,
  ClockIcon,
  CoffeeIcon,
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

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setQty(1);

    async function load() {
      try {
        let found = null;
        try {
          found = await api(`/products/${id}`);
        } catch {
          found = null;
        }

        const all = await api("/products").catch(() => []);
        const allList = Array.isArray(all) ? all : [];

        if (!found) {
          found = allList.find((p) => String(p.id) === String(id)) || null;
        }

        if (cancelled) return;

        setProduct(found);
        if (found) {
          const others = allList.filter(
            (p) => String(p.id) !== String(found.id) && p.available !== false
          );
          others.sort((a, b) => {
            const sameA = String(a.categoryId) === String(found.categoryId) ? 1 : 0;
            const sameB = String(b.categoryId) === String(found.categoryId) ? 1 : 0;
            return sameB - sameA;
          });
          setRelated(others.slice(0, 3));
        } else {
          setRelated([]);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load drink details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.available === false) return;
    addItem(product, qty);
    toast.success(`Added ${qty} x ${product.name} to your cart.`, "Added to Cart");
  };

  const renderMedia = (item, minHeight) => {
    if (isUsableImage(item.imageUrl) && !brokenImages[item.id]) {
      return (
        <img
          src={item.imageUrl}
          alt={item.name}
          className="cn-product-img"
          onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
        />
      );
    }
    return (
      <div className="cn-product-fallback" style={minHeight ? { minHeight } : undefined}>
        <span className="cn-product-fallback-mark">{getInitials(item.name)}</span>
        <span className="cn-product-fallback-label">{item.categoryName || "Coffee"}</span>
      </div>
    );
  };

  return (
    <CustomerLayout>
      <section className="cn-section">
        <div className="cn-container">
          <div className="mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <nav aria-label="breadcrumb" className="small cn-muted">
              <Link to="/" className="text-decoration-none cn-muted">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link to="/menu" className="text-decoration-none cn-muted">
                Menu
              </Link>
              {product && (
                <>
                  <span className="mx-2">/</span>
                  <span>{product.name}</span>
                </>
              )}
            </nav>
            <Link to="/menu" className="cn-btn cn-btn-ghost cn-btn-sm">
              <ChevronLeftIcon size={16} />
              Back to Menu
            </Link>
          </div>

          {error && <div className="cn-alert cn-alert-error mb-4">{error}</div>}

          {loading ? (
            <LoadingSpinner label="Loading drink details..." />
          ) : !product ? (
            <EmptyState
              icon={<CoffeeIcon size={24} />}
              title="Drink not found"
              description="This menu item may have been removed or is no longer listed."
              action={
                <Link to="/menu" className="cn-btn cn-btn-primary cn-btn-sm">
                  Return to Menu
                </Link>
              }
            />
          ) : (
            <>
              <div className="cn-card cn-card-flat p-4 p-lg-5 mb-5">
                <div className="row g-4 g-lg-5 align-items-center">
                  <div className="col-lg-6">
                    <div
                      className="cn-product-media"
                      style={{ borderRadius: 18, minHeight: 360, overflow: "hidden" }}
                    >
                      {renderMedia(product, 360)}
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <span className="cn-badge cn-badge-neutral mb-3">
                      {product.categoryName || "Coffee"}
                    </span>
                    <h1 className="cn-page-title mb-2">{product.name}</h1>
                    <div className="cn-product-price fs-2 mb-3">
                      ${Number(product.price).toFixed(2)}
                    </div>
                    <p className="cn-muted mb-4">
                      {product.description || "Handcrafted to order at Caf\u00e9 Noir."}
                    </p>

                    <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                      <div className="cn-qty-stepper" aria-label="Quantity selector">
                        <button
                          type="button"
                          className="cn-qty-btn"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          disabled={product.available === false}
                        >
                          −
                        </button>
                        <span className="cn-qty-val">{qty}</span>
                        <button
                          type="button"
                          className="cn-qty-btn"
                          onClick={() => setQty((q) => Math.min(50, q + 1))}
                          aria-label="Increase quantity"
                          disabled={product.available === false}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cn-btn cn-btn-primary cn-btn-lg"
                        disabled={product.available === false}
                        onClick={handleAddToCart}
                      >
                        <ShoppingBagIcon size={18} />
                        {product.available === false
                          ? "Currently Sold Out"
                          : `Add to Cart - $${(Number(product.price) * qty).toFixed(2)}`}
                      </button>

                      <Link to="/cart" className="cn-btn cn-btn-outline cn-btn-lg">
                        View Cart
                      </Link>
                    </div>

                    <div className="cn-cash-callout">
                      <div className="d-flex align-items-start gap-2">
                        <ClockIcon size={18} />
                        <span>
                          <strong>Cash at Counter:</strong> Order ahead online and pay with cash when you pick up your drinks at Café Noir.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {related.length > 0 && (
                <div>
                  <div className="cn-section-head">
                    <div>
                      <span className="cn-eyebrow">Keep Exploring</span>
                      <h2 className="cn-section-title">You May Also Like</h2>
                    </div>
                    <Link to="/menu" className="cn-btn cn-btn-outline cn-btn-sm">
                      All Drinks →
                    </Link>
                  </div>
                  <div className="cn-product-grid">
                    {related.map((item) => (
                      <article key={item.id} className="cn-product-card">
                        <Link to={`/products/${item.id}`} className="cn-product-media">
                          {renderMedia(item)}
                        </Link>
                        <div className="cn-product-body">
                          <span className="cn-product-cat">
                            {item.categoryName || "Coffee"}
                          </span>
                          <Link
                            to={`/products/${item.id}`}
                            style={{ textDecoration: "none" }}
                          >
                            <h3 className="cn-product-name">{item.name}</h3>
                          </Link>
                          <div className="cn-product-foot">
                            <span className="cn-product-price">
                              ${Number(item.price).toFixed(2)}
                            </span>
                            <Link
                              to={`/products/${item.id}`}
                              className="cn-btn cn-btn-outline cn-btn-sm"
                            >
                              Details
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </CustomerLayout>
  );
}