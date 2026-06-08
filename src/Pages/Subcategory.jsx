import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Tag,
  Layers,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  Power,
  PowerOff,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const BASE = "https://tiles-backend-ecommerce.onrender.com";
const PUBLIC_SUB = `${BASE}/api/subcategories`;
const ADMIN_SUB = `${BASE}/api/admin/subcategories`;
const PUBLIC_CAT = `${BASE}/api/categories`;

const getToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  "";

const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

// ============================================
// COLOR PALETTE FROM LOGO - Updated Only Colors
// ============================================
const PARENT_COLORS = {
  tiles: {
    bg: "bg-[#036aa1]/10",
    color: "text-[#036aa1]",
    border: "border-[#036aa1]/20",
    accent: "bg-[#036aa1]",
    textCol: "#036aa1",
  },
  "tile-accessories": {
    bg: "bg-blue-50",
    color: "text-blue-600",
    border: "border-blue-200",
    accent: "bg-blue-600",
    textCol: "#2563eb",
  },
  promotional: {
    bg: "bg-orange-50",
    color: "text-orange-700",
    border: "border-orange-200",
    accent: "bg-orange-700",
    textCol: "#c2410c",
  },
};
const defaultPC = {
  bg: "bg-slate-50",
  color: "text-slate-500",
  border: "border-slate-200",
  accent: "bg-slate-500",
  textCol: "#64748b",
};

const getPC = (slug) => PARENT_COLORS[slug] || defaultPC;

const PER_PAGE = 8;

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  const ok = type === "success";
  return (
    <div className={`
      fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex items-center gap-2.5 
      px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl max-w-[340px] sm:max-w-[380px] font-medium text-sm
      shadow-xl animate-[toastIn_0.25s_ease]
      ${ok ? 'bg-[#036aa1]/10 border border-[#036aa1]/30 text-[#036aa1]' : 'bg-red-50 border border-red-300 text-red-700'}
    `}>
      {ok ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
      {message}
    </div>
  );
};

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, isLoading }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[9100] flex items-center justify-center p-3 sm:p-4">
      <div onClick={onCancel} className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl p-5 sm:p-6 w-full max-w-[340px] sm:max-w-[380px] shadow-2xl animate-[popIn_0.2s_ease]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash2 size={18} className="text-red-600 sm:size-5" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-900">{title}</h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-5">{message}</p>
        <div className="flex gap-2.5 justify-end">
          <button 
            onClick={onCancel} 
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent text-slate-500 border border-slate-200 rounded-lg text-xs sm:text-sm font-medium cursor-pointer hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white border-none rounded-lg text-xs sm:text-sm font-medium cursor-pointer hover:bg-red-700 transition-colors"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

function SubCategoryModal({ editSub, parentGroups, onClose, onSuccess }) {
  const isEdit = Boolean(editSub);
  const [form, setForm] = useState({
    name: editSub?.name || "",
    description: editSub?.description || "",
    parentId: editSub?.parent?._id || editSub?.parent || "",
    sortOrder: editSub?.sortOrder ?? 0,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    editSub?.image
      ? editSub.image.startsWith("http")
        ? editSub.image
        : `${BASE}${editSub.image}`
      : null,
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSub] = useState(false);

  useEffect(() => {
    const fn = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    else if (form.name.length < 2) e.name = "Min 2 characters";
    if (!form.parentId) e.parentId = "Parent group required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSub(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description);
      fd.append("parentId", form.parentId);
      fd.append("sortOrder", Number(form.sortOrder));
      if (imageFile) fd.append("image", imageFile);

      const res = await fetch(
        isEdit ? `${ADMIN_SUB}/${editSub._id}` : ADMIN_SUB,
        {
          method: isEdit ? "PUT" : "POST",
          headers: authHeaders(),
          body: fd,
        },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSub(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-3 sm:p-4">
      <div onClick={onClose} className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl w-full max-w-[420px] sm:max-w-[480px] max-h-[90vh] overflow-y-auto shadow-2xl animate-[popIn_0.22s_ease]">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-100">
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-slate-900">
              {isEdit ? "Edit Sub-category" : "New Sub-category"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {isEdit ? `Editing: ${editSub.name}` : "Add under a parent group"}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer flex hover:bg-slate-100 transition-colors"
          >
            <X size={16} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {errors.submit && (
            <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs sm:text-sm text-red-700 flex gap-2">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              {errors.submit}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
              Image <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-slate-100 border border-dashed border-slate-200 flex-shrink-0 flex items-center justify-center">
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] sm:text-xs text-slate-400">No image</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 cursor-pointer hover:border-[#036aa1] transition-colors">
                  <Plus size={12} className="sm:size-[13px]" /> Choose Image
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="mt-1.5 text-[10px] sm:text-xs text-slate-400">JPG, PNG or WebP · max 3 MB</p>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                    className="mt-1 text-xs text-red-600 cursor-pointer hover:underline"
                  >
                    Remove image
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mb-3.5">
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
              Sub-category Name <span className="text-[#036aa1]">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={form.name}
              onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: null }); }}
              placeholder="e.g. Floor Tiles, Wall Tiles"
              className={`
                w-full px-3 py-2 sm:px-3.5 sm:py-2.5 border rounded-lg text-xs sm:text-sm text-slate-900 bg-slate-50 outline-none transition-all
                ${errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]'}
              `}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={11} />
                {errors.name}
              </p>
            )}
          </div>

          <div className="mb-3.5">
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
              Parent Group <span className="text-[#036aa1]">*</span>
            </label>
            <div className="relative">
              <select
                value={form.parentId}
                onChange={(e) => { setForm({ ...form, parentId: e.target.value }); setErrors({ ...errors, parentId: null }); }}
                className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 bg-slate-50 outline-none appearance-none cursor-pointer pr-9 focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
              >
                <option value="">Select a parent group</option>
                {parentGroups.map((g) => (
                  <option key={g._id} value={g._id}>{g.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            {errors.parentId && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={11} />
                {errors.parentId}
              </p>
            )}
          </div>

          <div className="mb-3.5">
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
              Description <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Durable porcelain and ceramic floor tiles…"
              className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 bg-slate-50 outline-none resize-none leading-relaxed focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
            />
            <p className="mt-1 text-xs text-slate-400 text-right">{form.description.length}/200</p>
          </div>

          <div className="mb-1">
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">Sort Order</label>
            <input
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              className="w-full max-w-[100px] px-3 py-2 sm:px-3.5 sm:py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 bg-slate-50 outline-none focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
            />
          </div>

          <div className="flex gap-2 justify-end border-t border-slate-100 pt-4 mt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent text-slate-500 border border-slate-200 rounded-lg text-xs sm:text-sm font-medium cursor-pointer hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#036aa1] text-white border-none rounded-lg text-xs sm:text-sm font-semibold cursor-pointer hover:bg-[#024a70] transition-colors disabled:opacity-50"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? (isEdit ? "Updating…" : "Creating…") : (isEdit ? "Update" : "Create Sub-category")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubCategoryCard({
  sub,
  onEdit,
  onDelete,
  onToggle,
  toggling,
  animating,
}) {
  const isActive = sub.isActive;
  const pc = getPC(sub.parent?.slug || "");
  const imgSrc = sub.image
    ? sub.image.startsWith("http")
      ? sub.image
      : `${BASE}${sub.image}`
    : null;

  return (
    <div className={`
      relative bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 overflow-hidden
      transition-all duration-300 ease-out border
      ${isActive ? 'border-slate-200' : 'border-slate-100'}
      ${animating ? 'opacity-0 scale-[0.94] -translate-y-1.5' : 'opacity-100 scale-100 translate-y-0'}
      hover:shadow-lg hover:-translate-y-0.5 group
    `}>
      {/* Top accent bar */}
      <div className={`
        absolute top-0 left-0 right-0 h-[3px] rounded-t-xl sm:rounded-t-2xl transition-colors duration-500
        ${isActive ? pc.accent : 'bg-slate-200'}
      `} />
      
      {/* Sort order badge */}
      <div className="absolute top-2.5 left-3 sm:top-3.5 sm:left-4 px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 text-slate-400 border border-slate-200">
        #{sub.sortOrder ?? 0}
      </div>
      
      {/* Action buttons */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex gap-1 opacity-100 sm:opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        <button
          onClick={() => onToggle(sub)}
          disabled={toggling === sub._id}
          className={`
            px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[10px] sm:text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors
            ${isActive ? 'bg-[#036aa1]/10 text-[#036aa1] hover:bg-[#036aa1]/20' : 'bg-[#036aa1]/10 text-[#036aa1] hover:bg-[#036aa1]/20'}
            disabled:opacity-45 disabled:cursor-not-allowed
          `}
        >
          {toggling === sub._id ? (
            <Loader2 size={11} className="animate-spin sm:size-3" />
          ) : isActive ? (
            <><PowerOff size={10} className="sm:size-[11px]" />Off</>
          ) : (
            <><Power size={10} className="sm:size-[11px]" />On</>
          )}
        </button>
        <button 
          onClick={() => onEdit(sub)} 
          className="p-1 sm:p-1.5 rounded bg-[#036aa1]/10 text-[#036aa1] cursor-pointer flex hover:bg-[#036aa1]/20 transition-colors"
        >
          <Edit2 size={12} className="sm:size-[13px]" />
        </button>
        <button 
          onClick={() => onDelete(sub)} 
          className="p-1 sm:p-1.5 rounded bg-red-50 text-red-600 cursor-pointer flex hover:bg-red-100 transition-colors"
        >
          <Trash2 size={12} className="sm:size-[13px]" />
        </button>
      </div>

      <div className="mt-6 sm:mt-7 lg:mt-8">
        {/* Image/icon */}
        <div className={`
          w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl overflow-hidden flex items-center justify-center mb-2 sm:mb-3 border border-slate-100 transition-colors duration-300
          ${isActive ? pc.bg : 'bg-slate-50'}
        `}>
          {imgSrc ? (
            <img src={imgSrc} alt={sub.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <Tag size={18} className={`sm:size-5 ${isActive ? pc.color : 'text-slate-300'}`} />
          )}
        </div>

        {/* Title */}
        <h3 className={`
          text-xs sm:text-sm font-semibold mb-1 sm:mb-1.5 transition-colors duration-300 line-clamp-1
          ${isActive ? 'text-slate-900' : 'text-slate-400'}
        `}>
          {sub.name}
        </h3>
        
        {/* Parent badge */}
        <span className={`
          inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full text-[10px] sm:text-xs font-medium mb-1.5 sm:mb-2 border transition-all duration-300
          ${isActive ? `${pc.bg} ${pc.color} ${pc.border}` : 'bg-slate-50 text-slate-400 border-slate-200'}
        `}>
          <Layers size={9} className="sm:size-[10px]" />
          {sub.parent?.name || "Uncategorized"}
        </span>
        
        {/* Description */}
        <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed mb-2 min-h-[28px] sm:min-h-[32px] line-clamp-2">
          {sub.description || "No description added"}
        </p>
        
        {/* Footer */}
        <div className="flex justify-between border-t border-slate-100 pt-2 text-[10px] sm:text-xs text-slate-400">
          <span className="font-medium">{sub.productCount ?? 0} products</span>
          <span>
            {sub.createdAt
              ? new Date(sub.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
              : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 mt-4 sm:mt-5 px-3 sm:px-4 py-3 sm:py-3.5 bg-white rounded-xl border border-slate-200">
      <span className="text-xs sm:text-sm text-slate-500">
        Showing <strong className="text-slate-900">{from}–{to}</strong> of <strong className="text-slate-900">{total}</strong>
      </span>
      <div className="flex items-center gap-1 sm:gap-1.5">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="min-w-[32px] h-8 sm:min-w-[34px] sm:h-[34px] px-2 sm:px-2.5 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} className="sm:size-[15px]" />
        </button>
        <div className="flex gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`
                min-w-[32px] h-8 sm:min-w-[34px] sm:h-[34px] px-2 sm:px-2.5 flex items-center justify-center rounded-lg text-xs sm:text-sm transition-colors
                ${p === page ? 'bg-[#036aa1] text-white font-semibold' : 'border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1]'}
              `}
            >
              {p}
            </button>
          ))}
        </div>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === pages}
          className="min-w-[32px] h-8 sm:min-w-[34px] sm:h-[34px] px-2 sm:px-2.5 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={14} className="sm:size-[15px]" />
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  count,
  accentColor,
  icon: Icon,
  description,
  items,
  onEdit,
  onDelete,
  onToggle,
  toggling,
  animatingId,
}) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [items.length]);
  const paged = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="animate-[slideIn_0.3s_ease]">
      <div className="flex items-center gap-3 sm:gap-3.5 mb-3 sm:mb-4">
        <div 
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${accentColor}20` }}
        >
          <Icon size={18} className="sm:size-5" color={accentColor} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">{title}</h2>
            <span 
              className="px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-full text-[10px] sm:text-xs font-semibold border"
              style={{ backgroundColor: `${accentColor}15`, color: accentColor, borderColor: `${accentColor}30` }}
            >
              {count}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div 
          className="border-2 border-dashed rounded-xl py-6 sm:py-8 px-4 sm:px-6 text-center"
          style={{ borderColor: `${accentColor}40` }}
        >
          <p className="text-xs sm:text-sm font-medium" style={{ color: accentColor }}>No {title.toLowerCase()} sub-categories</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {paged.map((sub) => (
              <SubCategoryCard
                key={sub._id}
                sub={sub}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggle={onToggle}
                toggling={toggling}
                animating={animatingId === sub._id}
              />
            ))}
          </div>
          <Pagination page={page} total={items.length} perPage={PER_PAGE} onChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function SubCategoriesPage() {
  const [subCats, setSubCats] = useState([]);
  const [parentGroups, setParentGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterParent, setFilterParent] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editSub, setEditSub] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [animatingId, setAnimatingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => setToast({ message: msg, type });

  const fetchSubCats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(PUBLIC_SUB);
      const data = await res.json();
      setSubCats(Array.isArray(data.subCategories) ? data.subCategories : []);
    } catch {
      showToast("Failed to load sub-categories", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchParents = useCallback(async () => {
    try {
      const res = await fetch(PUBLIC_CAT);
      const data = await res.json();
      setParentGroups(Array.isArray(data.categories) ? data.categories : []);
    } catch {
      /* non-critical */
    }
  }, []);

  useEffect(() => {
    fetchSubCats();
    fetchParents();
  }, [fetchSubCats, fetchParents]);

  const handleToggle = async (sub) => {
    setToggling(sub._id);
    setAnimatingId(sub._id);
    try {
      await new Promise((r) => setTimeout(r, 260));
      const res = await fetch(`${ADMIN_SUB}/${sub._id}/toggle`, {
        method: "PATCH",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }
      const data = await res.json();
      setSubCats((prev) =>
        prev.map((s) => (s._id === sub._id ? { ...s, isActive: data.isActive } : s)),
      );
      showToast(data.message || `"${sub.name}" ${data.isActive ? "activated" : "deactivated"}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setAnimatingId(null);
      setToggling(null);
    }
  };

  const handleDelete = async (id) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`${ADMIN_SUB}/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }
      setSubCats((prev) => prev.filter((s) => s._id !== id));
      showToast("Sub-category deleted");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const filtered = subCats.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(search.toLowerCase());
    const matchParent =
      filterParent === "all" || (s.parent?._id || s.parent) === filterParent;
    return matchSearch && matchParent;
  });

  const active = filtered.filter((s) => s.isActive);
  const inactive = filtered.filter((s) => !s.isActive);

  const commonCardProps = {
    onEdit: (s) => { setEditSub(s); setShowModal(true); },
    onDelete: (s) => setDeleteConfirm(s),
    onToggle: handleToggle,
    toggling,
    animatingId,
  };

  return (
    <div className="min-h-screen bg-slate-100 font-['DM_Sans',sans-serif]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { opacity:0; transform:translateY(16px) scale(0.95); } to { opacity:1; transform:none; } }
        @keyframes popIn   { from { opacity:0; transform:scale(0.92); } to { opacity:1; transform:scale(1); } }
        @keyframes slideIn { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <ConfirmModal
        isOpen={!!deleteConfirm}
        title="Delete Sub-category"
        message={`Delete "${deleteConfirm?.name}"? Blocked if active products are still linked.`}
        onConfirm={() => handleDelete(deleteConfirm._id)}
        onCancel={() => setDeleteConfirm(null)}
        isLoading={isDeleting}
      />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-4 lg:px-6 xl:px-8">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 py-3 sm:py-4 lg:h-16">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg lg:text-xl font-semibold text-slate-900">Sub-categories</h1>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">Floor Tiles · Wall Tiles · Bathroom Tiles · and more</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="px-2.5 py-1 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-[#036aa1]/10 text-[#036aa1] border border-[#036aa1]/20">
              {active.length} Active
            </span>
            <span className="px-2.5 py-1 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-slate-50 text-slate-400 border border-slate-200">
              {inactive.length} Inactive
            </span>
            <button
              onClick={() => { fetchSubCats(); fetchParents(); }}
              title="Refresh"
              className="p-1.5 sm:p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer flex hover:bg-slate-100 transition-colors"
            >
              <RefreshCw size={14} className="text-slate-500 sm:size-[15px]" />
            </button>
            <button
              onClick={() => { setEditSub(null); setShowModal(true); }}
              className="flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-[#036aa1] text-white border-none rounded-lg text-xs sm:text-sm font-semibold cursor-pointer hover:bg-[#024a70] transition-colors whitespace-nowrap"
            >
              <Plus size={14} className="sm:size-4" /> 
              <span className="hidden sm:inline">Add Sub-category</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-7">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6 lg:mb-7">
          <div className="relative flex-1 sm:flex-[1_1_300px] max-w-full sm:max-w-[420px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 sm:size-[15px]" />
            <input
              type="text"
              placeholder="Search sub-categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-9 py-2 sm:py-2.5 lg:py-3 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 bg-white outline-none shadow-sm focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1] transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 bg-none border-none cursor-pointer text-slate-400 hover:text-[#036aa1] transition-colors"
              >
                <X size={14} className="sm:size-[15px]" />
              </button>
            )}
          </div>
          <div className="relative w-full sm:w-auto sm:min-w-[160px] lg:min-w-[180px]">
            <select
              value={filterParent}
              onChange={(e) => setFilterParent(e.target.value)}
              className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 lg:py-3 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 bg-white outline-none appearance-none cursor-pointer pr-9 shadow-sm focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
            >
              <option value="all">All Groups</option>
              {parentGroups.map((g) => (
                <option key={g._id} value={g._id}>{g.name}</option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none sm:size-[13px]" />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 sm:gap-3.5 py-16 sm:py-20 text-slate-400">
            <Loader2 size={24} className="animate-spin sm:size-7" />
            <span className="text-xs sm:text-sm">Loading sub-categories…</span>
          </div>
        ) : (
          <div className="flex flex-col gap-6 sm:gap-8 lg:gap-9">
            <Section
              title="Active"
              count={active.length}
              accentColor="#036aa1"
              icon={Power}
              description="Visible on store — click Off to move below"
              items={active}
              {...commonCardProps}
            />

            {inactive.length > 0 && (
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 tracking-wider uppercase whitespace-nowrap">
                  Inactive — {inactive.length}
                </span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
            )}

            {inactive.length > 0 && (
              <Section
                title="Inactive"
                count={inactive.length}
                accentColor="#94a3b8"
                icon={PowerOff}
                description="Hidden from store — click On to restore above"
                items={inactive}
                {...commonCardProps}
              />
            )}
          </div>
        )}
      </div>

      {showModal && (
        <SubCategoryModal
          editSub={editSub}
          parentGroups={parentGroups}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            fetchSubCats();
            showToast(editSub ? "Sub-category updated" : "Sub-category created");
          }}
        />
      )}
    </div>
  );
}