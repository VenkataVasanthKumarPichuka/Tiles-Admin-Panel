import { useState, useEffect, useCallback } from "react";
import StatsCard         from "./StatsCard";
import SalesChart        from "./SalesChart";
import OrderStatus       from "./OrderStatus";
import RecentOrdersTable from "./RecentOrders";
import LowStock          from "./LowStock";
import { FaPoundSign, FaShoppingCart, FaUsers, FaExclamationTriangle } from "react-icons/fa";
import { RefreshCw, AlertCircle } from "lucide-react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const BASE = "https://tiles-backend-ecommerce.onrender.com";

const getToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token")      ||
  localStorage.getItem("authToken")  ||
  localStorage.getItem("accessToken") || "";

const authHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

// ✅ Format a number as £ GBP
const gbp = (n) => `£${Number(n || 0).toLocaleString("en-GB")}`;

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard() {
  const [stats,        setStats]        = useState(null);
  const [chartData,    setChartData]    = useState([]);
  const [lowStock,     setLowStock]     = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [chartDays,    setChartDays]    = useState(7);

  const [loadingStats,  setLoadingStats]  = useState(true);
  const [loadingChart,  setLoadingChart]  = useState(true);
  const [loadingStock,  setLoadingStock]  = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error,         setError]         = useState(null);
  const [lastUpdated,   setLastUpdated]   = useState(null);

  // ─── Fetch stats ───────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res  = await fetch(`${BASE}/api/admin/dashboard/stats`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setStats(data.stats);
    } catch (err) {
      console.error("Stats error:", err.message);
      setError(err.message);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // ─── Fetch chart ───────────────────────────────────────────────────────────
  const fetchChart = useCallback(async (days = 7) => {
    setLoadingChart(true);
    try {
      const res  = await fetch(`${BASE}/api/admin/dashboard/revenue?days=${days}`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      const formatted = (data.chartData || []).map(d => ({
        ...d,
        date: new Date(d.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      }));
      setChartData(formatted);
    } catch (err) {
      console.error("Chart error:", err.message);
    } finally {
      setLoadingChart(false);
    }
  }, []);

  // ─── Fetch low stock ───────────────────────────────────────────────────────
  const fetchLowStock = useCallback(async () => {
    setLoadingStock(true);
    try {
      const res  = await fetch(`${BASE}/api/admin/dashboard/low-stock?threshold=10`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setLowStock(data.products || []);
    } catch (err) {
      console.error("Low stock error:", err.message);
    } finally {
      setLoadingStock(false);
    }
  }, []);

  // ─── Fetch recent orders ───────────────────────────────────────────────────
  const fetchRecentOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res  = await fetch(`${BASE}/api/orders/admin/all?page=1&limit=5`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setRecentOrders(data.orders || []);
    } catch (err) {
      console.error("Recent orders error:", err.message);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // ─── Fetch all ─────────────────────────────────────────────────────────────
  const fetchAll = useCallback(() => {
    setError(null);
    Promise.all([fetchStats(), fetchChart(chartDays), fetchLowStock(), fetchRecentOrders()])
      .then(() => setLastUpdated(new Date()));
  }, [fetchStats, fetchChart, fetchLowStock, fetchRecentOrders, chartDays]);

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { fetchChart(chartDays); }, [chartDays]);

  // ─── Pie data ──────────────────────────────────────────────────────────────
  const orderStatusData = stats ? [
    { status: "Delivered", value: stats.orders.delivered || 0 },
    { status: "Shipped",   value: stats.orders.shipped   || 0 },
    { status: "Confirmed", value: stats.orders.confirmed || 0 },
    { status: "Placed",    value: stats.orders.placed    || 0 },
    { status: "Cancelled", value: stats.orders.cancelled || 0 },
  ].filter(d => d.value > 0) : [];

  const isLoading = loadingStats;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1 text-sm sm:text-base">
              {lastUpdated
                ? `Last updated ${lastUpdated.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`
                : "Overview of your store performance"}
            </p>
          </div>
          <button
            onClick={fetchAll}
            disabled={isLoading}
            className="inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm disabled:opacity-50 w-full sm:w-auto"
          >
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 px-4 sm:px-5 py-4 rounded-2xl text-sm">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5 sm:mt-0" />
            <span className="flex-1"><strong>Failed to load data:</strong> {error}</span>
            <button onClick={fetchAll} className="underline font-semibold hover:text-rose-900 mt-2 sm:mt-0">Retry</button>
          </div>
        )}

        {/* ✅ Stat Cards — all £ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
          <StatsCard
            title="Total Revenue"
            value={stats ? gbp(stats.revenue.total) : "—"}
            sub={stats ? `${gbp(stats.revenue.thisMonth)} this month` : ""}
            icon={<FaPoundSign />}
            bgColor="bg-white"
            isLoading={loadingStats}
            trend={stats ? `${gbp(stats.revenue.today)} today` : null}
            trendColor="text-emerald-600"
          />
          <StatsCard
            title="Total Orders"
            value={stats?.orders.total ?? "—"}
            sub={stats ? `${stats.orders.placed} awaiting` : ""}
            icon={<FaShoppingCart />}
            bgColor="bg-white"
            isLoading={loadingStats}
            trend={stats ? `${stats.orders.today} today` : null}
            trendColor="text-blue-600"
          />
          <StatsCard
            title="Total Users"
            value={stats?.users.total ?? "—"}
            sub={stats ? `${stats.users.verified} verified` : ""}
            icon={<FaUsers />}
            bgColor="bg-white"
            isLoading={loadingStats}
            trend={stats ? `+${stats.users.newThisMonth} this month` : null}
            trendColor="text-indigo-600"
          />
          <StatsCard
            title="Low Stock Items"
            value={loadingStock ? "—" : lowStock.length}
            sub="Products need restocking"
            icon={<FaExclamationTriangle className="text-rose-500" />}
            bgColor="bg-white"
            isLoading={loadingStats}
            trend={lowStock.length > 0 ? "Action needed" : "All good!"}
            trendColor={lowStock.length > 0 ? "text-rose-600" : "text-emerald-600"}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8">
          <div className="xl:col-span-2">
            <SalesChart
              data={chartData}
              loading={loadingChart}
              days={chartDays}
              onDaysChange={setChartDays}
            />
          </div>
          <div className="xl:col-span-1">
            <OrderStatus
              data={orderStatusData}
              loading={loadingStats}
              total={stats?.orders.total || 0}
            />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8">
          <div className="xl:col-span-2">
            <RecentOrdersTable orders={recentOrders} loading={loadingOrders} />
          </div>
          <div className="xl:col-span-1">
            <LowStock products={lowStock} loading={loadingStock} />
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;