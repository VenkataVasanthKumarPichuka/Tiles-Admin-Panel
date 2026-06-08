import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Search, Plus, Edit2, Trash2, X, Layers,
  CheckCircle2, AlertCircle, Loader2,
  ChevronDown, ChevronUp, Power, PowerOff,
  ChevronLeft, ChevronRight, ImagePlus,
} from "lucide-react";

const BASE       = "https://tiles-backend-ecommerce.onrender.com";
const PUBLIC_API = `${BASE}/api/categories`;
const ADMIN_API  = `${BASE}/api/admin/categories`;

const getToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token")      ||
  localStorage.getItem("authToken")  || "";

const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

const PER_PAGE = 8;

const S = {
  primary: {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "9px 18px", background: "#036aa1", color: "#fff",
    border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600,
    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
  },
  ghost: {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "9px 16px", background: "transparent", color: "#64748b",
    border: "1px solid #e2e8f0", borderRadius: 9, fontSize: 13,
    fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
  },
  danger: {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "9px 16px", background: "#dc2626", color: "#fff",
    border: "none", borderRadius: 9, fontSize: 13, fontWeight: 500,
    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
  },
  label: {
    display: "block", fontSize: 13, fontWeight: 500,
    color: "#374151", marginBottom: 6,
  },
  errMsg: {
    margin: "5px 0 0", fontSize: 12, color: "#dc2626",
    display: "flex", alignItems: "center", gap: 4,
  },
  input: (err) => ({
    width: "100%", padding: "10px 14px",
    border: `1.5px solid ${err ? "#fca5a5" : "#e2e8f0"}`,
    borderRadius: 9, fontSize: 13, color: "#0f172a",
    background: "#f8fafc", outline: "none",
    boxSizing: "border-box", fontFamily: "'DM Sans', sans-serif",
  }),
};

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  const ok = type === "success";
  return (
    <div className={`
      fixed bottom-4 right-4 z-[9999] flex items-center gap-2.5 
      px-5 py-3.5 rounded-xl max-w-[380px] font-medium text-sm
      shadow-[0_8px_32px_rgba(0,0,0,0.12)] animate-[toastIn_0.25s_cubic-bezier(0.34,1.56,0.64,1)]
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
    <div className="fixed inset-0 z-[9100] flex items-center justify-center p-4">
      <div onClick={onCancel} className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl p-6 sm:p-7 w-full max-w-[380px] shadow-[0_24px_64px_rgba(0,0,0,0.18)] animate-[popIn_0.2s_cubic-bezier(0.34,1.56,0.64,1)]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center">
            <Trash2 size={20} className="text-red-600" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed mb-5">{message}</p>
        <div className="flex gap-2.5 justify-end">
          <button onClick={onCancel} disabled={isLoading} style={S.ghost}>Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} style={S.danger}>
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

function ImageUploadField({ label, optional = true, preview, onChange, onClear }) {
  const fileRef = useRef();
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange(file);
    e.target.value = "";
  };
  return (
    <div className="mb-4">
      <label style={S.label}>
        {label}{" "}
        {optional && <span className="text-slate-400 font-normal">(optional)</span>}
      </label>
      <div className="flex items-center gap-3.5">
        <div className="w-[72px] h-[72px] rounded-xl flex-shrink-0 bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden relative">
          {preview ? (
            <>
              <img src={preview} alt="preview" className="w-full h-full object-cover" />
              <button
                type="button" onClick={onClear}
                className="absolute top-1 right-1 w-[18px] h-[18px] rounded-full bg-slate-900/65 border-none cursor-pointer flex items-center justify-center"
              >
                <X size={10} className="text-white" />
              </button>
            </>
          ) : (
            <span className="text-[11px] text-slate-400 text-center leading-tight px-1.5">No image</span>
          )}
        </div>
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-700 cursor-pointer transition-colors hover:border-[#036aa1]"
          >
            <ImagePlus size={15} className="text-[#036aa1]" />
            + Choose Image
          </button>
          <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG or WebP · max 3 MB</p>
        </div>
      </div>
      <input
        ref={fileRef} type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden" onChange={handleFile}
      />
    </div>
  );
}

// ── ONLY CHANGE IS HERE: added Image upload field ────────────────────────────
function CategoryModal({ editCategory, onClose, onSuccess }) {
  const isEdit = Boolean(editCategory);

  const [form, setForm] = useState({
    name:        editCategory?.name        || "",
    description: editCategory?.description || "",
    sortOrder:   editCategory?.sortOrder   ?? 0,
  });

  // ── Image (banner/thumbnail) ──────────────────────────────────────────────
  const [imageFile,    setImageFile]    = useState(null);
  const [imagePreview, setImagePreview] = useState(editCategory?.image || "");

  // ── Icon ──────────────────────────────────────────────────────────────────
  const [iconFile,     setIconFile]     = useState(null);
  const [iconPreview,  setIconPreview]  = useState(editCategory?.icon  || "");

  const [errors,     setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fn = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  const validate = () => {
    const e = {};
    if (!form.name.trim())         e.name = "Required";
    else if (form.name.length < 2) e.name = "Min 2 characters";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name",        form.name.trim());
      fd.append("description", form.description);
      fd.append("sortOrder",   Number(form.sortOrder));
      if (imageFile) fd.append("image", imageFile); // ← sends to backend image field
      if (iconFile)  fd.append("icon",  iconFile);

      const url    = isEdit ? `${ADMIN_API}/${editCategory._id}` : ADMIN_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, headers: authHeaders(), body: fd });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      onSuccess();
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl w-full max-w-[480px] max-h-[90vh] overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.16)] animate-[popIn_0.22s_cubic-bezier(0.34,1.56,0.64,1)]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 sm:px-6 border-b border-slate-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div>
            <h3 className="text-base sm:text-[17px] font-semibold text-slate-900 m-0">
              {isEdit ? "Edit Category" : "New Category"}
            </h3>
            <p className="text-[13px] text-slate-400 mt-1 m-0">
              {isEdit ? "Update details" : "Top-level tile category group"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer flex hover:bg-slate-100 transition-colors">
            <X size={16} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          {errors.submit && (
            <div className="mb-4 px-3.5 py-3 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-700 flex gap-2">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              {errors.submit}
            </div>
          )}

          {/* Name */}
          <div className="mb-3.5">
            <label style={S.label}>Category Name <span className="text-[#036aa1]">*</span></label>
            <input
              autoFocus type="text" value={form.name}
              onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: null }); }}
              placeholder="e.g. Tiles, Tile Accessories"
              style={S.input(!!errors.name)}
            />
            {errors.name && <p style={S.errMsg}><AlertCircle size={11} />{errors.name}</p>}
          </div>

          {/* Description */}
          <div className="mb-3.5">
            <label style={S.label}>Description <span className="text-slate-400 font-normal">(optional)</span></label>
            <textarea
              rows={3} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description…"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-900 bg-slate-50 outline-none resize-none leading-relaxed focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
            />
            <p className="mt-1 text-xs text-slate-400 text-right">{form.description.length}/200</p>
          </div>

          {/* ── IMAGE — newly added ── */}
          <ImageUploadField
            label="Image"
            preview={imagePreview}
            onChange={(file) => { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }}
            onClear={() => { setImageFile(null); setImagePreview(""); }}
          />

          {/* Icon */}
          <ImageUploadField
            label="Icon"
            preview={iconPreview}
            onChange={(file) => { setIconFile(file); setIconPreview(URL.createObjectURL(file)); }}
            onClear={() => { setIconFile(null); setIconPreview(""); }}
          />

          {/* Sort Order */}
          <div className="mb-1">
            <label style={S.label}>Sort Order</label>
            <input
              type="number" min="0" value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              className="w-full max-w-[100px] px-3.5 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-900 bg-slate-50 outline-none focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1]"
            />
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 justify-end border-t border-slate-100 pt-5 mt-4">
            <button type="button" onClick={onClose} style={S.ghost}>Cancel</button>
            <button type="submit" disabled={submitting} style={S.primary}>
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? (isEdit ? "Updating…" : "Creating…") : (isEdit ? "Update" : "Create Category")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Everything below is unchanged ────────────────────────────────────────────

function CategoryCard({ cat, onEdit, onDelete, onToggle, toggling, animating }) {
  const isActive = cat.isActive;
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`
      cat-card bg-white rounded-2xl p-4 sm:p-5 relative overflow-hidden
      transition-all duration-300 ease-out
      ${isActive ? 'border border-slate-200' : 'border border-slate-100'}
      ${animating ? 'opacity-0 scale-[0.94] -translate-y-1.5' : 'opacity-100 scale-100 translate-y-0'}
      hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] hover:-translate-y-0.5
    `}>
      <div className={`
        absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl transition-colors duration-500
        ${isActive ? 'bg-gradient-to-r from-[#036aa1] to-[#2c8dc8]' : 'bg-slate-200'}
      `} />

      <div className="absolute top-3.5 left-4 sm:left-5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 text-slate-400 border border-slate-200">
        #{cat.sortOrder ?? 0}
      </div>

      <div className="card-actions absolute top-3 right-3 flex gap-1 opacity-0 transition-opacity duration-150">
        <button
          onClick={() => onToggle(cat)} disabled={toggling === cat._id}
          className={`
            px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer flex items-center gap-1
            ${isActive ? 'bg-[#036aa1]/10 text-[#036aa1]' : 'bg-[#036aa1]/10 text-[#036aa1]'}
            disabled:opacity-45 disabled:cursor-not-allowed
          `}
        >
          {toggling === cat._id
            ? <Loader2 size={12} className="animate-spin" />
            : isActive ? <><PowerOff size={11} />Off</> : <><Power size={11} />On</>}
        </button>
        <button onClick={() => onEdit(cat)} className="p-1.5 rounded-md bg-[#036aa1]/10 text-[#036aa1] border-none cursor-pointer flex hover:bg-[#036aa1]/20 transition-colors">
          <Edit2 size={13} />
        </button>
        <button onClick={() => onDelete(cat)} className="p-1.5 rounded-md bg-red-50 text-red-600 border-none cursor-pointer flex hover:bg-red-100 transition-colors">
          <Trash2 size={13} />
        </button>
      </div>

      <div className="mt-7 sm:mt-8">
        <div className={`
          w-12 h-12 rounded-xl mb-3 overflow-hidden flex-shrink-0 flex items-center justify-center transition-colors duration-300
          ${isActive ? 'bg-[#036aa1]/10 border border-[#036aa1]/20' : 'bg-slate-50 border border-slate-200'}
        `}>
          {cat.icon ? (
            <img src={cat.icon} alt="icon" className="w-full h-full object-cover" />
          ) : cat.image ? (
            <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
          ) : (
            <Layers size={22} className={isActive ? 'text-[#036aa1]' : 'text-slate-300'} />
          )}
        </div>

        <h3 className={`
          text-sm font-semibold mb-1 transition-colors duration-300
          ${isActive ? 'text-slate-900' : 'text-slate-400'}
        `}>
          {cat.name}
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-2.5 min-h-[32px] line-clamp-2">
          {cat.description || "No description"}
        </p>

        {cat.subCategories?.length > 0 && (
          <div className="mb-2">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 bg-none border-none cursor-pointer text-[11px] font-medium text-slate-500 p-0 hover:text-[#036aa1] transition-colors"
            >
              {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              {cat.subCategories.length} sub-categor{cat.subCategories.length === 1 ? "y" : "ies"}
            </button>
            {expanded && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {cat.subCategories.map((s) => (
                  <span key={s._id} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#036aa1]/10 text-[#036aa1] border border-[#036aa1]/20">
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
          <span className="font-medium">{cat.totalProductCount ?? 0} products</span>
          <span>
            {cat.createdAt
              ? new Date(cat.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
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
  const to   = Math.min(page * perPage, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-5 px-4 py-3.5 bg-white rounded-xl border border-slate-200">
      <span className="text-[13px] text-slate-500">
        Showing <strong className="text-slate-900">{from}–{to}</strong> of <strong className="text-slate-900">{total}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="min-w-[34px] h-[34px] px-2.5 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        <div className="flex gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`
                min-w-[34px] h-[34px] px-2.5 flex items-center justify-center rounded-lg text-[13px] transition-colors
                ${p === page
                  ? 'bg-[#036aa1] text-white font-semibold'
                  : 'border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1]'}
              `}
            >
              {p}
            </button>
          ))}
        </div>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === pages}
          className="min-w-[34px] h-[34px] px-2.5 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#036aa1]/5 hover:border-[#036aa1]/30 hover:text-[#036aa1] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

function Section({ title, count, accentColor, icon: Icon, description, items, onEdit, onDelete, onToggle, toggling, animatingId }) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [items.length]);
  const paged = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="section-box animate-[slideIn_0.3s_ease]">
      <div className="flex items-center gap-3.5 mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${accentColor}20` }}
        >
          <Icon size={20} color={accentColor} />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 m-0">{title}</h2>
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold border"
              style={{ backgroundColor: `${accentColor}15`, color: accentColor, borderColor: `${accentColor}30` }}
            >
              {count}
            </span>
          </div>
          <p className="text-[13px] text-slate-400 mt-0.5 m-0">{description}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div
          className="border-2 border-dashed rounded-xl py-8 px-6 text-center"
          style={{ borderColor: `${accentColor}40` }}
        >
          <p className="m-0 text-[13px] font-medium" style={{ color: accentColor }}>No {title.toLowerCase()} categories</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paged.map((cat) => (
              <CategoryCard
                key={cat._id} cat={cat}
                onEdit={onEdit} onDelete={onDelete} onToggle={onToggle}
                toggling={toggling} animating={animatingId === cat._id}
              />
            ))}
          </div>
          <Pagination page={page} total={items.length} perPage={PER_PAGE} onChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  const [categories,    setCategories]    = useState([]);
  const [loading,       setLoading]       = useState(false);
  const [search,        setSearch]        = useState("");
  const [showModal,     setShowModal]     = useState(false);
  const [editCat,       setEditCat]       = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting,    setIsDeleting]    = useState(false);
  const [toggling,      setToggling]      = useState(null);
  const [animatingId,   setAnimatingId]   = useState(null);
  const [toast,         setToast]         = useState(null);

  const showToast = (msg, type = "success") => setToast({ message: msg, type });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(PUBLIC_API);
      const data = await res.json();
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch {
      showToast("Failed to load categories", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleToggle = async (cat) => {
    setToggling(cat._id);
    setAnimatingId(cat._id);
    try {
      await new Promise((r) => setTimeout(r, 260));
      const res  = await fetch(`${ADMIN_API}/${cat._id}/toggle`, { method: "PATCH", headers: { ...authHeaders(), "Content-Type": "application/json" } });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      const data = await res.json();
      setCategories((prev) =>
        prev.map((c) =>
          c._id === cat._id
            ? { ...c, isActive: data.isActive, subCategories: (c.subCategories || []).map((s) => ({ ...s, isActive: data.isActive })) }
            : c
        )
      );
      showToast(data.message || `"${cat.name}" ${data.isActive ? "activated" : "deactivated"}`);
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
      const res = await fetch(`${ADMIN_API}/${id}`, { method: "DELETE", headers: { ...authHeaders(), "Content-Type": "application/json" } });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      setCategories((prev) => prev.filter((c) => c._id !== id));
      showToast("Category deleted");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(search.toLowerCase())
  );
  const active   = filtered.filter((c) =>  c.isActive);
  const inactive = filtered.filter((c) => !c.isActive);

  const commonCardProps = {
    onEdit:   (c) => { setEditCat(c); setShowModal(true); },
    onDelete: (c) => setDeleteConfirm(c),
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
        .cat-card:hover .card-actions { opacity: 1; }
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
        title="Delete Category"
        message={`Delete "${deleteConfirm?.name}"? This is blocked if sub-categories still exist.`}
        onConfirm={() => handleDelete(deleteConfirm._id)}
        onCancel={() => setDeleteConfirm(null)}
        isLoading={isDeleting}
      />

      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 sm:h-16">
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900 m-0">Category Groups</h1>
            <p className="text-xs text-slate-400 m-0">Tiles · Tile Accessories · Promotional</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#036aa1]/10 text-[#036aa1] border border-[#036aa1]/20">
              {active.length} Active
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-400 border border-slate-200">
              {inactive.length} Inactive
            </span>
            <button
              onClick={() => { setEditCat(null); setShowModal(true); }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#036aa1] text-white border-none rounded-lg text-[13px] font-semibold cursor-pointer hover:bg-[#024a70] transition-colors"
            >
              <Plus size={16} /> Add Category
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        <div className="mb-6 sm:mb-7">
          <div className="relative max-w-[420px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text" placeholder="Search categories…" value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 sm:py-3 border border-slate-200 rounded-lg text-[13px] text-slate-900 bg-white outline-none shadow-sm focus:border-[#036aa1] focus:ring-1 focus:ring-[#036aa1] transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-none border-none cursor-pointer text-slate-400 hover:text-[#036aa1] transition-colors"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3.5 py-20 text-slate-400">
            <Loader2 size={28} className="animate-spin" />
            <span className="text-sm">Loading categories…</span>
          </div>
        ) : (
          <div className="flex flex-col gap-8 sm:gap-9">
            <Section
              title="Active" count={active.length} accentColor="#036aa1" icon={Power}
              description="Visible on store — click Off to deactivate"
              items={active} {...commonCardProps}
            />

            {inactive.length > 0 && (
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase whitespace-nowrap">
                  Inactive — {inactive.length}
                </span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
            )}

            {inactive.length > 0 && (
              <Section
                title="Inactive" count={inactive.length} accentColor="#94a3b8" icon={PowerOff}
                description="Hidden from store — click On to restore"
                items={inactive} {...commonCardProps}
              />
            )}
          </div>
        )}
      </div>

      {showModal && (
        <CategoryModal
          editCategory={editCat}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            fetchCategories();
            showToast(editCat ? "Category updated" : "Category created");
          }}
        />
      )}
    </div>
  );
}