import React from "react";
import { User, Calendar, Package } from "lucide-react";

// ✅ Format as £ GBP
const gbp = (n) => `£${Number(n || 0).toLocaleString("en-GB")}`;

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    PLACED:    { bg: "#f1f5f9", color: "#475569", ring: "#cbd5e1", dot: "#64748b",  label: "Placed"    },
    CONFIRMED: { bg: "#fffbeb", color: "#92400e", ring: "#fcd34d", dot: "#f59e0b",  label: "Confirmed" },
    SHIPPED:   { bg: "#eff6ff", color: "#1e40af", ring: "#93c5fd", dot: "#3b82f6",  label: "Shipped"   },
    DELIVERED: { bg: "#f0fdf4", color: "#166534", ring: "#86efac", dot: "#22c55e",  label: "Delivered" },
    CANCELLED: { bg: "#fef2f2", color: "#991b1b", ring: "#fca5a5", dot: "#ef4444",  label: "Cancelled" },
  };
  const s = map[status] || map.PLACED;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: s.bg, color: s.color, border: `1.5px solid ${s.ring}`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
      {s.label}
    </span>
  );
}

// ─── Skeleton Row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[80, 120, 90, 80, 60, 40].map((w, i) => (
        <td key={i} className="py-4 px-6">
          <div className="h-3.5 bg-slate-100 rounded animate-pulse" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

// ─── Mobile Order Card ─────────────────────────────────────────────────────────
function MobileOrderCard({ order }) {
  const customerName    = order.addressSnapshot?.fullName || order.user?.name || "Guest";
  const customerContact = order.user?.email || order.addressSnapshot?.phone || "—";

  return (
    <div className="bg-white border-b border-slate-100 p-4 last:border-b-0">
      {/* Header: Order ID + Status */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg text-xs border border-slate-200">
          #{order._id.slice(-8).toUpperCase()}
        </span>
        <StatusBadge status={order.orderStatus} />
      </div>

      {/* Customer Info */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0">
          <User size={16} className="text-indigo-500" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-slate-900 text-sm truncate">{customerName}</p>
          <p className="text-xs text-slate-400 truncate">{customerContact}</p>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-3 gap-3 text-sm">
        <div>
          <p className="text-xs text-slate-400 mb-1">Amount</p>
          <p className="font-bold text-slate-900">{gbp(order.totalAmount)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Items</p>
          <p className="font-medium text-slate-600 flex items-center gap-1">
            <Package size={13} className="text-slate-400" />
            {order.items?.length || 0}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Date</p>
          <p className="text-slate-600 text-xs flex items-center gap-1">
            <Calendar size={12} className="text-slate-400" />
            {new Date(order.createdAt).toLocaleDateString("en-GB", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
function RecentOrdersTable({ orders = [], loading = false }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Recent Orders</h3>
          <p className="text-sm text-slate-500 mt-0.5">Latest 5 customer transactions</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-semibold">
          <Package size={12} /> {loading ? "…" : orders.length} orders
        </span>
      </div>

      {/* Desktop Table - Hidden on small screens */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm table-fixed">
          <colgroup>
            <col className="w-[15%]" />
            <col className="w-[25%]" />
            <col className="w-[15%]" />
            <col className="w-[12%]" />
            <col className="w-[18%]" />
            <col className="w-[15%]" />
          </colgroup>
          <thead className="bg-slate-50/80 border-b border-slate-200">
            <tr>
              {["Order ID", "Customer", "Amount", "Items", "Status", "Date"].map(h => (
                <th key={h} className="text-left py-3.5 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                      <Package size={24} className="text-slate-300" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">No orders yet</p>
                  </div>
                </td>
              </tr>
            ) : (
              orders.map(order => {
                const customerName    = order.addressSnapshot?.fullName || order.user?.name || "Guest";
                const customerContact = order.user?.email || order.addressSnapshot?.phone || "—";

                return (
                  <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">

                    {/* Order ID */}
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="font-mono font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg text-xs border border-slate-200">
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                          <User size={14} className="text-indigo-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-sm leading-tight truncate">{customerName}</p>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{customerContact}</p>
                        </div>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="font-bold text-slate-900">
                        {gbp(order.totalAmount)}
                      </span>
                    </td>

                    {/* Items */}
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 font-medium">
                        <Package size={13} className="text-slate-400" />
                        {order.items?.length || 0}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6 whitespace-nowrap">
                      <StatusBadge status={order.orderStatus} />
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                        <Calendar size={12} className="text-slate-400" />
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric", month: "short", year: "numeric",
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View - Cards instead of table */}
      <div className="md:hidden">
        {loading ? (
          <div className="p-4 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <div className="h-4 bg-slate-100 rounded w-24 animate-pulse" />
                  <div className="h-4 bg-slate-100 rounded w-20 animate-pulse" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-32 animate-pulse" />
                    <div className="h-3 bg-slate-100 rounded w-24 animate-pulse" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="h-4 bg-slate-100 rounded animate-pulse" />
                  <div className="h-4 bg-slate-100 rounded animate-pulse" />
                  <div className="h-4 bg-slate-100 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center gap-3 text-slate-400">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <Package size={24} className="text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-500">No orders yet</p>
            </div>
          </div>
        ) : (
          orders.map(order => <MobileOrderCard key={order._id} order={order} />)
        )}
      </div>
    </div>
  );
}

export default RecentOrdersTable;