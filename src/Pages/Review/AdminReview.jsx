import React, { useEffect, useState, useMemo } from "react";
import { getAllReviews, deleteReview } from "@/Services/reviewsService";
import {
  Search, Star, Trash2, ChevronLeft, ChevronRight,
  MessageSquare, TrendingUp, Calendar, X, Eye,
  AlertTriangle, Package, RefreshCw,
} from "lucide-react";

// ─── Star Rating ───────────────────────────────────────────────
function StarRating({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-slate-200 text-slate-200"
          }
        />
      ))}
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }) {
  const colorMap = {
    indigo:  "from-indigo-500 to-indigo-600 shadow-indigo-200",
    amber:   "from-amber-500 to-amber-600 shadow-amber-200",
    emerald: "from-emerald-500 to-emerald-600 shadow-emerald-200",
    rose:    "from-rose-500 to-rose-600 shadow-rose-200",
  };
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3 sm:p-4 lg:p-5 flex items-center gap-2 sm:gap-3 lg:gap-4 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className={`w-10 h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br ${colorMap[color]} shadow-lg flex items-center justify-center flex-shrink-0`}>
        <Icon size={18} className="text-white sm:size-5 lg:size-[22px]" />
      </div>
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-medium text-slate-500 truncate">{label}</p>
        <p className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900">{value}</p>
        {sub && <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────
const AdminReviews = () => {
  const [reviews, setReviews]               = useState([]);
  const [page, setPage]                     = useState(1);
  const [pages, setPages]                   = useState(1);
  const [total, setTotal]                   = useState(0);
  const [loading, setLoading]               = useState(false);
  const [search, setSearch]                 = useState("");
  const [ratingFilter, setRatingFilter]     = useState("ALL");
  const [deleteId, setDeleteId]             = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [error, setError]                   = useState(null);

  // ── Try common token key names your app might use ──────────
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    null;

  // ─── Fetch ─────────────────────────────────────────────────
  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("🔑 Token:", token ? token.slice(0, 40) + "..." : "NULL – not found in localStorage!");

      const data = await getAllReviews(page, token);
      setReviews(data.reviews || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(`${err.message}`);
      console.error("Fetch failed:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page]);

  // ─── Stats ─────────────────────────────────────────────────
  const stats = useMemo(() => {
    if (reviews.length === 0)
      return { avgRating: "0.0", totalReviews: total, recentCount: 0 };
    const sum = reviews.reduce((a, r) => a + r.rating, 0);
    const now = Date.now();
    const recent = reviews.filter(
      (r) => now - new Date(r.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000
    ).length;
    return {
      avgRating: (sum / reviews.length).toFixed(1),
      totalReviews: total,
      recentCount: recent,
    };
  }, [reviews, total]);

  const ratingDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      if (dist[r.rating] !== undefined) dist[r.rating]++;
    });
    return dist;
  }, [reviews]);

  // ─── Filter ────────────────────────────────────────────────
  const filteredReviews = useMemo(() => {
    let result = reviews;
    if (ratingFilter !== "ALL") {
      result = result.filter((r) => r.rating === Number(ratingFilter));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          (r.name           || "").toLowerCase().includes(q) ||
          (r.email          || "").toLowerCase().includes(q) ||
          (r.review         || "").toLowerCase().includes(q) ||
          (r.product?.name  || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [reviews, ratingFilter, search]);

  // ─── Delete ────────────────────────────────────────────────
  const handleDelete = (id) => setDeleteId(id);

  const confirmDelete = async () => {
    try {
      await deleteReview(deleteId, token);
      setDeleteId(null);
      if (filteredReviews.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchReviews();
      }
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteId(null);
    }
  };

  // ─── Helpers ───────────────────────────────────────────────
  const getRatingColor = (rating) => {
    if (rating >= 4) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    if (rating >= 3) return "bg-amber-50 text-amber-700 ring-amber-200";
    return "bg-rose-50 text-rose-700 ring-rose-200";
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  };

  const avatarColors = [
    "from-indigo-400 to-purple-500",
    "from-pink-400 to-rose-500",
    "from-cyan-400 to-blue-500",
    "from-emerald-400 to-teal-500",
    "from-amber-400 to-orange-500",
    "from-violet-400 to-indigo-500",
  ];

  const getAvatarColor = (name) => {
    if (!name) return avatarColors[0];
    return avatarColors[name.charCodeAt(0) % avatarColors.length];
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60)  return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)   return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30)  return `${days}d ago`;
    return formatDate(dateStr);
  };

  // ─── Render ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-4 md:p-6 lg:p-8 font-sans text-slate-900">
      <div className="max-w-[1920px] mx-auto space-y-4 sm:space-y-5 lg:space-y-6">

        {/* ── Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Reviews</h1>
            <p className="text-slate-500 mt-1 text-sm sm:text-base">Monitor and manage customer feedback</p>
          </div>
          <button
            onClick={fetchReviews}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-white border border-slate-200 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm w-full sm:w-auto"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* ── Error Banner ───────────────────────────────── */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 sm:px-5 sm:py-4 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3">
            <AlertTriangle size={18} className="flex-shrink-0 text-rose-500" />
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-semibold">Failed to load reviews</p>
              <p className="text-[10px] sm:text-xs text-rose-500 mt-0.5 truncate">{error}</p>
            </div>
            <button
              onClick={fetchReviews}
              className="text-xs sm:text-sm underline font-semibold text-rose-700 hover:text-rose-900 whitespace-nowrap flex-shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* ── Stat Cards ─────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard icon={MessageSquare} label="Total Reviews"  value={stats.totalReviews} sub="All time"     color="indigo"  />
          <StatCard icon={Star}          label="Average Rating" value={stats.avgRating}    sub="Out of 5.0"  color="amber"   />
          <StatCard icon={TrendingUp}    label="This Week"      value={stats.recentCount}  sub="New reviews" color="emerald" />

          {/* Rating Distribution */}
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3 sm:p-4 lg:p-5 shadow-sm col-span-2 lg:col-span-1">
            <p className="text-xs sm:text-sm font-medium text-slate-500 mb-2 sm:mb-3">Rating Distribution</p>
            <div className="space-y-1 sm:space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingDistribution[star];
                const pct = reviews.length > 0
                  ? Math.round((count / reviews.length) * 100)
                  : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-slate-500 font-medium">{star}</span>
                    <Star size={10} className="text-amber-400 fill-amber-400" />
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 sm:w-8 text-right text-slate-400 font-medium text-[10px] sm:text-xs">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Filters & Search ───────────────────────────── */}
        <div className="bg-white p-2 rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 sm:gap-4">
          <div className="flex overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 gap-1 no-scrollbar">
            {["ALL", "5", "4", "3", "2", "1"].map((tab) => {
              const label = tab === "ALL" ? "All Reviews" : `${tab} Star${tab === "1" ? "" : "s"}`;
              const count = tab === "ALL"
                ? reviews.length
                : reviews.filter((r) => r.rating === Number(tab)).length;
              return (
                <button
                  key={tab}
                  onClick={() => setRatingFilter(tab)}
                  className={`relative px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 sm:gap-2 flex-shrink-0
                    ${ratingFilter === tab
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                >
                  {tab !== "ALL" && (
                    <Star
                      size={12}
                      className={ratingFilter === tab ? "fill-white text-white" : "fill-amber-400 text-amber-400 sm:size-[14px]"}
                    />
                  )}
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{tab === "ALL" ? "All" : tab + "★"}</span>
                  <span className={`py-0.5 px-1.5 sm:px-2 rounded-full text-[10px] sm:text-xs font-bold
                    ${ratingFilter === tab ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80 px-1 sm:px-2">
            <div className="absolute inset-y-0 left-4 sm:left-5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 sm:pl-12 pr-4 py-2 sm:py-2.5 border border-slate-200 rounded-lg sm:rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-xs sm:text-sm"
              placeholder="Search by name, email, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* ── Table ──────────────────────────────────────── */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 lg:py-24">
              <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-indigo-100 border-t-indigo-600 mb-4" />
              <p className="text-slate-500 font-medium text-sm sm:text-base">Loading reviews...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200">
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[25%] sm:w-[20%]">Customer</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[20%] sm:w-[18%] hidden sm:table-cell">Product</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%] sm:w-[12%]">Rating</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[30%] sm:w-[25%] hidden md:table-cell">Review</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[20%] sm:w-[15%] hidden lg:table-cell">Date</th>
                    <th className="px-3 py-3 sm:px-4 sm:py-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider w-[15%] sm:w-[10%] text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredReviews.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-4 sm:px-6 py-16 sm:py-20 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="h-8 w-8 sm:h-10 sm:w-10 text-slate-300" />
                          </div>
                          <p className="text-base sm:text-lg font-semibold text-slate-900 mb-1">No reviews found</p>
                          <p className="text-xs sm:text-sm text-slate-500 px-4">
                            {error ? "Check the error above and retry." : "Try adjusting your filters or search query."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredReviews.map((review) => (
                      <tr key={review._id} className="group hover:bg-slate-50/60 transition-all duration-200">

                        {/* Customer */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4">
                          <div className="flex items-center">
                            <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br ${getAvatarColor(review.name)} flex items-center justify-center text-white text-[10px] sm:text-xs font-bold mr-2 sm:mr-3 ring-2 ring-white shadow-sm flex-shrink-0`}>
                              {getInitials(review.name)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                {review.name || "Unknown"}
                              </div>
                              <div className="text-[10px] sm:text-xs text-slate-500 mt-0.5 truncate hidden sm:block">
                                {review.email || "—"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Product */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4 hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Package size={12} className="text-slate-400 sm:size-[14px]" />
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-slate-700 truncate">
                              {review.product?.name || "Unknown Product"}
                            </span>
                          </div>
                        </td>

                        {/* Rating */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold ring-1 ${getRatingColor(review.rating)}`}>
                              {review.rating}.0
                            </span>
                            <StarRating rating={review.rating} size={12} className="sm:size-[14px]" />
                          </div>
                        </td>

                        {/* Review text */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4 hidden md:table-cell">
                          <p className="text-xs sm:text-sm text-slate-600 truncate">
                            {review.review || "—"}
                          </p>
                        </td>

                        {/* Date */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4 hidden lg:table-cell">
                          <div className="flex items-center text-xs sm:text-sm text-slate-600">
                            <Calendar size={12} className="mr-1.5 sm:mr-2 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{formatDate(review.createdAt)}</span>
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5 pl-5 sm:pl-6 truncate">
                            {timeAgo(review.createdAt)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-3 py-3 sm:px-4 sm:py-4 text-right">
                          <div className="flex items-center justify-end gap-0.5 sm:gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                            <button
                              onClick={() => setSelectedReview(review)}
                              className="p-1.5 sm:p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye size={14} className="sm:size-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(review._id)}
                              className="p-1.5 sm:p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Review"
                            >
                              <Trash2 size={14} className="sm:size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ── Pagination ─────────────────────────────── */}
          {!loading && filteredReviews.length > 0 && (
            <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <span className="text-xs sm:text-sm text-slate-500 order-2 sm:order-1">
                Page <span className="font-semibold text-slate-900">{page}</span> of{" "}
                <span className="font-semibold text-slate-900">{pages}</span>
                {" · "}
                <span className="font-semibold text-slate-900">{total}</span> total reviews
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2 order-1 sm:order-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 sm:p-2.5 border border-slate-200 rounded-lg sm:rounded-xl bg-white text-slate-400 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={16} className="sm:size-[18px]" />
                </button>

                <div className="flex items-center gap-0.5 sm:gap-1">
                  {Array.from({ length: pages }, (_, i) => i + 1)
                    .filter((p) => pages <= 5 || p === 1 || p === pages || Math.abs(p - page) <= 1)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) =>
                      item === "..." ? (
                        <span key={`dots-${idx}`} className="px-1.5 sm:px-2 text-slate-400 text-xs sm:text-sm">…</span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => setPage(item)}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200
                            ${page === item
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                              : "text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200"
                            }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  disabled={page >= pages}
                  className="p-2 sm:p-2.5 border border-slate-200 rounded-lg sm:rounded-xl bg-white text-slate-400 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={16} className="sm:size-[18px]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Review Detail Modal ──────────────────────────── */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedReview(null)}
          />
          <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-hidden flex flex-col mx-2 sm:mx-0">

            {/* Modal Header */}
            <div className="px-5 py-4 sm:px-8 sm:py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start flex-shrink-0">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br ${getAvatarColor(selectedReview.name)} flex items-center justify-center text-white text-base sm:text-lg font-bold shadow-lg flex-shrink-0`}>
                  {getInitials(selectedReview.name)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    {selectedReview.name || "Unknown"}
                  </h2>
                  <p className="text-slate-500 text-xs sm:text-sm mt-0.5 truncate">
                    {selectedReview.email || "—"}
                  </p>
                  <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 flex items-center gap-1">
                    <Calendar size={10} className="sm:size-3" />
                    {formatDate(selectedReview.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReview(null)}
                className="p-1.5 sm:p-2 hover:bg-slate-200 rounded-lg sm:rounded-xl text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
              >
                <X size={20} className="sm:size-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-8 space-y-4 sm:space-y-6 overflow-y-auto">
              {/* Product */}
              <div className="flex items-center gap-2 sm:gap-3 bg-slate-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-100">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                  <Package size={16} className="text-slate-400 sm:size-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wide">Product</p>
                  <p className="font-semibold text-slate-900 text-sm sm:text-base truncate">
                    {selectedReview.product?.name || "Unknown Product"}
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center justify-between bg-slate-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-100">
                <div>
                  <p className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Rating</p>
                  <StarRating rating={selectedReview.rating} size={18} className="sm:size-[22px]" />
                </div>
                <span className={`inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-base sm:text-lg font-bold ring-1 ${getRatingColor(selectedReview.rating)}`}>
                  {selectedReview.rating}.0
                </span>
              </div>

              {/* Review Text */}
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Review</p>
                <div className="bg-white rounded-lg sm:rounded-xl border border-slate-200 p-3 sm:p-5">
                  <p className="text-slate-700 leading-relaxed text-xs sm:text-sm break-words">
                    "{selectedReview.review || "No review text provided."}"
                  </p>
                </div>
              </div>

              {/* Helpful Count */}
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
                <span className="font-medium text-slate-700">{selectedReview.helpfulCount || 0}</span>
                people found this review helpful
              </div>

              {/* Photos - FIXED IMAGE URL */}
              {selectedReview.photos?.length > 0 && (
                <div>
                  <p className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Photos</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedReview.photos.map((src, i) => (
                      <img
                        key={i}
                        src={src.startsWith('http') ? src : `https://tiles-backend-ecommerce.onrender.com${src}`}
                        alt={`review-photo-${i}`}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg sm:rounded-xl border border-slate-200"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/80?text=No+Image';
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-4 sm:px-8 sm:py-5 border-t border-slate-100 bg-slate-50 flex flex-col-reverse sm:flex-row justify-between gap-2 sm:gap-0 flex-shrink-0">
              <button
                onClick={() => { handleDelete(selectedReview._id); setSelectedReview(null); }}
                className="px-4 py-2 sm:px-5 sm:py-2.5 text-rose-600 hover:bg-rose-50 rounded-lg sm:rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <Trash2 size={14} className="sm:size-4" />
                Delete Review
              </button>
              <button
                onClick={() => setSelectedReview(null)}
                className="px-6 py-2 sm:px-8 sm:py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg sm:rounded-xl font-semibold transition-colors shadow-lg shadow-slate-200 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ────────────────────── */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 w-full max-w-xs sm:max-w-sm shadow-2xl mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={20} className="text-rose-600 sm:size-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">Delete Review?</h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 sm:gap-3 mt-5 sm:mt-6">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl text-slate-700 font-medium hover:bg-slate-100 transition-colors text-xs sm:text-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl bg-rose-600 text-white font-medium hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200 text-xs sm:text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReviews;