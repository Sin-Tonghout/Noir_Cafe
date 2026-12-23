import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import SearchInput from "../components/shared/SearchInput";
import EmptyState from "../components/shared/EmptyState";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import Modal from "../components/shared/Modal";
import { CoffeeIcon } from "../components/shared/Icons";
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

export default function MenuPage() {
  const { addItem } = useCart();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedCat, setSelectedCat] = useState(searchParams.get("category") || "ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const [activeProduct, setActiveProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    Promise.all([api("/categories"), api("/products")])
      .then(([cats, prods]) => {
        if (cancelled) return;
        setCategories(Array.isArray(cats) ? cats.filter((c) => c.active !== false) : []);
        setProducts(Array.isArray(prods) ? prods : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load the menu.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleSelectCategory = (catId) => {
    setSelectedCat(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === "ALL") {
      next.delete("category");
    } else {
      next.set("category", String(catId));
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    handleSelectCategory("ALL");
    setSearch("");
    setSortBy("featured");
    setOnlyAvailable(false);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch =
        selectedCat === "ALL" || String(p.categoryId) === String(selectedCat);
      if (!catMatch) return false;
      if (onlyAvailable && p.available === false) return false;
      if (!q) return true;
      const hay = `${p.name || ""} ${p.description || ""} ${p.categoryName || ""}`.toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name-asc") {
      sorted.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    } else {
      sorted.sort((a, b) => {
        const availDiff = Number(b.available !== false) - Number(a.available !== false);
        if (availDiff !== 0) return availDiff;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
    }
    return sorted;
  }, [products, selectedCat, search, sortBy, onlyAvailable]);

  const handleAdd = (product, qty = 1) => {
    if (product.available === false) return;
    addItem(product, qty);
    toast.success(`${qty} × ${product.name} added to your cart.`, "Added to Cart");
  };

  const openDetails = (product) => {
    setActiveProduct(product);
    setModalQty(1);
  };

  const closeDetails = () => {
    setActiveProduct(null);
    setModalQty(1);
  };

  const hasActiveFilters =
    selectedCat !== "ALL" ||
    Boolean(search.trim()) ||
    sortBy !== "featured" ||
    onlyAvailable;

  return (
    <CustomerLayout>
      <header className="cn-page-header">
        <div className="cn-container">
          <span className="cn-eyebrow">Our Craft</span>
          <h1 className="cn-page-title">Coffee & Menu</h1>
          <p className="cn-muted mb-0">
            Browse freshly brewed favorites, filter by category, and pay with cash at pickup.
          </p>
        </div>
      </header>

      <section className="cn-section">
        <div className="cn-container">
          <div className="cn-menu-toolbar mb-4">
            <div className="cn-filter-pills" role="group" aria-label="Filter by category">
              <button
                type="button"
                className={`cn-filter-pill ${selectedCat === "ALL" ? "cn-filter-pill--active" : ""}`}
                onClick={() => handleSelectCategory("ALL")}
              >
                All ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cn-filter-pill ${
                    String(selectedCat) === String(cat.id) ? "cn-filter-pill--active" : ""
                  }`}
                  onClick={() => handleSelectCategory(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="cn-menu-controls">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search drinks..."
                ariaLabel="Search menu drinks"
              />
              <select
                className="cn-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort menu"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
              <label className="cn-switch mb-0 text-nowrap">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                />
                <span className="cn-switch-track" />
                <span>In stock only</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="cn-alert cn-alert-error d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <span>{error}</span>
              <button
                type="button"
                className="cn-btn cn-btn-outline cn-btn-sm"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <LoadingSpinner label="Loading menu..." />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={<CoffeeIcon size={24} />}
              title="No drinks match your search"
              description="Try another category or clear your filters to view the full menu."
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    className="cn-btn cn-btn-primary cn-btn-sm"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3 small cn-muted">
                <span>
                  Showing <strong>{filteredProducts.length}</strong>{" "}
                  {filteredProducts.length === 1 ? "drink" : "drinks"}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="cn-btn cn-btn-ghost cn-btn-sm"
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="cn-product-grid">
                {filteredProducts.map((product) => {
                  const isAvailable = product.available !== false;
                  const showImg = isUsableImage(product.imageUrl) && !brokenImages[product.id];
                  return (
                    <article key={product.id} className="cn-product-card">
                      <button
                        type="button"
                        onClick={() => openDetails(product)}
                        className="cn-product-media border-0 p-0 w-100 text-start bg-transparent"
                        aria-label={`View details for ${product.name}`}
                        style={{ cursor: "pointer" }}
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
                      </button>

                      <div className="cn-product-body">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                          <span className="cn-product-cat mb-0">
                            {product.categoryName || "Coffee"}
                          </span>
                          <span
                            className={`cn-badge ${
                              isAvailable ? "cn-badge-available" : "cn-badge-unavailable"
                            }`}
                          >
                            {isAvailable ? "Available" : "Sold Out"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openDetails(product)}
                          className="border-0 p-0 bg-transparent text-start"
                          style={{ cursor: "pointer" }}
                        >
                          <h2 className="cn-product-name">{product.name}</h2>
                        </button>
                        <p className="cn-product-desc">
                          {product.description || "Freshly brewed to order at Caf\u00e9 Noir."}
                        </p>
                        <div className="cn-product-foot">
                          <span className="cn-product-price">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <div className="d-flex align-items-center gap-2">
                            <button
                              type="button"
                              className="cn-btn cn-btn-outline cn-btn-sm"
                              onClick={() => openDetails(product)}
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              className="cn-btn cn-btn-primary cn-btn-sm"
                              disabled={!isAvailable}
                              onClick={() => handleAdd(product, 1)}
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
            </>
          )}
        </div>
      </section>

      <Modal
        open={Boolean(activeProduct)}
        onClose={closeDetails}
        title={activeProduct?.name || "Drink Details"}
        size="md"
      >
        {activeProduct && (
          <div className="row g-4 align-items-center">
            <div className="col-sm-5">
              {isUsableImage(activeProduct.imageUrl) && !brokenImages[activeProduct.id] ? (
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  style={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    objectFit: "cover",
                    borderRadius: "var(--cn-radius-md)",
                  }}
                />
              ) : (
                <div
                  className="cn-product-fallback"
                  style={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    borderRadius: "var(--cn-radius-md)",
                  }}
                >
                  <span className="cn-product-fallback-mark">
                    {getInitials(activeProduct.name)}
                  </span>
                  <span className="cn-product-fallback-label">
                    {activeProduct.categoryName || "Coffee"}
                  </span>
                </div>
              )}
            </div>

            <div className="col-sm-7">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="cn-product-cat mb-0">
                  {activeProduct.categoryName || "Coffee"}
                </span>
                <span
                  className={`cn-badge ${
                    activeProduct.available !== false
                      ? "cn-badge-available"
                      : "cn-badge-unavailable"
                  }`}
                >
                  {activeProduct.available !== false ? "Available" : "Sold Out"}
                </span>
              </div>

              <div
                className="fs-4 fw-bold mb-2 cn-tabular"
                style={{ color: "var(--cn-coffee)" }}
              >
                ${Number(activeProduct.price).toFixed(2)}
              </div>

              <p className="cn-muted small mb-4">
                {activeProduct.description || "Freshly brewed to order at Caf\u00e9 Noir."}
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                <div className="d-inline-flex align-items-center border rounded-pill overflow-hidden">
                  <button
                    type="button"
                    className="cn-btn cn-btn-ghost cn-btn-sm rounded-0 px-3"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="px-2 fw-semibold cn-tabular">{modalQty}</span>
                  <button
                    type="button"
                    className="cn-btn cn-btn-ghost cn-btn-sm rounded-0 px-3"
                    onClick={() => setModalQty((q) => Math.min(50, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="cn-btn cn-btn-primary"
                  disabled={activeProduct.available === false}
                  onClick={() => {
                    handleAdd(activeProduct, modalQty);
                    closeDetails();
                  }}
                >
                  Add to Cart · $
                  {(Number(activeProduct.price) * modalQty).toFixed(2)}
                </button>
              </div>

              <p className="small cn-muted mb-0">
                Counter pickup · Pay with cash when you collect your order.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </CustomerLayout>
  );
}