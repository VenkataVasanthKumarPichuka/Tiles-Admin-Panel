import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";

// ✅ Format as £
const gbp = (n) => `£${Number(n || 0).toLocaleString("en-GB")}`;

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12,
      padding: "10px 14px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: "#64748b" }}>{label}</p>
      {/* ✅ £ in tooltip */}
      <p style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 700, color: "#4f46e5" }}>
        {gbp(payload[0]?.value)}
      </p>
      {payload[1] && (
        <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
          {payload[1].value} order{payload[1].value !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
};

const SalesChart = ({ data = [], loading = false, days = 7, onDaysChange }) => {
  const totalRevenue = data.reduce((sum, d) => sum + (d.revenue || 0), 0);
  const totalOrders  = data.reduce((sum, d) => sum + (d.orderCount || 0), 0);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <TrendingUp size={16} className="text-indigo-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Sales Overview</h3>
          </div>
          {/* ✅ £ in subtitle */}
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading…"
              : `${gbp(totalRevenue)} · ${totalOrders} orders in last ${days} days`}
          </p>
        </div>

        {/* Days toggle */}
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
          {[7, 30].map(d => (
            <button
              key={d}
              onClick={() => onDaysChange?.(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                days === d
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-72">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-100 border-t-indigo-500" />
              <span className="text-sm font-medium">Loading chart…</span>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-slate-400 font-medium">No revenue data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4f46e5" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}
                dy={8}
              />
              {/* ✅ £ on Y axis */}
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}
                tickFormatter={v => v >= 1000 ? `£${(v / 1000).toFixed(0)}k` : `£${v}`}
                dx={-5}
                width={54}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: "#4f46e5", strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4f46e5"
                strokeWidth={2.5}
                fill="url(#revenueGrad)"
                dot={{ fill: "#4f46e5", stroke: "#fff", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, strokeWidth: 0, fill: "#4f46e5" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default SalesChart;