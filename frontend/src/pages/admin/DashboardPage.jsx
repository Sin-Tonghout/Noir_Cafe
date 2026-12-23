import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../../api/client";
import AdminLayout from "../../components/admin/AdminLayout";
import OrderTimer from "../../components/shared/OrderTimer";
import "../../styles/cafeNoirDashboard.css";

const CHART_PERIODS = ["Daily", "Weekly", "Monthly"];

const PRODUCT_ICONS = [
  "bi-cup-hot-fill",
  "bi-cup-straw",
  "bi-stars",
  "bi-snow",
  "bi-cup",
];

function buildSalesSeries(orders, period) {
  const valid = orders.filter((o) => o.status !== "CANCELLED" && o.createdAt);

  if (period === "Daily") {
    const hours = [8, 10, 12, 14, 16, 18, 20];
    const buckets = hours.map((h) => ({
      hour: h,
      name: h === 12 ? "12 PM" : h > 12 ? `${h - 12} PM` : `${h} AM`,
      revenue: 0,
    }));
    const today = new Date().toDateString();
    valid.forEach((o) => {
      const d = new Date(o.createdAt);
      if (d.toDateString() !== today) return;
      const h = d.getHours();
      let idx = 0;
      for (let i = 0; i < hours.length; i += 1) {
        if (h >= hours[i]) idx = i;
      }
      buckets[idx].revenue += Number(o.totalAmount || 0);
    });
    return buckets.map(({ name, revenue }) => ({
      name,
      revenue: Number(revenue.toFixed(2)),
    }));
  }

  if (period === "Weekly") {
    const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push({
        key: d.toISOString().slice(0, 10),
        name: labels[d.getDay()],
        revenue: 0,
      });
    }
    const map = Object.fromEntries(days.map((d) => [d.key, d]));
    valid.forEach((o) => {
      const key = String(o.createdAt).slice(0, 10);
      if (map[key]) map[key].revenue += Number(o.totalAmount || 0);
    });
    return days.map(({ name, revenue }) => ({
      name,
      revenue: Number(revenue.toFixed(2)),
    }));
  }

  // Monthly (last 6 months)
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      key,
      name: monthNames[d.getMonth()],
      revenue: 0,
    });
  }
  const map = Object.fromEntries(months.map((m) => [m.key, m]));
  valid.forEach((o) => {
    const key = String(o.createdAt).slice(0, 7);
    if (map[key]) map[key].revenue += Number(o.totalAmount || 0);
  });
  return months.map(({ name, revenue }) => ({
    name,
    revenue: Number(revenue.toFixed(2)),
  }));
}

function buildPopularProducts(orders) {
  const stats = {};
  orders
    .filter((o) => o.status !== "CANCELLED")
    .forEach((o) => {
      (o.items || []).forEach((item) => {
        const name = item.productName || "Unknown";
        if (!stats[name]) {
          stats[name] = { name, sold: 0, revenue: 0 };
        }
        const qty = Number(item.quantity || 0);
        const sub = item.subtotal != null ? Number(item.subtotal) : Number(item.unitPrice || 0) * qty;
        stats[name].sold += qty;
        stats[name].revenue += sub;
      });
    });

  return Object.values(stats)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5)
    .map((p, idx) => ({
      ...p,
      revenue: `$${p.revenue.toFixed(2)}`,
      icon: PRODUCT_ICONS[idx % PRODUCT_ICONS.length],
    }));
}

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [chartPeriod, setChartPeriod] = useState("Weekly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api("/dashboard/summary"),
      api("/dashboard/recent-orders"),
      api("/orders"),
    ])
      .then(([s, r, all]) => {
        setSummary(s || {});
        setRecentOrders(Array.isArray(r) ? r : []);
        setAllOrders(Array.isArray(all) ? all : []);
      })
      .catch((e) => setError(e.message || "Failed to load dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const kpis = useMemo(
    () => [
      {
        label: "Total Revenue",
        value: `$${Number(summary?.totalSales || 0).toFixed(2)}`,
        icon: "bi-currency-dollar",
        hero: true,
      },
      {
        label: "Total Orders",
        value: String(summary?.totalOrders ?? 0),
        icon: "bi-receipt",
      },
      {
        label: "Customers",
        value: String(summary?.totalCustomers ?? 0),
        icon: "bi-people",
      },
      {
        label: "Products",
        value: String(summary?.totalProducts ?? 0),
        icon: "bi-cup-hot",
      },
    ],
    [summary]
  );

  const orderChartData = useMemo(
    () => [
      { name: "Completed", value: summary?.completedOrders ?? 0, color: "#6F4E37" },
      { name: "Confirmed", value: summary?.confirmedOrders ?? 0, color: "#C68B59" },
      { name: "Pending", value: summary?.pendingOrders ?? 0, color: "#E3B98E" },
      { name: "Preparing", value: summary?.preparingOrders ?? 0, color: "#8B5E3C" },
      { name: "Ready", value: summary?.readyOrders ?? 0, color: "#4D8B68" },
      { name: "Cancelled", value: summary?.cancelledOrders ?? 0, color: "#C96A6A" },
    ],
    [summary]
  );

  const chartData = useMemo(
    () => buildSalesSeries(allOrders, chartPeriod),
    [allOrders, chartPeriod]
  );

  const popularProducts = useMemo(
    () => buildPopularProducts(allOrders),
    [allOrders]
  );

  const totalOrderCount =
    summary?.totalOrders ?? orderChartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <AdminLayout title="Dashboard">
      {error && (
        <div className="alert alert-danger small rounded-3 d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-pill"
            onClick={loadDashboard}
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 Focal KPI Cards — Live Data */}
      <div className="row g-4 mb-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="col-12 col-sm-6 col-xl-3">
            <div className={`cnd-card cnd-kpi-card h-100 ${kpi.hero ? "cnd-kpi-hero" : "cnd-kpi-accent"}`}>
              {loading ? (
                <div className="d-grid gap-3">
                  <div className="cnd-skeleton" style={{ height: 12, width: "40%" }} />
                  <div className="cnd-skeleton" style={{ height: 42, width: "70%" }} />
                </div>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="cnd-kpi-label">{kpi.label}</span>
                    <div className="cnd-kpi-icon">
                      <i className={`bi ${kpi.icon}`} />
                    </div>
                  </div>
                  <div className="cnd-kpi-value">{kpi.value}</div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Graph (Live) + Orders Donut Graph (Live) */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-8">
          <div className="cnd-card h-100">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <h3 className="h5 fw-bold mb-0">Revenue</h3>
              <div className="cnd-pill-group">
                {CHART_PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`cnd-pill-btn ${chartPeriod === p ? "active" : ""}`}
                    onClick={() => setChartPeriod(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cndRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--cnd-chart-fill)" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="var(--cnd-chart-fill)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--cnd-chart-grid)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--cnd-chart-tick)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="var(--cnd-chart-tick)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--cnd-surface)",
                      borderColor: "var(--cnd-border)",
                      borderRadius: 12,
                      color: "var(--cnd-text)",
                    }}
                    formatter={(val) => [`$${Number(val).toFixed(2)}`, "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--cnd-chart-stroke)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#cndRevenueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Orders Donut Graph — Live Status Counts */}
        <div className="col-12 col-xl-4">
          <div className="cnd-card h-100 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h3 className="h5 fw-bold mb-0">Orders</h3>
              <span className="small fw-medium" style={{ color: "var(--cnd-text-muted)" }}>
                {totalOrderCount} total
              </span>
            </div>

            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={orderChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {orderChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--cnd-surface)",
                      borderColor: "var(--cnd-border)",
                      borderRadius: 12,
                      color: "var(--cnd-text)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="cnd-donut-legend mt-auto">
              {orderChartData.map((item) => (
                <div key={item.name} className="d-flex align-items-center justify-content-between small">
                  <span className="d-flex align-items-center gap-2 text-truncate" style={{ color: "var(--cnd-text-muted)" }}>
                    <span className="cnd-legend-dot" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="fw-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders (Live) + Popular Products (Live) */}
      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <div className="cnd-card p-0 overflow-hidden h-100">
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom" style={{ borderColor: "var(--cnd-border)" }}>
              <h3 className="h5 fw-bold mb-0">Recent Orders</h3>
              <Link
                to="/admin/orders"
                className="small fw-semibold text-decoration-none"
                style={{ color: "var(--cnd-caramel)" }}
              >
                View All <i className="bi bi-arrow-right ms-1" />
              </Link>
            </div>
            <div className="table-responsive">
              <table className="cnd-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Wait Time</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 6 }).map((__, j) => (
                          <td key={j}>
                            <div className="cnd-skeleton" style={{ height: 14, width: "75%" }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4" style={{ color: "var(--cnd-text-muted)" }}>
                        No recent orders.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-semibold">#{o.id}</td>
                        <td>
                          {o.customerName || "-"}
                          <div className="small" style={{ color: "var(--cnd-text-muted)" }}>{o.customerEmail}</div>
                        </td>
                        <td className="small" style={{ color: "var(--cnd-text-muted)" }}>
                          {(o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join(", ") || "-"}
                        </td>
                        <td className="fw-semibold">${Number(o.totalAmount || 0).toFixed(2)}</td>
                        <td>
                          <span className={`cnd-badge cnd-badge-${String(o.status || "").toLowerCase()}`}>
                            {o.status}
                          </span>
                        </td>
                        <td>
                          <OrderTimer createdAt={o.createdAt} status={o.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="cnd-card h-100">
            <h3 className="h5 fw-bold mb-4">Popular Products</h3>
            {loading ? (
              <div className="d-grid gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="cnd-skeleton" style={{ height: 42, width: "100%" }} />
                ))}
              </div>
            ) : popularProducts.length === 0 ? (
              <div className="text-center py-4 small" style={{ color: "var(--cnd-text-muted)" }}>
                No sales data yet.
              </div>
            ) : (
              <div className="d-grid gap-3">
                {popularProducts.map((p) => (
                  <div key={p.name} className="d-flex align-items-center gap-3">
                    <div className="cnd-product-thumb">
                      <i className={`bi ${p.icon}`} />
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold text-truncate">{p.name}</div>
                      <div className="small" style={{ color: "var(--cnd-text-muted)" }}>
                        {p.sold} sold
                      </div>
                    </div>
                    <div className="fw-medium" style={{ color: "var(--cnd-coffee)" }}>
                      {p.revenue}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}