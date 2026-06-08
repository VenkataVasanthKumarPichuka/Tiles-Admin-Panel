import React from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLORS = {
  Delivered: "#10b981",
  Shipped:   "#3b82f6",
  Confirmed: "#f59e0b",
  Placed:    "#6366f1",
  Cancelled: "#ef4444",
};
const COLOR_LIST = ["#10b981", "#3b82f6", "#f59e0b", "#6366f1", "#ef4444"];

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div style={{
      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10,
      padding: "9px 14px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
        {name}: <span style={{ color: COLORS[name] || "#64748b" }}>{value}</span>
      </p>
    </div>
  );
};

// ─── Custom Legend ────────────────────────────────────────────────────────────
const CustomLegend = ({ payload }) => (
  <div style={{ 
    display: "flex", 
    flexWrap: "wrap", 
    justifyContent: "center", 
    gap: "6px 12px",
    marginTop: -10,
  }}>
    {payload?.map((entry, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ 
          width: 8, 
          height: 8, 
          borderRadius: "50%", 
          background: entry.color, 
          display: "inline-block", 
          flexShrink: 0 
        }} />
        <span style={{ 
          fontSize: 11, 
          color: "#64748b", 
          fontFamily: "'DM Sans', sans-serif", 
          fontWeight: 500 
        }}>
          {entry.value}
        </span>
      </div>
    ))}
  </div>
);

const OrderStatus = ({ data = [], loading = false, total = 0 }) => {
  return (
    <div className="bg-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-sm border border-slate-200 h-full min-h-[320px] sm:min-h-[380px] lg:min-h-[420px]">
      <div className="mb-4 sm:mb-5">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">Orders by Status</h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {loading ? "Loading…" : `${total} orders total`}
        </p>
      </div>

      <div className="w-full h-[240px] sm:h-[280px] lg:h-[320px]">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-6 sm:border-8 border-slate-100 animate-pulse" />
              <span className="text-xs sm:text-sm font-medium">Loading…</span>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-xs sm:text-sm text-slate-400 font-medium">No order data yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius="75%"
                innerRadius="45%"
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[entry.status] || COLOR_LIST[index % COLOR_LIST.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                content={<CustomLegend />} 
                verticalAlign="bottom" 
                height={0}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;