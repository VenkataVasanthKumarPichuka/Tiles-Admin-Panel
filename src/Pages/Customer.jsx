import React, { useEffect, useState, useCallback } from "react";

/* ─── CONFIG ─────────────────────────────────────────────────────────────── */
const BASE_URL = "https://tiles-backend-ecommerce.onrender.com";

// Admin token — pulled from localStorage (set at login)
const getAuthHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
});

/* ─── ICONS ──────────────────────────────────────────────────────────────── */
const Icons = {
  Search: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Users: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Shield: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  TrendingUp: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  Rupee: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Mail: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  Phone: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  Package: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  MapPin: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Star: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  ),
  X: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Ban: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
  ),
  Unlock: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 018 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  ),
  ChevronRight: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  ),
  Refresh: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  Export: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  ),
};

/* ─── HELPERS ────────────────────────────────────────────────────────────── */
const getInitials = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

const AVATAR_COLORS = [
  "bg-indigo-500", "bg-violet-500", "bg-sky-500",
  "bg-emerald-500", "bg-rose-500", "bg-amber-500",
];
const getAvatarColor = (name = "") =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "—";

const fmtCurrency = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN")}`;

/* ─── USER AVATAR ────────────────────────────────────────────────────────── */
function UserAvatar({ name, size = "md" }) {
  const hasName = name && name.trim().length > 0;
  const initials = hasName ? getInitials(name) : null;
  const color = getAvatarColor(name || "");

  const sizeClass = size === "lg"
    ? "w-12 h-12 text-base rounded-xl"
    : "w-9 h-9 text-xs rounded-full";

  return (
    <div className={`${sizeClass} ${color} flex items-center justify-center text-black font-bold flex-shrink-0 shadow-sm ring-2 ring-white`}>
      {hasName ? (
        <span>{initials}</span>
      ) : (
        /* Fallback: silhouette person icon */
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-[55%] h-[55%] opacity-90">
          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
        </svg>
      )}
    </div>
  );
}

/* ─── SKELETON ───────────────────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <td key={i} className="py-4 px-2 sm:px-4">
          <div className="h-4 bg-slate-200 rounded animate-pulse" style={{ width: `${60 + (i * 13) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

function StatCard({ title, value, sub, icon, color }) {
  const colorMap = {
    indigo: { bg: "bg-indigo-50", icon: "bg-indigo-600", text: "text-indigo-600" },
    violet: { bg: "bg-violet-50", icon: "bg-violet-600", text: "text-violet-600" },
    emerald: { bg: "bg-emerald-50", icon: "bg-emerald-600", text: "text-emerald-600" },
    rose: { bg: "bg-rose-50", icon: "bg-rose-600", text: "text-rose-600" },
  };
  const c = colorMap[color] || colorMap.indigo;
  return (
    <div className={`${c.bg} rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4 border border-white shadow-sm`}>
      <div className={`${c.icon} p-2.5 sm:p-3 rounded-xl text-white flex-shrink-0`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-medium text-slate-500">{title}</p>
        <p className={`text-lg sm:text-2xl font-bold ${c.text} truncate`}>{value}</p>
        {sub && <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── STATUS BADGE ───────────────────────────────────────────────────────── */
function StatusBadge({ isBlocked, isVerified }) {
  if (isBlocked)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-red-100 text-red-700">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Blocked
      </span>
    );
  if (isVerified)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-emerald-100 text-emerald-700">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Verified
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-amber-100 text-amber-700">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      Unverified
    </span>
  );
}

/* ─── USER DETAIL MODAL ──────────────────────────────────────────────────── */
function UserDetailModal({ userId, onClose, onBlockToggle }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blocking, setBlocking] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        // GET /api/users/admin/:id
        const res = await fetch(`${BASE_URL}/api/users/admin/${userId}`, {
          headers: getAuthHeader(),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || "Failed to load");
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  const handleBlock = async () => {
    try {
      setBlocking(true);
      // PATCH /api/users/admin/:id/block
      const res = await fetch(`${BASE_URL}/api/users/admin/${userId}/block`, {
        method: "PATCH",
        headers: getAuthHeader(),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      // Update local state
      setData((prev) => ({
        ...prev,
        user: { ...prev.user, isBlocked: json.isBlocked },
      }));
      onBlockToggle && onBlockToggle(userId, json.isBlocked);
    } catch (err) {
      alert(err.message);
    } finally {
      setBlocking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200">

        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 flex items-center justify-between p-4 sm:p-5 z-10">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">Customer Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
            <Icons.X />
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-20 gap-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading profile…</p>
          </div>
        )}

        {error && (
          <div className="p-6 sm:p-8 text-center">
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={onClose} className="mt-4 text-sm text-slate-500 underline">Close</button>
          </div>
        )}

        {data && !loading && (
          <div className="p-4 sm:p-5 space-y-4 sm:space-y-6">
            {/* User header */}
            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <UserAvatar name={data.user.name} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-wrap">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">{data.user.name || "—"}</h3>
                  <StatusBadge isBlocked={data.user.isBlocked} isVerified={data.user.isVerified} />
                </div>
                <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                  <Icons.Mail /> <span className="truncate">{data.user.email || "—"}</span>
                </p>
                {data.user.phone && (
                  <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Icons.Phone /> {data.user.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: "Orders", val: data.user.stats?.totalOrders ?? 0, color: "text-indigo-600" },
                { label: "Total Spent", val: fmtCurrency(data.user.stats?.totalSpent), color: "text-emerald-600" },
                { label: "Reviews", val: data.user.stats?.totalReviews ?? 0, color: "text-violet-600" },
                { label: "Addresses", val: data.user.stats?.savedAddresses ?? 0, color: "text-amber-600" },
              ].map((s) => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-2.5 sm:p-3 text-center border border-slate-100">
                  <p className={`text-base sm:text-xl font-bold ${s.color} truncate`}>{s.val}</p>
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Recent Orders — from GET /api/users/admin/:id → recentOrders */}
            {data.recentOrders?.length > 0 && (
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-700 mb-2 sm:mb-3 flex items-center gap-2">
                  <Icons.Package /> Recent Orders
                </h4>
                <div className="space-y-2">
                  {data.recentOrders.map((order) => (
                    <div key={order._id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 gap-2 sm:gap-0">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          #{order._id?.slice(-6).toUpperCase()}
                        </p>
                        <p className="text-xs text-slate-400">{fmtDate(order.createdAt)}</p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-bold text-slate-900">{fmtCurrency(order.totalAmount)}</p>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          order.orderStatus === "DELIVERED"
                            ? "bg-emerald-100 text-emerald-700"
                            : order.orderStatus === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>{order.orderStatus}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Addresses — from GET /api/users/admin/:id → addresses */}
            {data.addresses?.length > 0 && (
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-700 mb-2 sm:mb-3 flex items-center gap-2">
                  <Icons.MapPin /> Saved Addresses
                </h4>
                <div className="space-y-2">
                  {data.addresses.map((addr) => (
                    <div key={addr._id} className="bg-slate-50 border border-slate-100 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                        <p className="text-sm font-semibold text-slate-800">{addr.fullName}</p>
                        {addr.isDefault && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full w-fit">Default</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {[addr.addressLine, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{addr.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews — from GET /api/users/admin/:id → reviews */}
            {data.reviews?.length > 0 && (
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-700 mb-2 sm:mb-3 flex items-center gap-2">
                  <Icons.Star /> Reviews ({data.reviews.length})
                </h4>
                <div className="space-y-2">
                  {data.reviews.slice(0, 3).map((rev) => (
                    <div key={rev._id} className="bg-slate-50 border border-slate-100 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-slate-600">
                          {rev.product?.name || "Product"}
                        </p>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i} className={`text-xs ${i < rev.rating ? "text-amber-400" : "text-slate-300"}`}>★</span>
                          ))}
                        </div>
                      </div>
                      {rev.comment && <p className="text-xs text-slate-500 line-clamp-2">{rev.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-6 text-xs text-slate-400 border-t border-slate-100 pt-3 sm:pt-4">
              <span>Joined: <span className="font-medium text-slate-600">{fmtDate(data.user.createdAt)}</span></span>
              <span>ID: <span className="font-mono text-slate-600">#{data.user._id?.slice(-8).toUpperCase()}</span></span>
            </div>
          </div>
        )}

        {/* Footer actions */}
        {data && !loading && (
          <div className="sticky bottom-0 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-0 p-4 sm:p-5">
            <button
              onClick={handleBlock}
              disabled={blocking}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                data.user.isBlocked
                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  : "bg-red-100 text-red-700 hover:bg-red-200"
              } disabled:opacity-50`}
            >
              {blocking ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : data.user.isBlocked ? (
                <Icons.Unlock />
              ) : (
                <Icons.Ban />
              )}
              {data.user.isBlocked ? "Unblock User" : "Block User"}
            </button>
            <button onClick={onClose} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-all">
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MAIN PAGE ──────────────────────────────────────────────────────────── */
export default function CustomersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Pagination from API response
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState(""); // "" | "true" | "false"

  const [selectedUserId, setSelectedUserId] = useState(null);

  /* ── Fetch users: GET /api/users/admin/all ──────────────────────────────── */
  const fetchUsers = useCallback(async (pg = 1, searchVal = "", verified = "") => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: pg,
        limit: LIMIT,
        ...(searchVal && { search: searchVal }),
        ...(verified !== "" && { verified }),
      });

      const res = await fetch(`${BASE_URL}/api/users/admin/all?${params}`, {
        headers: getAuthHeader(),
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.message || "Failed to fetch users");

      setUsers(data.users || []);
      setTotal(data.total || 0);
      setTotalPages(data.pages || 1);
      setPage(data.page || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchUsers(1, search, verifiedFilter);
  }, []);

  // Search debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchUsers(1, search, verifiedFilter);
    }, 400);
    return () => clearTimeout(t);
  }, [search, verifiedFilter]);

  /* ── Block toggle callback (update row in place) ────────────────────────── */
  const handleBlockToggle = (userId, isBlocked) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isBlocked } : u))
    );
  };

  /* ── Pagination ─────────────────────────────────────────────────────────── */
  const goToPage = (p) => {
    if (p < 1 || p > totalPages) return;
    fetchUsers(p, search, verifiedFilter);
  };

  /* ── Derived stats from current data ───────────────────────────────────── */
  const verifiedCount = users.filter((u) => u.isVerified).length;
  const blockedCount = users.filter((u) => u.isBlocked).length;
  const totalSpent = users.reduce((sum, u) => sum + (u.totalSpent || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8">

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Customer Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {total.toLocaleString()} registered users · Page {page}/{totalPages}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => fetchUsers(page, search, verifiedFilter)}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs sm:text-sm font-semibold rounded-xl hover:bg-slate-50 transition-all shadow-sm"
            >
              <Icons.Refresh /> <span className="hidden sm:inline">Refresh</span>
            </button>
            <button className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
              <Icons.Export /> <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>

        {/* ── Stats (live from current page data) ──────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <StatCard title="Total Users" value={total.toLocaleString()} sub="all time" icon={<Icons.Users />} color="indigo" />
          <StatCard title="Verified" value={verifiedCount} sub="this page" icon={<Icons.Shield />} color="emerald" />
          <StatCard title="Blocked" value={blockedCount} sub="this page" icon={<Icons.Ban />} color="rose" />
          <StatCard title="Revenue (Page)" value={fmtCurrency(totalSpent)} sub="delivered orders" icon={<Icons.Rupee />} color="violet" />
        </div>

        {/* ── Filters ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="relative flex-1 max-w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 sm:pl-3.5 flex items-center text-slate-400 pointer-events-none">
              <Icons.Search />
            </span>
            <input
              type="text"
              placeholder="Search by name, email or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-sm"
            />
          </div>
          <select
            value={verifiedFilter}
            onChange={(e) => setVerifiedFilter(e.target.value)}
            className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 shadow-sm cursor-pointer"
          >
            <option value="">All Users</option>
            <option value="true">Verified Only</option>
            <option value="false">Unverified Only</option>
          </select>
        </div>

        {/* ── Error banner ─────────────────────────────────────────────────── */}
        {error && (
          <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 rounded-xl px-3 sm:px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-red-700 font-medium">{error}</p>
            <button onClick={() => setError("")} className="text-red-400 hover:text-red-600">
              <Icons.X />
            </button>
          </div>
        )}

        {/* ── Table ────────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Customer", "Email / Phone", "Orders", "Total Spent", "Status", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left py-3 px-2 sm:px-4 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading
                  ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                  : users.length === 0
                  ? (
                    <tr>
                      <td colSpan={7} className="py-12 sm:py-20 text-center">
                        <div className="flex flex-col items-center gap-2 sm:gap-3">
                          <Icons.Users />
                          <p className="text-slate-400 font-medium text-sm">No customers found</p>
                          <p className="text-xs text-slate-400">Try changing your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  )
                  : users.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/80 transition-colors group">

                      {/* Customer */}
                      <td className="py-3 px-2 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <UserAvatar name={user.name} />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate max-w-[100px] sm:max-w-[140px]">
                              {user.name || "—"}
                            </p>
                            <p className="text-[10px] sm:text-xs text-slate-400 font-mono">
                              #{user._id?.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email / Phone */}
                      <td className="py-3 px-2 sm:px-4">
                        <p className="text-xs sm:text-sm text-slate-600 truncate max-w-[120px] sm:max-w-[180px]">{user.email || "—"}</p>
                        {user.phone && <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{user.phone}</p>}
                      </td>

                      {/* Orders */}
                      <td className="py-3 px-2 sm:px-4">
                        <span className="inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-indigo-50 text-indigo-700">
                          {user.totalOrders ?? 0}
                        </span>
                      </td>

                      {/* Total Spent */}
                      <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm font-bold text-slate-800">
                        {fmtCurrency(user.totalSpent)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-2 sm:px-4">
                        <StatusBadge isBlocked={user.isBlocked} isVerified={user.isVerified} />
                      </td>

                      {/* Joined */}
                      <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-slate-500 whitespace-nowrap">
                        {fmtDate(user.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-2 sm:px-4">
                        <button
                          onClick={() => setSelectedUserId(user._id)}
                          className="text-[10px] sm:text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-all border border-transparent hover:border-indigo-100"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ───────────────────────────────────────────────── */}
          {totalPages > 1 && (
            <div className="border-t border-slate-100 px-3 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <p className="text-xs sm:text-sm text-slate-500">
                Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total.toLocaleString()} users
              </p>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1 || loading}
                  className="p-1.5 sm:p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Icons.ChevronLeft />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                  const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                  if (p > totalPages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => goToPage(p)}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                        p === page
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "border border-slate-200 hover:bg-slate-50 text-slate-600"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages || loading}
                  className="p-1.5 sm:p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Icons.ChevronRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Detail Modal ─────────────────────────────────────────────────── */}
      {selectedUserId && (
        <UserDetailModal
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onBlockToggle={handleBlockToggle}
        />
      )}
    </div>
  );
}