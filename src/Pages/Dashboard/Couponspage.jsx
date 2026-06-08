import React, { useEffect, useState, useCallback } from "react";
import {
  Plus, Search, Trash2, X, AlertCircle, CheckCircle2,
  Loader2, ToggleLeft, ToggleRight, Tag, RefreshCw,
  Calendar, Users, Percent, PoundSterling, Edit2,
  ChevronLeft, ChevronRight, Copy, Check,
} from "lucide-react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const BASE      = "https://tiles-backend-ecommerce.onrender.com";
const API       = `${BASE}/api/admin/coupons/admin`;

const getToken  = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token")      ||
  localStorage.getItem("authToken")  || "";

const authHeaders = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

const gbp = (n) => `£${Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS_STYLE = {
  active:    { bg: "#f0fdf4", color: "#166534", ring: "#86efac", label: "Active"     },
  inactive:  { bg: "#f8fafc", color: "#64748b", ring: "#cbd5e1", label: "Inactive"   },
  expired:   { bg: "#fef2f2", color: "#991b1b", ring: "#fca5a5", label: "Expired"    },
  scheduled: { bg: "#eff6ff", color: "#1e40af", ring: "#93c5fd", label: "Scheduled"  },
  exhausted: { bg: "#fffbeb", color: "#92400e", ring: "#fcd34d", label: "Exhausted"  },
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  const ok = type === "success";
  return (
    <div className={`
      fixed bottom-6 right-6 z-[9999] flex items-center gap-2.5 
      px-5 py-3.5 rounded-xl max-w-[380px] font-medium text-sm
      shadow-[0_8px_32px_rgba(0,0,0,0.12)] animate-[toastIn_0.25s_ease]
      ${ok ? 'bg-green-50 border border-green-300 text-green-700' : 'bg-red-50 border border-red-300 text-red-700'}
    `}>
      {ok ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
      {message}
    </div>
  );
}

// ─── COPY CODE BUTTON ─────────────────────────────────────────────────────────
function CopyCode({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={copy} title="Copy code" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer bg-slate-100 border border-slate-200 font-mono text-[13px] font-bold text-slate-900 transition-colors hover:bg-slate-200">
      {code}
      {copied ? <Check size={12} className="text-green-500" /> : <Copy size={11} className="text-slate-400" />}
    </button>
  );
}

// ─── BLANK FORM ───────────────────────────────────────────────────────────────
const blankForm = () => ({
  code: "", description: "",
  discountType: "PERCENTAGE", discountValue: "",
  maxDiscountAmount: "", minOrderAmount: "",
  startDate: new Date().toISOString().slice(0, 16),
  endDate: "",
  usageLimit: "", usageLimitPerUser: "1",
  isActive: true,
});

// ─── COUPON FORM MODAL COMPONENTS (MOVED OUTSIDE) ─────────────────────────────
const inputStyle = (err) => `
  w-full px-3 py-2.5 rounded-lg text-[13px] text-slate-900 bg-white outline-none box-border font-['DM_Sans',sans-serif]
  border ${err ? 'border-red-300' : 'border-slate-200'}
`;

const F = ({ label, error, children, hint }) => (
  <div>
    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    {error && <p className="mt-1 text-[11px] text-red-600 flex items-center gap-1"><AlertCircle size={11} />{error}</p>}
  </div>
);

// ─── COUPON FORM MODAL ────────────────────────────────────────────────────────
function CouponModal({ editCoupon, onClose, onSuccess }) {
  const isEdit = Boolean(editCoupon);

  const [form, setForm] = useState(() => {
    if (!isEdit) return blankForm();
    const c = editCoupon;
    return {
      code:               c.code || "",
      description:        c.description || "",
      discountType:       c.discountType || "PERCENTAGE",
      discountValue:      c.discountValue ?? "",
      maxDiscountAmount:  c.maxDiscountAmount ?? "",
      minOrderAmount:     c.minOrderAmount ?? "",
      startDate:          c.startDate ? new Date(c.startDate).toISOString().slice(0, 16) : "",
      endDate:            c.endDate   ? new Date(c.endDate).toISOString().slice(0, 16)   : "",
      usageLimit:         c.usageLimit ?? "",
      usageLimitPerUser:  c.usageLimitPerUser ?? 1,
      isActive:           c.isActive !== false,
    };
  });

  const [errors, setErrors]   = useState({});
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    const fn = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  const set = useCallback((k, v) => setForm(f => ({ ...f, [k]: v })), []);
  
  const clearError = useCallback((field) => {
    setErrors(p => ({ ...p, [field]: null }));
  }, []);

  const validate = () => {
    const e = {};
    if (!form.code.trim()) e.code = "Code is required";
    if (form.discountValue === "" || Number(form.discountValue) <= 0) e.discountValue = "Must be greater than 0";
    if (form.discountType === "PERCENTAGE" && Number(form.discountValue) > 100) e.discountValue = "Max 100%";
    if (form.endDate && form.startDate && new Date(form.endDate) <= new Date(form.startDate)) e.endDate = "End date must be after start date";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const body = {
        code:              form.code.toUpperCase().trim(),
        description:       form.description,
        discountType:      form.discountType,
        discountValue:     Number(form.discountValue),
        maxDiscountAmount: form.maxDiscountAmount !== "" ? Number(form.maxDiscountAmount) : null,
        minOrderAmount:    form.minOrderAmount   !== "" ? Number(form.minOrderAmount)   : 0,
        startDate:         form.startDate || undefined,
        endDate:           form.endDate   || null,
        usageLimit:        form.usageLimit !== "" ? Number(form.usageLimit) : null,
        usageLimitPerUser: Number(form.usageLimitPerUser) || 1,
        isActive:          form.isActive,
      };

      const url    = isEdit ? `${API}/${editCoupon._id}` : `${API}/create`;
      const method = isEdit ? "PUT" : "POST";
      const res    = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      const data   = await res.json();
      if (!res.ok) throw new Error(data.message || "Save failed");
      onSuccess(isEdit ? "Coupon updated" : "Coupon created");
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9000] flex items-start justify-center p-3 sm:p-4 lg:p-6 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />

      <div onClick={(e) => e.stopPropagation()} className="relative bg-white rounded-2xl w-full max-w-[620px] shadow-[0_24px_80px_rgba(0,0,0,0.18)] font-['DM_Sans',sans-serif] z-10 my-4 sm:my-8">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 sm:px-7 border-b border-slate-100">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 m-0">{isEdit ? "Edit Coupon" : "Create Coupon"}</h3>
            <p className="text-xs sm:text-[13px] text-slate-400 mt-1">{isEdit ? `Editing: ${editCoupon.code}` : "Set up a discount code for your customers"}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer flex hover:bg-slate-100 transition-colors">
            <X size={17} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 sm:px-7 sm:py-6 flex flex-col gap-4 sm:gap-5">

            {errors.submit && (
              <div className="px-3.5 py-3 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-700 flex gap-2">
                <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />{errors.submit}
              </div>
            )}

            {/* Code + Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <F label="Coupon Code *" error={errors.code}>
                <input
                  type="text" 
                  value={form.code}
                  onChange={e => { set("code", e.target.value.toUpperCase()); clearError("code"); }}
                  placeholder="e.g. SAVE10" 
                  disabled={isEdit}
                  className={`${inputStyle(errors.code)} font-mono font-bold tracking-wide ${isEdit ? 'bg-slate-50' : 'bg-white'}`}
                />
              </F>
              <F label="Description">
                <input 
                  type="text" 
                  value={form.description} 
                  onChange={e => set("description", e.target.value)} 
                  placeholder="Optional note for admin" 
                  className={inputStyle(false)} 
                />
              </F>
            </div>

            {/* Discount Type + Value */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Discount</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <F label="Discount Type">
                  <div className="flex gap-2">
                    {["PERCENTAGE", "FIXED"].map(t => (
                      <button key={t} type="button" onClick={() => set("discountType", t)}
                        className={`flex-1 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all font-['DM_Sans',sans-serif] ${form.discountType === t ? 'bg-indigo-600 text-white border border-indigo-600' : 'bg-white text-slate-500 border border-slate-200'}`}>
                        {t === "PERCENTAGE" ? "% Percentage" : "£ Fixed Amount"}
                      </button>
                    ))}
                  </div>
                </F>
                <F label={form.discountType === "PERCENTAGE" ? "Discount %" : "Discount Amount (£)"} error={errors.discountValue}>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-slate-400 font-semibold pointer-events-none">
                      {form.discountType === "PERCENTAGE" ? "%" : "£"}
                    </span>
                    <input 
                      type="number" 
                      min="0" 
                      max={form.discountType === "PERCENTAGE" ? 100 : undefined} 
                      step="0.01"
                      value={form.discountValue} 
                      onChange={e => { set("discountValue", e.target.value); clearError("discountValue"); }}
                      placeholder={form.discountType === "PERCENTAGE" ? "e.g. 10" : "e.g. 5.00"}
                      className={`${inputStyle(errors.discountValue)} pl-7`} 
                    />
                  </div>
                </F>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                {form.discountType === "PERCENTAGE" && (
                  <F label="Max Discount Cap (£)" hint="Leave blank for no cap">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-slate-400 font-semibold pointer-events-none">£</span>
                      <input 
                        type="number" 
                        min="0" 
                        step="0.01" 
                        value={form.maxDiscountAmount} 
                        onChange={e => set("maxDiscountAmount", e.target.value)} 
                        placeholder="e.g. 50.00" 
                        className={`${inputStyle(false)} pl-7`} 
                      />
                    </div>
                  </F>
                )}
                <F label="Min Order Amount (£)" hint="0 = no minimum">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-slate-400 font-semibold pointer-events-none">£</span>
                    <input 
                      type="number" 
                      min="0" 
                      step="0.01" 
                      value={form.minOrderAmount} 
                      onChange={e => set("minOrderAmount", e.target.value)} 
                      placeholder="e.g. 50.00" 
                      className={`${inputStyle(false)} pl-7`} 
                    />
                  </div>
                </F>
              </div>
            </div>

            {/* Dates */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Schedule</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <F label="Start Date">
                  <input 
                    type="datetime-local" 
                    value={form.startDate} 
                    onChange={e => set("startDate", e.target.value)} 
                    className={inputStyle(false)} 
                  />
                </F>
                <F label="End Date" hint="Leave blank = never expires" error={errors.endDate}>
                  <input 
                    type="datetime-local" 
                    value={form.endDate} 
                    onChange={e => { set("endDate", e.target.value); clearError("endDate"); }} 
                    className={inputStyle(errors.endDate)} 
                  />
                </F>
              </div>
            </div>

            {/* Usage Limits */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Usage Limits</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <F label="Total Usage Limit" hint="Blank = unlimited">
                  <input 
                    type="number" 
                    min="1" 
                    step="1" 
                    value={form.usageLimit} 
                    onChange={e => set("usageLimit", e.target.value)} 
                    placeholder="e.g. 100" 
                    className={inputStyle(false)} 
                  />
                </F>
                <F label="Uses per Customer" hint="Default: 1">
                  <input 
                    type="number" 
                    min="1" 
                    step="1" 
                    value={form.usageLimitPerUser} 
                    onChange={e => set("usageLimitPerUser", e.target.value)} 
                    placeholder="1" 
                    className={inputStyle(false)} 
                  />
                </F>
              </div>
            </div>

            {/* Active toggle */}
            <div className={`flex items-center justify-between px-3 sm:px-4 py-3 sm:py-3.5 border rounded-xl transition-all ${form.isActive ? 'border-green-300 bg-green-50' : 'border-slate-200 bg-white'}`}>
              <div>
                <p className="text-sm sm:text-base font-semibold text-slate-900 m-0">Active</p>
                <p className="text-xs text-slate-400 mt-0.5">Customers can use this coupon when active</p>
              </div>
              <button type="button" onClick={() => set("isActive", !form.isActive)} className="bg-none border-none cursor-pointer p-0 text-slate-400 hover:text-slate-600">
                {form.isActive ? <ToggleRight size={28} className="text-teal-700" /> : <ToggleLeft size={28} />}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 sm:gap-3 justify-end px-5 py-4 sm:px-7 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
            <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 bg-transparent text-slate-500 border border-slate-200 rounded-lg text-[13px] font-medium cursor-pointer hover:bg-slate-100 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 bg-indigo-600 text-white border-none rounded-lg text-[13px] font-semibold transition-all ${saving ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700 cursor-pointer'}`}>
              {saving && <Loader2 size={14} className="animate-spin" />}
              {saving ? (isEdit ? "Updating…" : "Creating…") : (isEdit ? "Update Coupon" : "Create Coupon")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── DELETE CONFIRM ───────────────────────────────────────────────────────────
function DeleteConfirm({ coupon, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-[9100] flex items-center justify-center p-4">
      <div onClick={onCancel} className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl p-6 sm:p-7 w-full max-w-[380px] shadow-[0_24px_64px_rgba(0,0,0,0.18)] font-['DM_Sans',sans-serif]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <AlertCircle size={20} className="text-red-600" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900">Delete Coupon?</h3>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed mb-5">
          Coupon <strong className="font-mono text-slate-900">{coupon?.code}</strong> will be permanently deleted. This cannot be undone.
        </p>
        <div className="flex gap-2.5 justify-end">
          <button onClick={onCancel} disabled={loading} className="px-4 py-2 bg-transparent text-slate-500 border border-slate-200 rounded-lg text-[13px] font-medium cursor-pointer hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className={`inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white border-none rounded-lg text-[13px] font-medium transition-all ${loading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-red-700 cursor-pointer'}`}>
            {loading && <Loader2 size={14} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function CouponsPage() {
  const [coupons, setCoupons]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState("");
  const [filter, setFilter]       = useState("all");  // all | active | inactive | expired
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [pages, setPages]         = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [toggling, setToggling]   = useState(null);
  const [toast, setToast]         = useState(null);

  const LIMIT = 15;
  const showToast = (message, type = "success") => setToast({ message, type });

  // ─── Fetch coupons ─────────────────────────────────────────────────────────
  const fetchCoupons = useCallback(async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: p, limit: LIMIT });
      if (filter === "active")   params.set("active", "true");
      if (filter === "inactive") params.set("active", "false");

      const res  = await fetch(`${API}/all?${params}`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setCoupons(data.coupons || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchCoupons(1); setPage(1); }, [filter]);

  // ─── Toggle active ──────────────────────────────────────────────────────────
  const handleToggle = async (coupon) => {
    setToggling(coupon._id);
    try {
      const res  = await fetch(`${API}/${coupon._id}/toggle`, { method: "PATCH", headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Toggle failed");
      setCoupons(prev => prev.map(c => c._id === coupon._id ? { ...c, isActive: data.isActive, status: data.isActive ? "active" : "inactive" } : c));
      showToast(data.message);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setToggling(null);
    }
  };

  // ─── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res  = await fetch(`${API}/${deleteTarget._id}`, { method: "DELETE", headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");
      showToast(data.message);
      setDeleteTarget(null);
      fetchCoupons(page);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  // ─── Client-side search ────────────────────────────────────────────────────
  const filtered = coupons.filter(c => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return c.code.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q);
  });

  // ─── Stats ─────────────────────────────────────────────────────────────────
  const activeCount   = coupons.filter(c => c.status === "active").length;
  const expiredCount  = coupons.filter(c => c.status === "expired").length;
  const totalUses     = coupons.reduce((s, c) => s + (c.usedCount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100 font-['DM_Sans',sans-serif]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        .coupon-row:hover td { background: #f8fafc !important; }
        button:disabled { opacity: 0.5; cursor: not-allowed !important; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* NAV */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-4 sm:h-16">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 m-0">Coupons</h1>
            <p className="text-xs sm:text-sm text-slate-400 m-0">{total} coupon{total !== 1 ? "s" : ""} total</p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <button onClick={() => fetchCoupons(page)} className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => { setEditCoupon(null); setShowModal(true); }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-5 py-2 bg-indigo-600 text-white border-none rounded-lg text-xs sm:text-[13px] font-semibold cursor-pointer hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Create</span> Coupon
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex flex-col gap-5 sm:gap-6">

        {/* STAT CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Total Coupons",  value: total,        icon: Tag,           color: "#4f46e5", shadow: "#c7d2fe", bg: "bg-gradient-to-br from-indigo-500 to-indigo-600" },
            { label: "Active",         value: activeCount,  icon: CheckCircle2,  color: "#059669", shadow: "#a7f3d0", bg: "bg-gradient-to-br from-emerald-500 to-emerald-600" },
            { label: "Expired",        value: expiredCount, icon: Calendar,      color: "#dc2626", shadow: "#fecdd3", bg: "bg-gradient-to-br from-rose-500 to-rose-600" },
            { label: "Total Uses",     value: totalUses,    icon: Users,         color: "#d97706", shadow: "#fde68a", bg: "bg-gradient-to-br from-amber-500 to-amber-600" },
          ].map(({ label, value, icon: Icon, shadow, bg }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center gap-3 sm:gap-4 shadow-sm">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${bg} shadow-lg flex items-center justify-center flex-shrink-0`} style={{ boxShadow: `0 4px 12px ${shadow}` }}>
                <Icon size={18} className="text-white sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs text-slate-400 font-medium m-0">{label}</p>
                <p className="text-lg sm:text-2xl font-bold text-slate-900 m-0 truncate">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 text-red-700 text-xs sm:text-[13px]">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5 sm:mt-0" />
            <span className="flex-1"><strong>Failed to load coupons:</strong> {error}</span>
            <button onClick={() => fetchCoupons(page)} className="text-red-700 font-bold underline hover:text-red-900 cursor-pointer mt-1 sm:mt-0">Retry</button>
          </div>
        )}

        {/* FILTERS + SEARCH */}
        <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-3 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex flex-wrap gap-2">
            {[["all", "All"], ["active", "Active"], ["inactive", "Inactive"], ["expired", "Expired"]].map(([val, label]) => (
              <button key={val} onClick={() => setFilter(val)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border-none cursor-pointer transition-all font-['DM_Sans',sans-serif] ${filter === val ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-500 hover:bg-slate-50'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-auto sm:min-w-[280px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by code or description…"
              className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-900 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
            {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 bg-none border-none cursor-pointer text-slate-400 hover:text-slate-600"><X size={13} /></button>}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 gap-3 text-slate-400">
              <Loader2 size={32} className="animate-spin" />
              <span className="text-sm font-medium">Loading coupons…</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 sm:py-20 px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Tag size={28} className="text-slate-400 sm:w-8 sm:h-8" />
              </div>
              <p className="text-base sm:text-lg font-semibold text-slate-900 m-0 mb-1">No coupons found</p>
              <p className="text-xs sm:text-sm text-slate-400 m-0 mb-5">
                {error ? "Check the error above" : search ? "Try a different search" : "Create your first coupon to get started"}
              </p>
              {!search && !error && (
                <button onClick={() => { setEditCoupon(null); setShowModal(true); }}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-indigo-600 text-white border-none rounded-lg text-sm font-semibold cursor-pointer hover:bg-indigo-700 transition-colors">
                  <Plus size={16} /> Create first coupon
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs sm:text-[13px] min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {["Code", "Discount", "Min Order", "Validity", "Usage", "Status", "Actions"].map((h, i) => (
                      <th key={i} className={`py-3 px-2 sm:px-4 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap ${i === 6 ? 'text-right' : ''}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(coupon => {
                    const ss = STATUS_STYLE[coupon.status] || STATUS_STYLE.inactive;
                    return (
                      <tr key={coupon._id} className="coupon-row transition-colors hover:bg-slate-50/80">

                        {/* Code */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <CopyCode code={coupon.code} />
                          {coupon.description && <p className="mt-1 text-[10px] sm:text-xs text-slate-400 truncate max-w-[120px] sm:max-w-[180px]">{coupon.description}</p>}
                        </td>

                        {/* Discount */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${coupon.discountType === "PERCENTAGE" ? 'bg-blue-50' : 'bg-green-50'}`}>
                              {coupon.discountType === "PERCENTAGE"
                                ? <Percent size={12} className="text-blue-600 sm:w-3.5 sm:h-3.5" />
                                : <PoundSterling size={12} className="text-green-600 sm:w-3.5 sm:h-3.5" />
                              }
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-xs sm:text-sm m-0">
                                {coupon.discountType === "PERCENTAGE" ? `${coupon.discountValue}%` : gbp(coupon.discountValue)}
                              </p>
                              {coupon.discountType === "PERCENTAGE" && coupon.maxDiscountAmount && (
                                <p className="text-[10px] sm:text-xs text-slate-400 m-0">max {gbp(coupon.maxDiscountAmount)}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Min Order */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <span className={`text-xs sm:text-sm ${coupon.minOrderAmount > 0 ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}>
                            {coupon.minOrderAmount > 0 ? gbp(coupon.minOrderAmount) : "None"}
                          </span>
                        </td>

                        {/* Validity */}
                        <td className="py-3 px-2 sm:px-4 min-w-[140px] sm:min-w-[160px]">
                          <div className="text-[11px] sm:text-xs text-slate-600">
                            <div className="flex items-center gap-1">
                              <Calendar size={10} className="text-slate-400" />
                              {new Date(coupon.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                            </div>
                            {coupon.endDate ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <Calendar size={10} className="text-slate-400" />
                                → {new Date(coupon.endDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                              </div>
                            ) : (
                              <p className="text-[10px] text-slate-400 m-0 mt-0.5">No expiry</p>
                            )}
                          </div>
                        </td>

                        {/* Usage */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <p className="font-semibold text-slate-900 text-xs sm:text-sm m-0">
                            {coupon.usedCount}
                            {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " / ∞"}
                          </p>
                          <p className="text-[10px] sm:text-xs text-slate-400 m-0 mt-0.5">
                            {coupon.usageLimitPerUser}× per customer
                          </p>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-semibold border" style={{ background: ss.bg, color: ss.color, borderColor: ss.ring }}>
                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ss.color }} />
                            {ss.label}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-2 sm:px-4 whitespace-nowrap text-right">
                          <div className="flex gap-1.5 sm:gap-2 justify-end items-center">
                            {/* Toggle */}
                            <button onClick={() => handleToggle(coupon)} disabled={toggling === coupon._id} title={coupon.isActive ? "Deactivate" : "Activate"}
                              className={`px-2 sm:px-2.5 py-1.5 rounded-lg border-none cursor-pointer flex items-center gap-1 text-[10px] sm:text-xs font-semibold font-['DM_Sans',sans-serif] transition-colors ${coupon.isActive ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
                              {toggling === coupon._id
                                ? <Loader2 size={12} className="animate-spin" />
                                : coupon.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />
                              }
                              <span className="hidden sm:inline">{coupon.isActive ? "On" : "Off"}</span>
                            </button>
                            {/* Edit */}
                            <button onClick={() => { setEditCoupon(coupon); setShowModal(true); }} title="Edit"
                              className="p-1.5 sm:p-2 rounded-lg bg-blue-50 text-blue-600 border-none cursor-pointer flex hover:bg-blue-100 transition-colors">
                              <Edit2 size={12} className="sm:w-3.5 sm:h-3.5" />
                            </button>
                            {/* Delete */}
                            <button onClick={() => setDeleteTarget(coupon)} title="Delete"
                              className="p-1.5 sm:p-2 rounded-lg bg-red-50 text-red-600 border-none cursor-pointer flex hover:bg-red-100 transition-colors">
                              <Trash2 size={12} className="sm:w-3.5 sm:h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {!loading && filtered.length > 0 && pages > 1 && (
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs sm:text-sm text-slate-500">
                Page <strong className="text-slate-900">{page}</strong> of <strong className="text-slate-900">{pages}</strong>
                &nbsp;·&nbsp;<strong className="text-slate-900">{total}</strong> total
              </span>
              <div className="flex gap-1.5 sm:gap-2">
                <button onClick={() => { const p = Math.max(1, page - 1); setPage(p); fetchCoupons(p); }} disabled={page <= 1}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-all ${page <= 1 ? 'border-slate-200 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer'}`}>
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: pages }, (_, i) => i + 1)
                  .filter(p => pages <= 6 || p === 1 || p === pages || Math.abs(p - page) <= 1)
                  .reduce((acc, p, idx, arr) => { if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…"); acc.push(p); return acc; }, [])
                  .map((item, idx) =>
                    item === "…" ? (
                      <span key={`d${idx}`} className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-slate-400 text-xs sm:text-sm">…</span>
                    ) : (
                      <button key={item} onClick={() => { setPage(item); fetchCoupons(item); }}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs sm:text-sm font-semibold transition-all ${page === item ? 'bg-indigo-600 text-white border-none' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
                        {item}
                      </button>
                    )
                  )}
                <button onClick={() => { const p = Math.min(pages, page + 1); setPage(p); fetchCoupons(p); }} disabled={page >= pages}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center transition-all ${page >= pages ? 'border-slate-200 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer'}`}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {showModal && (
        <CouponModal
          editCoupon={editCoupon}
          onClose={() => { setShowModal(false); setEditCoupon(null); }}
          onSuccess={(msg) => { showToast(msg); fetchCoupons(page); }}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          coupon={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}