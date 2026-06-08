import React, { useEffect, useState, useCallback } from "react";
import {
  Search, Package, ChevronLeft, ChevronRight, Calendar,
  CreditCard, User, X, ShoppingBag, MapPin, Phone, Mail,
  RefreshCw, CheckCircle2, AlertCircle, Loader2, Truck,
  ClipboardList, Ban, ThumbsUp, Eye, ChevronDown,
} from "lucide-react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const BASE       = "https://tiles-backend-ecommerce.onrender.com";
const ORDERS_API = `${BASE}/api/orders`;

const getToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token")      ||
  localStorage.getItem("authToken")  ||
  localStorage.getItem("accessToken") || "";

const authHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

const gbp = (n) =>
  `£${Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const LIMIT = 15;

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  PLACED: {
    label: "Placed",
    bg: "#f1f5f9", color: "#475569", ring: "#cbd5e1", dot: "#64748b",
    icon: ClipboardList,
    next: ["CONFIRMED", "CANCELLED"],
  },
  CONFIRMED: {
    label: "Confirmed",
    bg: "#fffbeb", color: "#92400e", ring: "#fcd34d", dot: "#f59e0b",
    icon: ThumbsUp,
    next: ["SHIPPED", "CANCELLED"],
  },
  SHIPPED: {
    label: "Shipped",
    bg: "#eff6ff", color: "#1e40af", ring: "#93c5fd", dot: "#3b82f6",
    icon: Truck,
    next: ["DELIVERED", "CANCELLED"],
  },
  DELIVERED: {
    label: "Delivered",
    bg: "#f0fdf4", color: "#166534", ring: "#86efac", dot: "#22c55e",
    icon: CheckCircle2,
    next: [],
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "#fef2f2", color: "#991b1b", ring: "#fca5a5", dot: "#ef4444",
    icon: Ban,
    next: [],
  },
};

const PAYMENT_STATUS_CONFIG = {
  PENDING: { bg: "#fffbeb", color: "#92400e", ring: "#fcd34d", label: "Pending" },
  PAID:    { bg: "#f0fdf4", color: "#166534", ring: "#86efac", label: "Paid"    },
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  const ok = type === "success";
  return (
    <div className={`
      fixed z-[9999] flex items-center gap-2.5 px-5 py-3.5 rounded-2xl max-w-[380px]
      shadow-xl font-medium text-sm animate-[toastIn_0.25s_ease]
      ${ok ? 'bg-green-50 border border-green-300 text-green-700' : 'bg-red-50 border border-red-300 text-red-700'}
      bottom-4 right-4 sm:bottom-6 sm:right-6
    `}>
      {ok ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
      {message}
    </div>
  );
}

// ─── TRACKING NUMBER MODAL ────────────────────────────────────────────────────
function TrackingModal({ orderId, loading, onConfirm, onCancel }) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = () => {
    if (!trackingNumber.trim()) {
      setErr("Tracking number is required.");
      return;
    }
    setErr("");
    onConfirm(orderId, "SHIPPED", trackingNumber.trim());
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onCancel}
        className="absolute inset-0 bg-slate-900/65 backdrop-blur-sm"
      />

      {/* Card */}
      <div className="relative w-full max-w-[420px] bg-white rounded-3xl p-6 sm:p-7 shadow-2xl animate-[modalIn_0.28s_cubic-bezier(0.23,1,0.32,1)_both]">
        {/* Header */}
        <div className="flex items-start justify-between mb-5 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-[13px] bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
              <Truck size={20} className="text-white sm:size-[21px]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Mark as Shipped
              </h3>
              <p className="text-xs sm:text-xs text-slate-400 mt-0.5 sm:mt-1">
                A tracking number is required
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 border-none rounded-lg sm:rounded-[9px] p-1.5 sm:p-2 flex-shrink-0 transition-colors"
          >
            <X size={16} className="text-slate-500" />
          </button>
        </div>

        {/* Input */}
        <div className="mb-1.5">
          <label className="block text-[10px] sm:text-[11px] font-bold text-slate-600 mb-1.5 sm:mb-2 uppercase tracking-wide">
            Tracking Number <span className="text-red-500">*</span>
          </label>
          <input
            autoFocus
            type="text"
            placeholder="e.g. RM123456789GB"
            value={trackingNumber}
            onChange={e => { setTrackingNumber(e.target.value); setErr(""); }}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            className={`
              w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-[11px] text-sm font-medium outline-none transition-colors
              ${err ? 'bg-red-50 border-2 border-red-300' : 'bg-slate-50 border-2 border-slate-200 focus:border-blue-300'}
            `}
          />
          {err ? (
            <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
              <AlertCircle size={12} /> {err}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              This will be saved with the order and emailed to the customer.
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-100 my-4 sm:my-5" />

        {/* Actions */}
        <div className="flex gap-2 sm:gap-2.5">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 h-10 sm:h-11 rounded-xl sm:rounded-[10px] border-2 border-slate-200 bg-white text-slate-600 text-xs sm:text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`
              flex-[2] h-10 sm:h-11 rounded-xl sm:rounded-[10px] border-none text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all
              ${loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:shadow-lg hover:shadow-blue-200 shadow-md shadow-blue-200'}
            `}
          >
            {loading
              ? <><Loader2 size={14} className="animate-spin" /> Updating…</>
              : <><Truck size={14} /> Confirm Shipment</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function StatusBadge({ status, size = "sm" }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PLACED;
  const pad = size === "lg" ? "px-3.5 py-1.5" : "px-2.5 py-1";
  const fs  = size === "lg" ? "text-[13px]" : "text-[11px]";
  return (
    <span className={`
      inline-flex items-center gap-1.5 rounded-full font-semibold border
      ${pad} ${fs}
    `} style={{
      background: cfg.bg,
      color: cfg.color,
      borderColor: cfg.ring,
    }}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color, icon: Icon }) {
  const colors = {
    indigo:  { bg: "from-indigo-500 to-indigo-600", shadow: "shadow-indigo-200" },
    amber:   { bg: "from-amber-500 to-amber-600", shadow: "shadow-amber-200" },
    emerald: { bg: "from-emerald-500 to-emerald-600", shadow: "shadow-emerald-200" },
    rose:    { bg: "from-rose-500 to-rose-600", shadow: "shadow-rose-200" },
    blue:    { bg: "from-blue-500 to-blue-600", shadow: "shadow-blue-200" },
    slate:   { bg: "from-slate-500 to-slate-600", shadow: "shadow-slate-200" },
  };
  const c = colors[color] || colors.indigo;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 sm:gap-3.5 shadow-sm">
      <div className={`
        w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-[12px] flex items-center justify-center flex-shrink-0
        bg-gradient-to-br ${c.bg} ${c.shadow} shadow-lg
      `}>
        <Icon size={18} className="text-white sm:size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs sm:text-xs text-slate-400 font-medium mb-0.5">{label}</p>
        <p className="text-xl sm:text-2xl font-bold text-slate-900">{value}</p>
        {sub && <p className="text-[10px] sm:text-xs text-slate-400 truncate">{sub}</p>}
      </div>
    </div>
  );
}

// ─── STATUS DROPDOWN ─────────────────────────────────────────────────────────
function StatusDropdown({ order, onUpdate, updating }) {
  const [open, setOpen] = useState(false);
  const cfg  = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.PLACED;
  const next = cfg.next || [];

  if (next.length === 0) return <StatusBadge status={order.orderStatus} />;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={updating}
        className={`
          inline-flex items-center gap-1.5 rounded-full text-[11px] font-semibold border-2 transition-opacity
          ${updating ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'}
          px-2.5 py-1
        `}
        style={{
          background: cfg.bg,
          color: cfg.color,
          borderColor: cfg.ring,
        }}
      >
        {updating
          ? <Loader2 size={11} className="animate-spin" />
          : <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
        }
        {cfg.label}
        <ChevronDown size={11} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl min-w-[160px] overflow-hidden z-[101]">
            <div className="px-2.5 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Update Status
            </div>
            {next.map(s => {
              const sc = STATUS_CONFIG[s];
              return (
                <button
                  key={s}
                  onClick={() => { setOpen(false); onUpdate(order._id, s); }}
                  className="flex items-center gap-2 w-full px-3.5 py-2.5 border-none bg-none text-[13px] font-medium text-slate-900 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sc.dot }} />
                  {sc.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── ORDER DETAIL MODAL ───────────────────────────────────────────────────────
function OrderDetailModal({ order, onClose, onUpdateStatus, updatingId }) {
  const imgBase = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return `${BASE}${url.startsWith("/") ? "" : "/"}${url}`;
  };
  const addr = order.addressSnapshot || {};

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-slate-900/55 backdrop-blur-md" />
      <div className="relative w-full max-w-[680px] max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-[modalIn_0.28s_cubic-bezier(0.23,1,0.32,1)_both]">
        {/* Header */}
        <div className="px-5 py-4 sm:px-7 sm:py-6 border-b border-slate-100 bg-slate-50 flex justify-between items-start gap-3">
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-xl sm:rounded-[14px] bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200 flex-shrink-0">
              <ShoppingBag size={20} className="text-white sm:size-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                Order #{order._id.slice(-8).toUpperCase()}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-0.5 sm:mt-1">
                <Calendar size={13} />
                {new Date(order.createdAt).toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            <StatusBadge status={order.orderStatus} size="lg" />
            <button onClick={onClose} className="p-2 bg-slate-100 hover:bg-slate-200 border-none rounded-xl transition-colors">
              <X size={18} className="text-slate-500" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-5 sm:px-7 sm:py-6 overflow-y-auto flex flex-col gap-4 sm:gap-5">
          {/* Customer + Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                  <User size={15} className="text-slate-500" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Customer</span>
              </div>
              <p className="font-semibold text-slate-900 text-sm sm:text-base mb-1">
                {addr.fullName || order.user?.name || "—"}
              </p>
              {order.user?.email && (
                <p className="text-xs sm:text-xs text-slate-500 flex items-center gap-1.5 mb-0.5">
                  <Mail size={11} /> {order.user.email}
                </p>
              )}
              {(addr.phone || order.user?.phone) && (
                <p className="text-xs sm:text-xs text-slate-500 flex items-center gap-1.5">
                  <Phone size={11} /> {addr.phone || order.user.phone}
                </p>
              )}
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                  <CreditCard size={15} className="text-slate-500" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Payment</span>
              </div>
              <p className="font-semibold text-slate-900 text-sm sm:text-base mb-1.5">{order.paymentMethod}</p>
              <div className="flex items-center gap-2">
                {(() => {
                  const pc = PAYMENT_STATUS_CONFIG[order.paymentStatus] || PAYMENT_STATUS_CONFIG.PENDING;
                  return (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border" style={{
                      background: pc.bg,
                      color: pc.color,
                      borderColor: pc.ring,
                    }}>
                      {pc.label}
                    </span>
                  );
                })()}
                <span className="text-sm font-bold text-slate-900">{gbp(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          {(addr.addressLine || addr.city) && (
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                  <MapPin size={15} className="text-slate-500" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Delivery Address</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {addr.addressLine && <>{addr.addressLine}<br /></>}
                {addr.landmark && <span className="text-slate-400">Near {addr.landmark}<br /></span>}
                {[addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
              </p>
            </div>
          )}

          {/* Order Items */}
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 mb-3">
              <Package size={16} className="text-slate-500" /> Items ({order.items?.length || 0})
            </h3>
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {order.items?.map((item, idx) => {
                const thumb = item.product?.images?.find(i => i.isPrimary)?.url || item.product?.images?.[0]?.url;
                return (
                  <div key={idx} className="flex items-center justify-between bg-white border-2 border-slate-200 rounded-2xl p-3 sm:p-4">
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                      <div className="w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-xl sm:rounded-[10px] overflow-hidden border border-slate-200 bg-slate-50 flex-shrink-0 flex items-center justify-center">
                        {thumb
                          ? <img src={imgBase(thumb)} alt={item.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = "none"; }} />
                          : <Package size={20} className="text-slate-400" />
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate mb-1">{item.name}</p>
                        <div className="flex gap-1.5 flex-wrap">
                          {item.size && <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600">{item.size}</span>}
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-600">Qty: {item.quantity}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="font-bold text-sm sm:text-base text-slate-900">{gbp(item.price)}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{gbp(item.price * item.quantity)} total</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grand Total */}
          <div className="flex justify-between items-center py-4 border-t-2 border-dashed border-slate-200">
            <span className="text-sm text-slate-500">Grand Total</span>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900">{gbp(order.totalAmount)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 sm:px-7 sm:py-4 border-t border-slate-100 bg-slate-50 flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="flex gap-2 flex-wrap">
            {(STATUS_CONFIG[order.orderStatus]?.next || []).map(s => {
              const sc       = STATUS_CONFIG[s];
              const isDanger = s === "CANCELLED";
              return (
                <button
                  key={s}
                  onClick={() => onUpdateStatus(order._id, s)}
                  disabled={updatingId === order._id}
                  className={`
                    inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border-2 transition-opacity
                    ${updatingId === order._id ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-80 cursor-pointer'}
                    ${isDanger ? 'bg-red-50 border-red-300 text-red-600' : ''}
                  `}
                  style={!isDanger ? {
                    background: sc.bg,
                    color: sc.color,
                    borderColor: sc.ring,
                  } : {}}
                >
                  {updatingId === order._id
                    ? <Loader2 size={13} className="animate-spin" />
                    : <span className="w-1.5 h-1.5 rounded-full" style={{ background: sc.dot }} />
                  }
                  Mark as {sc.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white border-none text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function AdminOrders() {
  const [orders, setOrders]               = useState([]);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);
  const [activeTab, setActiveTab]         = useState("ALL");
  const [search, setSearch]               = useState("");
  const [page, setPage]                   = useState(1);
  const [total, setTotal]                 = useState(0);
  const [pages, setPages]                 = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId]       = useState(null);
  const [toast, setToast]                 = useState(null);

  const [trackingModal, setTrackingModal] = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });

  // ─── Fetch ─────────────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async (p = 1, status = "ALL") => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: p, limit: LIMIT });
      if (status !== "ALL") params.set("status", status);
      const res  = await fetch(`${ORDERS_API}/admin/all?${params}`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setOrders(data.orders || []);
      setTotal(data.total   || 0);
      setPages(data.pages   || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(1, activeTab); setPage(1); }, [activeTab, fetchOrders]);

  // ─── Core API call ───────────────────────────────────────────────────────
  const handleUpdateStatus = async (orderId, newStatus, trackingNumber = null) => {
    setUpdatingId(orderId);
    setTrackingModal(null);
    try {
      const body = { status: newStatus };
      if (trackingNumber) body.trackingNumber = trackingNumber;

      const res  = await fetch(`${ORDERS_API}/admin/${orderId}/status`, {
        method: "PATCH", headers: authHeaders(), body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      setOrders(prev => prev.map(o =>
        o._id === orderId
          ? {
              ...o,
              orderStatus: newStatus,
              paymentStatus: newStatus === "DELIVERED" ? "PAID" : o.paymentStatus,
              ...(trackingNumber ? { trackingNumber } : {}),
            }
          : o
      ));

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(prev => ({
          ...prev,
          orderStatus: newStatus,
          paymentStatus: newStatus === "DELIVERED" ? "PAID" : prev.paymentStatus,
          ...(trackingNumber ? { trackingNumber } : {}),
        }));
      }

      showToast(`Order marked as ${STATUS_CONFIG[newStatus]?.label}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  // ─── Route clicks ─────────────────────────────────────────────────────────
  const handleStatusClick = (orderId, newStatus) => {
    if (newStatus === "SHIPPED") {
      setTrackingModal({ orderId });
    } else {
      handleUpdateStatus(orderId, newStatus);
    }
  };

  // ─── Search ─────────────────────────────────────────────────────────────────
  const filteredOrders = orders.filter(o => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o._id.toLowerCase().includes(q) ||
      (o.user?.email || "").toLowerCase().includes(q) ||
      (o.addressSnapshot?.fullName || "").toLowerCase().includes(q) ||
      (o.addressSnapshot?.phone || "").toLowerCase().includes(q)
    );
  });

  // ─── Stats ──────────────────────────────────────────────────────────────────
  const stats = [
    { label: "Total Orders", value: total,                                                    sub: "All time",              color: "indigo",  icon: ShoppingBag   },
    { label: "Placed",       value: orders.filter(o => o.orderStatus === "PLACED").length,    sub: "Awaiting confirmation", color: "slate",   icon: ClipboardList },
    { label: "Shipped",      value: orders.filter(o => o.orderStatus === "SHIPPED").length,   sub: "In transit",            color: "blue",    icon: Truck         },
    { label: "Delivered",    value: orders.filter(o => o.orderStatus === "DELIVERED").length, sub: "Completed",             color: "emerald", icon: CheckCircle2  },
  ];

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        @keyframes modalIn { from { opacity:0; transform:translateY(24px) scale(.97); } to { opacity:1; transform:none; } }
        .order-row:hover td { background: #f8fafc !important; }
        button:disabled { opacity: 0.5; cursor: not-allowed !important; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {trackingModal && (
        <TrackingModal
          orderId={trackingModal.orderId}
          loading={updatingId === trackingModal.orderId}
          onConfirm={handleUpdateStatus}
          onCancel={() => setTrackingModal(null)}
        />
      )}

      {/* NAV */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between h-14 sm:h-16">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Orders</h1>
            <p className="text-xs text-slate-400 hidden sm:block">{total} order{total !== 1 ? "s" : ""} total</p>
          </div>
          <button
            onClick={() => fetchOrders(page, activeTab)}
            className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex flex-col gap-4 sm:gap-5">
        {/* STAT CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 sm:p-4 flex items-center gap-2.5 text-red-700 text-xs sm:text-sm">
            <AlertCircle size={16} />
            <span className="flex-1"><strong>Failed to load orders:</strong> {error}</span>
            <button onClick={() => fetchOrders(page, activeTab)} className="bg-none border-none text-red-700 font-bold underline cursor-pointer">Retry</button>
          </div>
        )}

        {/* FILTERS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3">
          <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1 lg:pb-0">
            {["ALL", "PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map(tab => {
              const cfg      = STATUS_CONFIG[tab];
              const count    = tab === "ALL" ? total : orders.filter(o => o.orderStatus === tab).length;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-xs font-semibold border-none whitespace-nowrap flex items-center gap-1.5 transition-all
                    ${isActive ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-50'}
                  `}
                >
                  {cfg && !isActive && <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />}
                  {tab === "ALL" ? "All Orders" : cfg?.label || tab}
                  <span className={`
                    px-1.5 py-0.5 rounded-full text-[10px] font-bold
                    ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}
                  `}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search order ID, customer, phone…"
              className="w-full pl-9 pr-8 py-2.5 border-2 border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-300 transition-colors"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-none border-none cursor-pointer text-slate-400 hover:text-slate-600 flex">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 gap-3.5 text-slate-400">
              <Loader2 size={32} className="animate-spin" />
              <span className="text-sm font-medium">Loading orders…</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 sm:py-20">
              <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag size={28} className="text-slate-400 sm:size-8" />
              </div>
              <p className="text-base font-semibold text-slate-900 mb-1.5">No orders found</p>
              <p className="text-xs sm:text-sm text-slate-400">
                {error ? "Check the error above" : "Try a different filter or search term"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-200">
                    {["Order ID", "Customer", "Items", "Date", "Total", "Payment", "Status", "Actions"].map((h, i) => (
                      <th key={i} className={`
                        px-3 py-3 sm:px-4 sm:py-3.5 text-left text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap
                        ${i === 7 ? 'text-right' : ''}
                        ${i === 0 ? 'hidden sm:table-cell' : ''}
                        ${i === 3 ? 'hidden md:table-cell' : ''}
                        ${i === 5 ? 'hidden lg:table-cell' : ''}
                      `}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => {
                    const addr = order.addressSnapshot || {};
                    const pc   = PAYMENT_STATUS_CONFIG[order.paymentStatus] || PAYMENT_STATUS_CONFIG.PENDING;
                    return (
                      <tr key={order._id} className="order-row border-b border-slate-100 transition-colors">
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap hidden sm:table-cell">
                          <span className="font-mono text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                            #{order._id.slice(-8).toUpperCase()}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 sm:gap-2.5">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center flex-shrink-0">
                              <User size={14} className="text-indigo-600 sm:size-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
                                {addr.fullName || order.user?.name || "Guest"}
                              </p>
                              <p className="text-[10px] sm:text-xs text-slate-400 truncate hidden sm:block">
                                {order.user?.email || addr.phone || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-slate-600 font-medium">
                            <Package size={14} className="text-slate-400" />
                            {order.items?.length || 0}
                            <span className="hidden sm:inline">item{order.items?.length !== 1 ? "s" : ""}</span>
                          </span>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap hidden md:table-cell">
                          <div className="flex items-center gap-1 text-xs sm:text-sm text-slate-600">
                            <Calendar size={13} className="text-slate-400" />
                            {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(order.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap">
                          <span className="font-bold text-sm sm:text-base text-slate-900">{gbp(order.totalAmount)}</span>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap hidden lg:table-cell">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold text-slate-600">{order.paymentMethod}</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border inline-block w-fit" style={{
                              background: pc.bg,
                              color: pc.color,
                              borderColor: pc.ring,
                            }}>
                              {pc.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap">
                          <StatusDropdown order={order} onUpdate={handleStatusClick} updating={updatingId === order._id} />
                        </td>
                        <td className="px-3 py-3.5 sm:px-4 sm:py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-[9px] bg-blue-50 text-blue-600 border-none text-xs font-semibold hover:bg-blue-100 transition-colors"
                          >
                            <Eye size={13} /> <span className="hidden sm:inline">View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {!loading && filteredOrders.length > 0 && (
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs sm:text-sm text-slate-500 order-2 sm:order-1">
                Page <strong className="text-slate-900">{page}</strong> of <strong className="text-slate-900">{pages}</strong>
                &nbsp;·&nbsp;<strong className="text-slate-900">{total}</strong> total
              </span>
              <div className="flex gap-1.5 order-1 sm:order-2">
                <button
                  onClick={() => { const p = Math.max(1, page - 1); setPage(p); fetchOrders(p, activeTab); }}
                  disabled={page <= 1}
                  className="w-9 h-9 sm:w-9 sm:h-9 rounded-lg sm:rounded-[9px] border border-slate-200 bg-white text-slate-500 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: pages }, (_, i) => i + 1)
                  .filter(p => pages <= 5 || p === 1 || p === pages || Math.abs(p - page) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "…" ? (
                      <span key={`d${idx}`} className="w-9 h-9 flex items-center justify-center text-slate-400 text-sm">…</span>
                    ) : (
                      <button
                        key={item}
                        onClick={() => { setPage(item); fetchOrders(item, activeTab); }}
                        className={`
                          w-9 h-9 rounded-lg sm:rounded-[9px] text-sm font-semibold transition-colors
                          ${page === item ? 'bg-indigo-600 text-white border-none' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}
                        `}
                      >
                        {item}
                      </button>
                    )
                  )
                }
                <button
                  onClick={() => { const p = Math.min(pages, page + 1); setPage(p); fetchOrders(p, activeTab); }}
                  disabled={page >= pages}
                  className="w-9 h-9 sm:w-9 sm:h-9 rounded-lg sm:rounded-[9px] border border-slate-200 bg-white text-slate-500 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={handleStatusClick}
          updatingId={updatingId}
        />
      )}
    </div>
  );
}