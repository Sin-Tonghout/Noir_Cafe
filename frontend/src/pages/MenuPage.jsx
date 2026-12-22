import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CustomerLayout from "../components/customer/CustomerLayout";
import SearchInput from "../components/shared/SearchInput";
import EmptyState from "../components/shared/EmptyState";
import LoadingSpinner from "../components/shared/LoadingSpinner";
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
  const [brokenImages, setBrokenImages] = useState({});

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
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch =
        selectedCat === "ALL" || String(p.categoryId) === String(selectedCat);
      if (!catMatch) return false;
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
  }, [products, selectedCat, search, sortBy]);

  const handleAdd = (product) => {
    if (product.available === false) return;
    addItem(product, 1);
    toast.success(`${product.name} added to your cart.`, "Added to Cart");
  };

  const hasActiveFilters = selectedCat !== "ALL" || Boolean(search.trim()) || sortBy !== "featured";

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
              description="Try another category or clear your search term to view the full menu."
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
                      <Link
                        to={`/products/${product.id}`}
                        className="cn-product-media"
                        aria-label={`View details for ${product.name}`}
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
                        <Link
                          to={`/products/${product.id}`}
                          style={{ textDecoration: "none" }}
                        >
                          <h2 className="cn-product-name">{product.name}</h2>
                        </Link>
                        <p className="cn-product-desc">
                          {product.description || "Freshly brewed to order at Caf\u00e9 Noir."}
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
                              onClick={() => handleAdd(product)}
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
    </CustomerLayout>
  );
}