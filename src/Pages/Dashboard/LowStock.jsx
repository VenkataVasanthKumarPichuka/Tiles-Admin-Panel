import React from "react";
import { AlertTriangle, Package } from "lucide-react";

const BASE = "https://tiles-backend-ecommerce.onrender.com";

const imgUrl = (p) => {
  if (!p) return null;
  if (p.startsWith("http")) return p;
  return `${BASE}${p.startsWith("/") ? "" : "/"}${p}`;
};

// ─── Stock level color ────────────────────────────────────────────────────────
const stockColor = (n) => {
  if (n === 0) return { bg: "#fef2f2", color: "#dc2626", ring: "#fca5a5" };
  if (n <= 3)  return { bg: "#fef2f2", color: "#dc2626", ring: "#fca5a5" };
  if (n <= 7)  return { bg: "#fffbeb", color: "#d97706", ring: "#fde68a" };
  return         { bg: "#fff7ed", color: "#c2410c", ring: "#fed7aa" };
};

function LowStock({ products = [], loading = false }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center">
              <AlertTriangle size={14} className="text-rose-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Low Stock Alert</h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 ml-9">Products needing restock</p>
        </div>
        {!loading && (
          <span style={{
            padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: products.length > 0 ? "#fef2f2" : "#f0fdf4",
            color: products.length > 0 ? "#dc2626" : "#166534",
            border: `1.5px solid ${products.length > 0 ? "#fca5a5" : "#86efac"}`,
          }}>
            {products.length} item{products.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto" style={{ maxHeight: 340 }}>
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <div className="w-10 h-10 rounded-lg bg-slate-200 animate-pulse flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-200 rounded animate-pulse w-3/4" />
                  <div className="h-2.5 bg-slate-100 rounded animate-pulse w-1/2" />
                </div>
                <div className="w-10 h-6 bg-slate-200 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 gap-3 text-slate-400">
            <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
              <Package size={22} className="text-emerald-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-600">All stocked up!</p>
              <p className="text-xs text-slate-400 mt-1">No products below threshold</p>
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {products.map(product => (
              <div key={product._id} className="rounded-xl border border-slate-100 overflow-hidden">
                {/* Product name row */}
                <div className="flex items-center gap-3 px-3 py-2.5 bg-slate-50">
                  {/* Thumbnail */}
                  <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 bg-white flex-shrink-0 flex items-center justify-center">
                    {product.image
                      ? <img src={imgUrl(product.image)} alt={product.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = "none"; }} />
                      : <Package size={16} className="text-slate-300" />
                    }
                  </div>
                  <p className="text-xs font-semibold text-slate-700 flex-1 truncate leading-tight">
                    {product.name}
                  </p>
                </div>

                {/* Low stock variants */}
                <div className="px-3 py-2 space-y-1.5">
                  {product.lowStockVariants?.map(v => {
                    const sc = stockColor(v.stock);
                    return (
                      <div key={v._id} className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-medium text-slate-600">{v.size}</span>
                          <span className="text-xs text-slate-400 ml-1.5">· {v.sku}</span>
                        </div>
                        <span style={{
                          padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700,
                          background: sc.bg, color: sc.color, border: `1px solid ${sc.ring}`,
                          flexShrink: 0,
                        }}>
                          {v.stock === 0 ? "Out of stock" : `${v.stock} left`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LowStock;