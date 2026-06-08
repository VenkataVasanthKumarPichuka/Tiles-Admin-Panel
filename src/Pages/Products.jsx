import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Package,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ToggleLeft,
  ToggleRight,
  PlusCircle,
  Trash,
  Power,
  PowerOff,
  Tag,
  Layers,
  Star,
  Flame,
  BadgePercent,
  RefreshCw,
  ChevronDown,
  LayoutGrid,
  List,
  FolderOpen,
} from "lucide-react";

// ─── ENDPOINTS ────────────────────────────────────────────────────────────────
const BASE = "https://tiles-backend-ecommerce.onrender.com";
const ADMIN_API = `${BASE}/api/admin/products`;
const CAT_API = `${BASE}/api/categories`;
const SUB_API = `${BASE}/api/subcategories`;

const getToken = () =>
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  "";
const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

const imgUrl = (p) => {
  if (!p || typeof p !== "string") return null;
  if (p.startsWith("http://") || p.startsWith("https://")) return p;
  return `${BASE}${p.startsWith("/") ? "" : "/"}${p}`;
};

// ─── FALLBACK IMAGE ───────────────────────────────────────────────────────────
// v2 fix: setStatus("loading") is called before setRetrySrc to avoid flicker
const FallbackImage = ({ src, alt, style }) => {
  const [status, setStatus] = useState("loading");
  const [retrySrc, setRetrySrc] = useState(src);
  const retryCount = useRef(0);
  const retryTimer = useRef(null);

  useEffect(() => {
    setStatus("loading");
    setRetrySrc(src);
    retryCount.current = 0;
    return () => clearTimeout(retryTimer.current);
  }, [src]);

  const handleError = () => {
    if (retryCount.current < 2) {
      retryCount.current += 1;
      retryTimer.current = setTimeout(() => {
        setRetrySrc(`${src}?retry=${retryCount.current}`);
        setStatus("loading");
      }, 1500 * retryCount.current);
    } else setStatus("error");
  };

  if (!src)
    return (
      <div
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
        }}
      >
        <ImageIcon size={Math.round((style?.width || 52) * 0.35)} color="#cbd5e1" />
      </div>
    );

  return (
    <div style={{ ...style, position: "relative", overflow: "hidden" }}>
      {status === "loading" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.4s infinite",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ImageIcon size={Math.round((style?.width || 52) * 0.3)} color="#cbd5e1" />
        </div>
      )}
      {status === "error" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#f8fafc",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <ImageIcon size={Math.round((style?.width || 52) * 0.3)} color="#cbd5e1" />
          <span style={{ fontSize: 9, color: "#94a3b8", fontWeight: 500 }}>No image</span>
        </div>
      )}
      <img
        src={retrySrc}
        alt={alt || ""}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: status === "loaded" ? 1 : 0,
          transition: "opacity 0.25s ease",
          position: "absolute",
          inset: 0,
        }}
        onLoad={() => setStatus("loaded")}
        onError={handleError}
      />
    </div>
  );
};

// ─── ENUMS ────────────────────────────────────────────────────────────────────
const SIZE_OPTIONS = [
  "30X30 CM", "30X60 CM", "40X40 CM", "45X45 CM", "60X60 CM",
  "60X90 CM", "60X120 CM", "75X150 CM", "80X80 CM", "80X120 CM",
  "100X100 CM", "120X120 CM", "120X260 CM", "120X280 CM",
];
const FINISH_OPTIONS = [
  "MATT", "GLOSS", "POLISHED", "SATIN", "TEXTURED",
  "HONED", "LAPPATO", "BRUSHED", "RUSTIC", "SEMI-POLISHED",
];
// v2 addition: "Glass" added to MATERIAL_OPTIONS
const MATERIAL_OPTIONS = [
  "Porcelain", "Ceramic", "Natural Stone", "Marble", "Slate",
  "Limestone", "Travertine", "Quartzite", "Vitrified", "Glass",
];
const THICKNESS_OPTIONS = [
  "6 mm", "7.2 mm", "8 mm", "9 mm", "9.5 mm", "10 mm",
  "10.5 mm", "11 mm", "12 mm", "14 mm", "18 mm", "20 mm",
];
const COLOR_OPTIONS = [
  "Grey", "Light Grey", "Dark Grey", "Anthracite", "White", "Off White",
  "Cream", "Beige", "Sand", "Brown", "Taupe", "Black", "Charcoal",
  "Blue", "Navy", "Green", "Terracotta", "Rust", "Gold", "Silver", "Multi", "Natural",
];
const SUITABLE_OPTIONS = ["Wall", "Floor", "Outdoor", "Bathroom", "Kitchen", "Commercial", "Hallway"];
const ITEMS_PER_PAGE = 10;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const safeInputVal = (val, maxReasonable = 10000) => {
  if (val === null || val === undefined || val === "") return "";
  const n = Number(val);
  if (isNaN(n) || n > maxReasonable) return "";
  return parseFloat(n.toFixed(4)).toString();
};
const isCorrupted = (val, max = 10000) => {
  const n = Number(val);
  return !isNaN(n) && n > max;
};
const blankVariant = () => ({
  size: "",
  price: "",
  compareAtPrice: "",
  stock: "",
  sqmPerBox: "",
  tilesPerBox: "",
  weightPerBox: "",
  isAvailable: true,
});
const blankForm = () => ({
  name: "",
  description: "",
  shortDescription: "",
  tags: "",
  metaTitle: "",
  metaDescription: "",
  isActive: true,
  isFeatured: false,
  isNewArrival: false,
  isOnSale: false,
  specifications: { finish: "", material: "", thickness: "", color: "", suitableFor: [] },
  categories: [],
  variants: [blankVariant()],
});

// ─── TOAST ────────────────────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  const ok = type === "success";
  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "14px 20px",
        borderRadius: 14,
        maxWidth: 380,
        background: ok ? "#f0fdf4" : "#fef2f2",
        border: `1.5px solid ${ok ? "#86efac" : "#fca5a5"}`,
        color: ok ? "#15803d" : "#b91c1c",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        fontFamily: "'DM Sans',sans-serif",
        fontSize: 14,
        fontWeight: 500,
        animation: "toastIn 0.25s ease",
      }}
    >
      {ok ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
      {message}
    </div>
  );
};

// ─── CONFIRM MODAL ────────────────────────────────────────────────────────────
const ConfirmModal = ({ isOpen, name, onConfirm, onCancel, isLoading }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={onCancel}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(15,23,42,0.5)",
          backdropFilter: "blur(6px)",
        }}
      />
      <div
        style={{
          position: "relative",
          background: "#fff",
          borderRadius: 18,
          padding: 28,
          width: "100%",
          maxWidth: 380,
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
          fontFamily: "'DM Sans',sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "#fef2f2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AlertCircle size={20} color="#dc2626" />
          </div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#0f172a" }}>
            Delete Product Permanently?
          </h3>
        </div>
        <p style={{ margin: "0 0 22px", fontSize: 14, color: "#64748b", lineHeight: 1.65 }}>
          "<strong>{name}</strong>" will be <strong>permanently removed</strong>. This action{" "}
          <strong style={{ color: "#dc2626" }}>cannot be undone</strong>.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onCancel} disabled={isLoading} style={S.ghost}>Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} style={S.danger}>
            {isLoading && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}{" "}
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── PRODUCT MODAL ────────────────────────────────────────────────────────────
function ProductModal({ editProduct, parentGroups, onClose, onSuccess }) {
  const isEdit = Boolean(editProduct);
  const [form, setForm] = useState(() => {
    if (!isEdit) return blankForm();
    const p = editProduct;
    return {
      name: p.name || "",
      description: p.description || "",
      shortDescription: p.shortDescription || "",
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : "",
      metaTitle: p.metaTitle || "",
      metaDescription: p.metaDescription || "",
      isActive: p.isActive !== false,
      isFeatured: !!p.isFeatured,
      isNewArrival: !!p.isNewArrival,
      isOnSale: !!p.isOnSale,
      specifications: {
        finish: p.specifications?.finish || "",
        material: p.specifications?.material || "",
        thickness: p.specifications?.thickness || "",
        color: p.specifications?.color || "",
        suitableFor: p.specifications?.suitableFor || [],
      },
      categories: (p.categories || []).map((c) => c._id || c),
      variants: p.variants?.length
        ? p.variants.map((v) => ({
            size: v.size || "",
            sku: v.sku || "",
            price: safeInputVal(v.price, 99999),
            compareAtPrice: safeInputVal(v.compareAtPrice, 99999),
            stock: v.stock != null ? String(Math.max(0, Math.round(Number(v.stock) || 0))) : "",
            sqmPerBox: safeInputVal(v.sqmPerBox, 100),
            tilesPerBox: v.tilesPerBox != null ? String(Math.max(0, Math.round(Number(v.tilesPerBox) || 0))) : "",
            weightPerBox: safeInputVal(v.weightPerBox, 500),
            isAvailable: v.isAvailable !== false,
          }))
        : [blankVariant()],
    };
  });

  const hasCorruptedData =
    isEdit &&
    editProduct?.variants?.some(
      (v) =>
        isCorrupted(v.sqmPerBox, 100) ||
        isCorrupted(v.tilesPerBox, 1000) ||
        isCorrupted(v.weightPerBox, 500),
    );

  const [selectedParentId, setSelectedParentId] = useState("");
  const [subCatOptions, setSubCatOptions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSub] = useState(false);
  const [activeTab, setActiveTab] = useState(hasCorruptedData ? "variants" : "basic");
  const [newImages, setNewImages] = useState([]);
  // v2 fix: use Set instead of array for O(1) lookup & no duplicates
  const [deletedImageIds, setDeletedImageIds] = useState(new Set());
  const blobUrlsRef = useRef([]);

  useEffect(
    () => () => {
      blobUrlsRef.current.forEach((u) => { try { URL.revokeObjectURL(u); } catch (_) {} });
    },
    [],
  );

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const entries = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      blobUrlsRef.current.push(previewUrl);
      return { file, previewUrl };
    });
    setNewImages((prev) => [...prev, ...entries]);
    e.target.value = "";
  };

  const removeNewImage = (idx) =>
    setNewImages((prev) => {
      const updated = [...prev];
      const removed = updated.splice(idx, 1)[0];
      try { URL.revokeObjectURL(removed.previewUrl); } catch (_) {}
      return updated;
    });

  // v2 fix: uses Set.has() instead of Array.includes()
  const removeExistingImage = (imgId) =>
    setDeletedImageIds((prev) => new Set([...prev, imgId]));

  const visibleExistingImages = (editProduct?.images || []).filter(
    (img) => !deletedImageIds.has(img._id || img.url),
  );

  useEffect(() => {
    const fn = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  useEffect(() => {
    if (!selectedParentId) { setSubCatOptions([]); return; }
    const parent = parentGroups.find((g) => g._id === selectedParentId);
    if (!parent) return;
    setLoadingSubs(true);
    fetch(`${SUB_API}?parent=${parent.slug}`)
      .then((r) => r.json())
      .then((d) => setSubCatOptions(Array.isArray(d.subCategories) ? d.subCategories : []))
      .catch(() => setSubCatOptions([]))
      .finally(() => setLoadingSubs(false));
  }, [selectedParentId, parentGroups]);

  const setSpec = (key, val) =>
    setForm((f) => ({ ...f, specifications: { ...f.specifications, [key]: val } }));

  const toggleSuitable = (val) =>
    setSpec(
      "suitableFor",
      form.specifications.suitableFor.includes(val)
        ? form.specifications.suitableFor.filter((x) => x !== val)
        : [...form.specifications.suitableFor, val],
    );

  const toggleSubCat = (id) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(id)
        ? f.categories.filter((x) => x !== id)
        : [...f.categories, id],
    }));

  const setVariant = (i, key, val) =>
    setForm((f) => {
      const vs = [...f.variants];
      vs[i] = { ...vs[i], [key]: val };
      return { ...f, variants: vs };
    });

  const addVariant = () =>
    setForm((f) => ({ ...f, variants: [...f.variants, blankVariant()] }));

  const removeVariant = (i) =>
    setForm((f) => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.variants.length) e.variants = "At least one variant required";
    form.variants.forEach((v, i) => {
      if (!v.size) e[`v${i}_size`] = "Required";
      if (v.price === "") e[`v${i}_price`] = "Required";
      if (v.stock === "") e[`v${i}_stock`] = "Required";
      if (v.sqmPerBox === "") e[`v${i}_sqm`] = "Required";
      if (v.tilesPerBox === "") e[`v${i}_tiles`] = "Required";
    });
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) { setActiveTab("variants"); return; }
    setSub(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description);
      fd.append("shortDescription", form.shortDescription);
      fd.append("metaTitle", form.metaTitle);
      fd.append("metaDescription", form.metaDescription);
      fd.append("isActive", String(form.isActive));
      fd.append("isFeatured", String(form.isFeatured));
      fd.append("isNewArrival", String(form.isNewArrival));
      fd.append("isOnSale", String(form.isOnSale));
      fd.append("tags", form.tags.trim());
      fd.append(
        "specifications",
        JSON.stringify({
          ...form.specifications,
          finish: form.specifications.finish?.toUpperCase() || "",
        }),
      );
      fd.append("categories", JSON.stringify(form.categories));
      fd.append(
        "variants",
        JSON.stringify(
          form.variants.map((v) => ({
            size: v.size,
            ...(v.sku && v.sku.trim() ? { sku: v.sku.trim() } : {}),
            isAvailable: v.isAvailable,
            price: parseFloat(Number(v.price).toFixed(2)),
            compareAtPrice: v.compareAtPrice !== "" ? parseFloat(Number(v.compareAtPrice).toFixed(2)) : null,
            stock: Math.max(0, Math.round(Number(v.stock) || 0)),
            sqmPerBox: parseFloat(Number(v.sqmPerBox).toFixed(4)),
            tilesPerBox: Math.max(0, Math.round(Number(v.tilesPerBox) || 0)),
            weightPerBox: v.weightPerBox !== "" ? parseFloat(Number(v.weightPerBox).toFixed(2)) : null,
          })),
        ),
      );
      newImages.forEach(({ file }) => fd.append("images", file));
      // v2 fix: deletedImageIds is now a Set, use .size not .length
      if (deletedImageIds.size > 0)
        fd.append("deleteImages", JSON.stringify([...deletedImageIds]));

      const url = isEdit ? `${ADMIN_API}/${editProduct._id}` : ADMIN_API;
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: authHeaders(), body: fd });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Save failed");
      }
      onSuccess();
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSub(false);
    }
  };

  const TABS = [
    { id: "basic", label: "Basic Info" },
    { id: "specs", label: "Specifications" },
    { id: "variants", label: `Variants (${form.variants.length})${hasCorruptedData ? " ⚠️" : ""}` },
    { id: "settings", label: "Settings" },
  ];
  const totalImageCount = visibleExistingImages.length + newImages.length;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "24px 16px",
        overflowY: "auto",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,0.5)",
          backdropFilter: "blur(6px)",
        }}
      />
      <div
        style={{
          position: "relative",
          background: "#fff",
          borderRadius: 20,
          width: "100%",
          maxWidth: 780,
          boxShadow: "0 24px 80px rgba(0,0,0,0.18)",
          fontFamily: "'DM Sans',sans-serif",
          zIndex: 1,
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 28px 0",
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <div style={{ paddingBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "#0f172a" }}>
              {isEdit ? "Edit Product" : "Add New Product"}
            </h3>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "#94a3b8" }}>
              {isEdit ? `Editing: ${editProduct.name}` : "Fill in product details, specifications and size variants"}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: 9,
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 10,
              cursor: "pointer",
              display: "flex",
              marginBottom: 16,
            }}
          >
            <X size={17} color="#64748b" />
          </button>
        </div>

        {/* Tabs — v2 theme: #0070ad active color */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #f1f5f9",
            padding: "0 28px",
            gap: 4,
          }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "13px 18px",
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "'DM Sans',sans-serif",
                color: activeTab === tab.id ? "#0070ad" : "#6b8fa3",
                borderBottom: `2px solid ${activeTab === tab.id ? "#0070ad" : "transparent"}`,
                marginBottom: -1,
                transition: "color 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: 28, minHeight: 380 }}>
            {/* Corrupted data warning */}
            {hasCorruptedData && activeTab === "variants" && (
              <div
                style={{
                  marginBottom: 16,
                  padding: "12px 16px",
                  background: "#fffbeb",
                  border: "1.5px solid #fcd34d",
                  borderRadius: 10,
                  fontSize: 13,
                  color: "#92400e",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Corrupted data detected</strong> — Some fields had invalid values and have been cleared.
                  Please re-enter before saving.
                </div>
              </div>
            )}

            {/* Submit error */}
            {errors.submit && (
              <div
                style={{
                  marginBottom: 18,
                  padding: "12px 14px",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: 10,
                  fontSize: 13,
                  color: "#b91c1c",
                  display: "flex",
                  gap: 8,
                }}
              >
                <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                {errors.submit}
              </div>
            )}

            {/* ── BASIC INFO TAB ── */}
            {activeTab === "basic" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <label style={S.label}>
                    Product Name <span style={{ color: "#f43f5e" }}>*</span>
                  </label>
                  <input
                    autoFocus
                    type="text"
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: null }); }}
                    placeholder="e.g. Marble Look Porcelain Tile 60x60cm"
                    style={S.input(!!errors.name)}
                  />
                  {errors.name && (
                    <p style={S.err}><AlertCircle size={11} />{errors.name}</p>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={S.label}>Short Description</label>
                    <input
                      type="text"
                      value={form.shortDescription}
                      onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                      placeholder="One-line summary"
                      style={S.input(false)}
                    />
                  </div>
                  <div>
                    <label style={S.label}>
                      Tags <span style={{ color: "#94a3b8", fontWeight: 400 }}>(comma-separated)</span>
                    </label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      placeholder="marble, polished, grey"
                      style={S.input(false)}
                    />
                  </div>
                </div>

                <div>
                  <label style={S.label}>Full Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Detailed product description…"
                    style={{ ...S.input(false), resize: "vertical", lineHeight: 1.6 }}
                  />
                </div>

                {/* Category selector — v2 theme: #0070ad selected */}
                <div style={{ background: "#f8fafc", borderRadius: 12, padding: 18, border: "1px solid #e2e8f0" }}>
                  <label style={{ ...S.label, marginBottom: 14 }}>
                    <Layers size={13} style={{ verticalAlign: "middle", marginRight: 5, color: "#0070ad" }} />
                    Category &amp; Sub-category
                  </label>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ ...S.label, color: "#64748b", fontSize: 11, marginBottom: 8 }}>
                      Step 1 — Select parent group
                    </label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {parentGroups.map((g) => (
                        <button
                          key={g._id}
                          type="button"
                          onClick={() => setSelectedParentId(g._id === selectedParentId ? "" : g._id)}
                          style={{
                            padding: "7px 14px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: "pointer",
                            background: selectedParentId === g._id ? "#0070ad" : "#fff",
                            color: selectedParentId === g._id ? "#fff" : "#6b8fa3",
                            border: `1.5px solid ${selectedParentId === g._id ? "#0070ad" : "rgba(0,112,173,0.2)"}`,
                            transition: "all 0.15s",
                          }}
                        >
                          {g.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ ...S.label, color: "#64748b", fontSize: 11, marginBottom: 8 }}>
                      Step 2 — Select sub-categories
                      {form.categories.length > 0 && (
                        <span
                          style={{
                            marginLeft: 8,
                            padding: "1px 8px",
                            borderRadius: 10,
                            fontSize: 11,
                            background: "#f0fdfa",
                            color: "#0f766e",
                            border: "1px solid #99f6e4",
                          }}
                        >
                          {form.categories.length} selected
                        </span>
                      )}
                    </label>
                    {!selectedParentId ? (
                      <p style={{ fontSize: 12, color: "#94a3b8", margin: 0, padding: "10px 12px", background: "#fff", borderRadius: 8, border: "1px dashed #e2e8f0" }}>
                        Select a parent group above
                      </p>
                    ) : loadingSubs ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#94a3b8", padding: "10px 0" }}>
                        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Loading…
                      </div>
                    ) : subCatOptions.length === 0 ? (
                      <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>No sub-categories in this group yet</p>
                    ) : (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {subCatOptions.map((sub) => {
                          const sel = form.categories.includes(sub._id);
                          return (
                            <button
                              key={sub._id}
                              type="button"
                              onClick={() => toggleSubCat(sub._id)}
                              style={{
                                padding: "7px 14px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 500,
                                cursor: "pointer",
                                background: sel ? "#f0fdfa" : "#fff",
                                color: sel ? "#0f766e" : "#475569",
                                border: `1.5px solid ${sel ? "#0f766e" : "#e2e8f0"}`,
                                display: "flex",
                                alignItems: "center",
                                gap: 5,
                                transition: "all 0.15s",
                              }}
                            >
                              <Tag size={10} />
                              {sub.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Image upload */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <label style={S.label}>Product Images</label>
                    {totalImageCount > 0 && (
                      <span style={{ fontSize: 12, color: "#64748b" }}>
                        {totalImageCount} image{totalImageCount !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      border: "2px dashed #e2e8f0",
                      borderRadius: 12,
                      padding: "18px 22px",
                      cursor: "pointer",
                      background: "#f8fafc",
                      textAlign: "center",
                      transition: "border-color 0.15s,background 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#0070ad"; e.currentTarget.style.background = "#eff8ff"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.background = "#f8fafc"; }}
                  >
                    <input type="file" multiple accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={handleFileSelect} />
                    <div style={{ width: 36, height: 36, borderRadius: 9, background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Plus size={18} color="#94a3b8" />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, color: "#0f172a", fontWeight: 600 }}>Click to add images</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "#94a3b8" }}>PNG, JPG, WEBP · Max 5MB each</p>
                    </div>
                  </label>

                  {/* Existing images */}
                  {isEdit && visibleExistingImages.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Existing Images
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {visibleExistingImages.map((img, idx) => {
                          const imgId = img._id || img.url;
                          return (
                            <div key={imgId} style={{ position: "relative", flexShrink: 0 }}>
                              <div style={{ width: 76, height: 76, borderRadius: 12, overflow: "hidden", border: `2px solid ${img.isPrimary ? "#0070ad" : "#e2e8f0"}` }}>
                                <FallbackImage src={imgUrl(img.url)} alt={img.altText || `img-${idx}`} style={{ width: 76, height: 76 }} />
                              </div>
                              {/* v2: PRIMARY badge with gradient */}
                              {img.isPrimary && (
                                <span
                                  style={{
                                    position: "absolute",
                                    bottom: 4,
                                    left: 4,
                                    padding: "1px 5px",
                                    borderRadius: 5,
                                    fontSize: 9,
                                    fontWeight: 700,
                                    background: "linear-gradient(135deg, #005078, #0070ad)",
                                    color: "#fff",
                                    pointerEvents: "none",
                                  }}
                                >
                                  PRIMARY
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => removeExistingImage(imgId)}
                                style={{
                                  position: "absolute",
                                  top: -8,
                                  right: -8,
                                  width: 24,
                                  height: 24,
                                  background: "#dc2626",
                                  color: "#fff",
                                  border: "2.5px solid #fff",
                                  borderRadius: "50%",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
                                }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* New images to upload */}
                  {newImages.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: "#6366f1", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        New Images to Upload ({newImages.length})
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {newImages.map((item, idx) => (
                          <div key={idx} style={{ position: "relative", flexShrink: 0 }}>
                            <div style={{ width: 76, height: 76, borderRadius: 12, overflow: "hidden", border: "2px solid #c7d2fe" }}>
                              <img src={item.previewUrl} alt={`new-${idx}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </div>
                            <span style={{ position: "absolute", bottom: 4, left: 4, padding: "1px 5px", borderRadius: 5, fontSize: 9, fontWeight: 700, background: "#6366f1", color: "#fff", pointerEvents: "none" }}>
                              NEW
                            </span>
                            <button
                              type="button"
                              onClick={() => removeNewImage(idx)}
                              style={{
                                position: "absolute",
                                top: -8,
                                right: -8,
                                width: 24,
                                height: 24,
                                background: "#dc2626",
                                color: "#fff",
                                border: "2.5px solid #fff",
                                borderRadius: "50%",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {totalImageCount === 0 && (
                    <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 10, textAlign: "center" }}>
                      No images yet — click above to upload
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ── SPECIFICATIONS TAB ── */}
            {activeTab === "specs" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={S.label}>Finish</label>
                    <select value={form.specifications.finish} onChange={(e) => setSpec("finish", e.target.value)} style={S.select}>
                      <option value="">Select finish type</option>
                      {FINISH_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={S.label}>Material</label>
                    <select value={form.specifications.material} onChange={(e) => setSpec("material", e.target.value)} style={S.select}>
                      <option value="">Select material</option>
                      {MATERIAL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={S.label}>Thickness</label>
                    <select value={form.specifications.thickness} onChange={(e) => setSpec("thickness", e.target.value)} style={S.select}>
                      <option value="">Select thickness</option>
                      {THICKNESS_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={S.label}>Colour</label>
                    <select value={form.specifications.color} onChange={(e) => setSpec("color", e.target.value)} style={S.select}>
                      <option value="">Select colour</option>
                      {COLOR_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={S.label}>Suitable For</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {SUITABLE_OPTIONS.map((opt) => {
                      const sel = form.specifications.suitableFor.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleSuitable(opt)}
                          style={{
                            padding: "8px 16px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: "pointer",
                            background: sel ? "#eff6ff" : "#f8fafc",
                            color: sel ? "#2563eb" : "#64748b",
                            border: `1.5px solid ${sel ? "#2563eb" : "#e2e8f0"}`,
                            transition: "all 0.15s",
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={S.label}>Meta Title</label>
                    <input type="text" value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} placeholder="SEO title" style={S.input(false)} />
                  </div>
                  <div>
                    <label style={S.label}>Meta Description</label>
                    <input type="text" value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} placeholder="SEO description" style={S.input(false)} />
                  </div>
                </div>
              </div>
            )}

            {/* ── VARIANTS TAB ── */}
            {activeTab === "variants" && (
              <div>
                {errors.variants && (
                  <div style={{ marginBottom: 14, padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 9, fontSize: 13, color: "#b91c1c" }}>
                    {errors.variants}
                  </div>
                )}
                <p style={{ margin: "0 0 16px", fontSize: 13, color: "#64748b" }}>
                  Each tile size is a separate variant with its own price, stock and box specifications.
                </p>
                {form.variants.map((v, i) => (
                  <div key={i} style={{ border: "1.5px solid #e2e8f0", borderRadius: 14, padding: 18, marginBottom: 14, background: "#fafafa" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #005078, #0070ad)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
                          {v.size ? `${v.size} — ${v.sku || "No SKU"}` : `Variant ${i + 1}`}
                        </span>
                      </div>
                      {form.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(i)}
                          style={{ padding: "5px 10px", borderRadius: 7, background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, fontFamily: "'DM Sans',sans-serif" }}
                        >
                          <Trash size={12} /> Remove
                        </button>
                      )}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={S.label}>Tile Size <span style={{ color: "#f43f5e" }}>*</span></label>
                        <select
                          value={v.size}
                          onChange={(e) => setVariant(i, "size", e.target.value)}
                          style={{ ...S.select, borderColor: errors[`v${i}_size`] ? "#fca5a5" : "#e2e8f0" }}
                        >
                          <option value="">Select size</option>
                          {SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {errors[`v${i}_size`] && <p style={S.err}><AlertCircle size={11} />Required</p>}
                      </div>
                      <div>
                        <label style={S.label}>SKU</label>
                        <div style={{ width: "100%", padding: "10px 13px", border: "1.5px solid #e2e8f0", borderRadius: 9, background: "#f8fafc", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 42 }}>
                          <span style={{ fontFamily: "monospace", fontSize: 12, letterSpacing: "0.05em", color: v.sku ? "#0f172a" : "#94a3b8" }}>
                            {v.sku || "Auto-generated on save"}
                          </span>
                          {v.sku && (
                            <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 8, background: "#f0fdfa", color: "#0f766e", border: "1px solid #99f6e4", fontWeight: 700, flexShrink: 0, fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>
                              Permanent
                            </span>
                          )}
                        </div>
                        <p style={{ margin: "3px 0 0", fontSize: 11, color: "#94a3b8" }}>
                          {v.sku ? "Locked — never changes after creation" : "Generated automatically when you save"}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={S.label}>Price/Box (£) <span style={{ color: "#f43f5e" }}>*</span></label>
                        <div style={{ position: "relative" }}>
                          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", fontSize: 13, color: "#64748b", fontWeight: 600, pointerEvents: "none" }}>£</span>
                          <input type="number" min="0" step="0.01" value={v.price} onChange={(e) => setVariant(i, "price", e.target.value)} placeholder="0.00" style={{ ...S.input(!!errors[`v${i}_price`]), paddingLeft: 26 }} />
                        </div>
                        {errors[`v${i}_price`] && <p style={S.err}><AlertCircle size={11} />Required</p>}
                      </div>
                      <div>
                        <label style={S.label}>Compare Price (£)</label>
                        <div style={{ position: "relative" }}>
                          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", fontSize: 13, color: "#64748b", fontWeight: 600, pointerEvents: "none" }}>£</span>
                          <input type="number" min="0" step="0.01" value={v.compareAtPrice} onChange={(e) => setVariant(i, "compareAtPrice", e.target.value)} placeholder="RRP / was price" style={{ ...S.input(false), paddingLeft: 26 }} />
                        </div>
                      </div>
                      <div>
                        <label style={S.label}>Stock (boxes) <span style={{ color: "#f43f5e" }}>*</span></label>
                        <input type="number" min="0" step="1" value={v.stock} onChange={(e) => setVariant(i, "stock", e.target.value)} placeholder="0" style={S.input(!!errors[`v${i}_stock`])} />
                        {errors[`v${i}_stock`] && <p style={S.err}><AlertCircle size={11} />Required</p>}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={S.label}>
                          m² per Box <span style={{ color: "#f43f5e" }}>*</span>
                          {v.sqmPerBox === "" && isEdit && (
                            <span style={{ marginLeft: 6, padding: "1px 7px", borderRadius: 8, fontSize: 10, fontWeight: 600, background: "#fffbeb", color: "#92400e", border: "1px solid #fcd34d" }}>
                              Re-enter
                            </span>
                          )}
                        </label>
                        <input
                          type="number" min="0" max="100" step="0.0001" value={v.sqmPerBox}
                          onChange={(e) => setVariant(i, "sqmPerBox", e.target.value)}
                          placeholder="e.g. 0.9, 1.44"
                          style={{ ...S.input(!!errors[`v${i}_sqm`]), borderColor: v.sqmPerBox === "" && isEdit ? "#fcd34d" : undefined }}
                        />
                        {errors[`v${i}_sqm`] && <p style={S.err}><AlertCircle size={11} />Required</p>}
                        <p style={{ margin: "3px 0 0", fontSize: 11, color: "#94a3b8" }}>m² covered by one box</p>
                      </div>
                      <div>
                        <label style={S.label}>Tiles per Box <span style={{ color: "#f43f5e" }}>*</span></label>
                        <input type="number" min="1" max="1000" step="1" value={v.tilesPerBox} onChange={(e) => setVariant(i, "tilesPerBox", e.target.value)} placeholder="e.g. 4, 5" style={S.input(!!errors[`v${i}_tiles`])} />
                        {errors[`v${i}_tiles`] && <p style={S.err}><AlertCircle size={11} />Required</p>}
                      </div>
                      <div>
                        <label style={S.label}>Weight/Box (kg)</label>
                        <input type="number" min="0" max="500" step="0.1" value={v.weightPerBox} onChange={(e) => setVariant(i, "weightPerBox", e.target.value)} placeholder="optional" style={S.input(false)} />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setVariant(i, "isAvailable", !v.isAvailable)}
                      style={{ display: "flex", alignItems: "center", gap: 7, background: "none", border: "none", cursor: "pointer", padding: 0, color: v.isAvailable ? "#0f766e" : "#94a3b8", fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 500 }}
                    >
                      {v.isAvailable ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                      {v.isAvailable ? "Available for purchase" : "Not available"}
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addVariant}
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "12px 16px", border: "2px dashed #99f6e4", borderRadius: 12, background: "#f0fdfa", color: "#0f766e", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
                >
                  <PlusCircle size={16} /> Add Another Size Variant
                </button>
              </div>
            )}

            {/* ── SETTINGS TAB ── */}
            {activeTab === "settings" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ margin: "0 0 6px", fontSize: 13, color: "#64748b" }}>
                  Control visibility and how this product appears across the store.
                </p>
                {[
                  { key: "isActive", label: "Active", desc: "Show this product on the store", icon: Power },
                  { key: "isFeatured", label: "Featured", desc: "Highlight in featured sections", icon: Star },
                  { key: "isNewArrival", label: "New Arrival", desc: "Show in the New Arrivals collection", icon: Flame },
                  { key: "isOnSale", label: "On Sale", desc: "Tag as discounted / promotional product", icon: BadgePercent },
                ].map(({ key, label, desc, icon: Icon }) => (
                  <div
                    key={key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "16px 18px",
                      border: `1.5px solid ${form[key] ? "#99f6e4" : "#e2e8f0"}`,
                      borderRadius: 12,
                      background: form[key] ? "#f0fdfa" : "#fff",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 10, background: form[key] ? "#0f766e" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
                        <Icon size={17} color={form[key] ? "#fff" : "#94a3b8"} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{label}</p>
                        <p style={{ margin: "1px 0 0", fontSize: 12, color: "#94a3b8" }}>{desc}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, [key]: !f[key] }))}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: form[key] ? "#0f766e" : "#94a3b8" }}
                    >
                      {form[key] ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "space-between",
              padding: "18px 28px",
              borderTop: "1px solid #f1f5f9",
              background: "#fafafa",
              borderRadius: "0 0 20px 20px",
            }}
          >
            <div>
              {TABS.map((tab, idx) =>
                idx > 0 && (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(TABS[idx - 1].id)}
                    style={{ ...S.ghost, display: activeTab === tab.id ? "inline-flex" : "none" }}
                  >
                    ← Back
                  </button>
                ),
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" onClick={onClose} style={S.ghost}>Cancel</button>
              {activeTab !== "settings" ? (
                <button
                  type="button"
                  onClick={() => { const idx = TABS.findIndex((t) => t.id === activeTab); setActiveTab(TABS[idx + 1].id); }}
                  style={S.primary}
                >
                  Next →
                </button>
              ) : (
                <button type="submit" disabled={submitting} style={S.primary}>
                  {submitting && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
                  {submitting ? (isEdit ? "Updating…" : "Creating…") : (isEdit ? "Update Product" : "Create Product")}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── PAGINATION ───────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, totalCount, perPage, onChange }) {
  if (totalPages <= 1) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderTop: "1px solid #f1f5f9", background: "#fafafa" }}>
      <span style={{ fontSize: 13, color: "#64748b" }}>
        Showing <strong style={{ color: "#0f172a" }}>{from}–{to}</strong> of{" "}
        <strong style={{ color: "#0f172a" }}>{totalCount}</strong>
      </span>
      <div style={{ display: "flex", gap: 5 }}>
        <button onClick={() => onChange(page - 1)} disabled={page === 1} style={pBtn(false)}>
          <ChevronLeft size={15} />
        </button>
        {pages.map((p) => (
          <button key={p} onClick={() => onChange(p)} style={pBtn(p === page)}>{p}</button>
        ))}
        <button onClick={() => onChange(page + 1)} disabled={page === totalPages} style={pBtn(false)}>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

// v2: active page button uses gradient
const pBtn = (a) => ({
  minWidth: 34,
  height: 34,
  padding: "0 10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 8,
  border: a ? "none" : "1px solid #e2e8f0",
  background: a ? "linear-gradient(135deg, #005078, #0070ad)" : "transparent",
  color: a ? "#fff" : "#64748b",
  fontSize: 13,
  fontWeight: a ? 600 : 400,
  cursor: "pointer",
  fontFamily: "'DM Sans',sans-serif",
});

// ─── CATEGORY FILTER PANEL ────────────────────────────────────────────────────
function CategoryFilterPanel({ parentGroups, selectedCategoryId, selectedSubCategoryId, onCategoryChange, onSubCategoryChange, productCounts }) {
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subCats, setSubCats] = useState([]);
  const [openCatId, setOpenCatId] = useState(null);

  useEffect(() => {
    if (!openCatId) { setSubCats([]); return; }
    const parent = parentGroups.find((g) => g._id === openCatId);
    if (!parent) return;
    setLoadingSubs(true);
    fetch(`${SUB_API}?parent=${parent.slug}`)
      .then((r) => r.json())
      .then((d) => setSubCats(Array.isArray(d.subCategories) ? d.subCategories : []))
      .catch(() => setSubCats([]))
      .finally(() => setLoadingSubs(false));
  }, [openCatId, parentGroups]);

  const handleParentClick = (catId) => {
    if (openCatId === catId) {
      setOpenCatId(null);
      onCategoryChange(null);
      onSubCategoryChange(null);
    } else {
      setOpenCatId(catId);
      onCategoryChange(catId);
      onSubCategoryChange(null);
    }
  };

  const handleSubClick = (subId) => {
    onSubCategoryChange(selectedSubCategoryId === subId ? null : subId);
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "14px 18px", marginBottom: 18, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <FolderOpen size={14} color="#0070ad" />
        <span style={{ fontSize: 12, fontWeight: 700, color: "#374151", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          Filter by Category
        </span>
        {(selectedCategoryId || selectedSubCategoryId) && (
          <button
            onClick={() => { setOpenCatId(null); onCategoryChange(null); onSubCategoryChange(null); }}
            style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, color: "#dc2626", background: "#fef2f2", border: "1px solid #fecaca", cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
          >
            <X size={10} /> Clear filter
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: openCatId && subCats.length > 0 ? 12 : 0 }}>
        {/* All Products */}
        <button
          onClick={() => { setOpenCatId(null); onCategoryChange(null); onSubCategoryChange(null); }}
          style={{
            padding: "6px 14px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            border: "none",
            fontFamily: "'DM Sans',sans-serif",
            background: !selectedCategoryId && !selectedSubCategoryId ? "#005078" : "#f1f5f9",
            color: !selectedCategoryId && !selectedSubCategoryId ? "#fff" : "#475569",
            boxShadow: !selectedCategoryId && !selectedSubCategoryId ? "0 2px 8px rgba(0,80,120,0.3)" : "none",
            transition: "all 0.15s",
          }}
        >
          All Products
        </button>

        {parentGroups.map((cat) => {
          const isOpen = openCatId === cat._id;
          const isActive = selectedCategoryId === cat._id;
          return (
            <button
              key={cat._id}
              onClick={() => handleParentClick(cat._id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 14px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'DM Sans',sans-serif",
                background: isActive || isOpen ? "#eff8ff" : "#f8fafc",
                color: isActive || isOpen ? "#0070ad" : "#64748b",
                border: `1.5px solid ${isActive || isOpen ? "#0070ad" : "#e2e8f0"}`,
                transition: "all 0.15s",
              }}
            >
              {cat.name}
              <ChevronDown size={11} style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }} />
            </button>
          );
        })}
      </div>

      {openCatId && (
        <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 10 }}>
          {loadingSubs ? (
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: "#94a3b8" }}>
              <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> Loading subcategories…
            </div>
          ) : subCats.length === 0 ? (
            <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>No subcategories in this group</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {subCats.map((sub) => {
                const isSel = selectedSubCategoryId === sub._id;
                return (
                  <button
                    key={sub._id}
                    onClick={() => handleSubClick(sub._id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "5px 12px",
                      borderRadius: 16,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "'DM Sans',sans-serif",
                      background: isSel ? "#0070ad" : "#eff8ff",
                      color: isSel ? "#fff" : "#0070ad",
                      border: `1.5px solid ${isSel ? "#0070ad" : "#bae0f7"}`,
                      transition: "all 0.15s",
                    }}
                  >
                    <Tag size={9} />
                    {sub.name}
                    {productCounts[sub._id] !== undefined && (
                      <span style={{ marginLeft: 3, padding: "0 5px", borderRadius: 8, fontSize: 10, background: isSel ? "rgba(255,255,255,0.25)" : "rgba(0,112,173,0.1)", color: "inherit", fontWeight: 700 }}>
                        {productCounts[sub._id]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [parentGroups, setParentGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [toast, setToast] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);
  const [productCounts, setProductCounts] = useState({});

  const showToast = (msg, type = "success") => setToast({ message: msg, type });

  const fetchProducts = useCallback(
    async (page = 1, q = "", status = "all", catId = null, subCatId = null) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: ITEMS_PER_PAGE });
        if (q) params.set("search", q);
        if (status !== "all") params.set("status", status);
        if (subCatId) params.set("categoryId", subCatId);
        else if (catId) params.set("categoryId", catId);
        const res = await fetch(`${ADMIN_API}?${params}`, { headers: authHeaders() });
        const data = await res.json();
        setProducts(Array.isArray(data.products) ? data.products : []);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      } catch {
        showToast("Failed to load products", "error");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchParentGroups = useCallback(async () => {
    try {
      const res = await fetch(CAT_API);
      const data = await res.json();
      setParentGroups(Array.isArray(data.categories) ? data.categories : []);
    } catch {}
  }, []);

  useEffect(() => { fetchProducts(1, "", "all"); fetchParentGroups(); }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setCurrentPage(1);
      fetchProducts(1, search, statusFilter, selectedCategoryId, selectedSubCategoryId);
    }, 380);
    return () => clearTimeout(t);
  }, [search, statusFilter, selectedCategoryId, selectedSubCategoryId]);

  const handlePageChange = (p) => {
    setCurrentPage(p);
    fetchProducts(p, search, statusFilter, selectedCategoryId, selectedSubCategoryId);
  };

  const handleCategoryChange = (catId) => { setSelectedCategoryId(catId); setSelectedSubCategoryId(null); setCurrentPage(1); };
  const handleSubCategoryChange = (subId) => { setSelectedSubCategoryId(subId); setCurrentPage(1); };

  const handleDelete = async (id) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`${ADMIN_API}/${id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      showToast("Product permanently deleted");
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setTotalCount((prev) => prev - 1);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const handleToggle = async (product) => {
    setToggling(product._id);
    try {
      const res = await fetch(`${ADMIN_API}/${product._id}/toggle`, { method: "PATCH", headers: authHeaders() });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message); }
      const data = await res.json();
      setProducts((prev) => prev.map((p) => p._id === product._id ? { ...p, isActive: data.isActive } : p));
      showToast(data.message);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setToggling(null);
    }
  };

  const stockBadge = (p) => {
    const s = typeof p.totalStock === "number" ? p.totalStock : 0;
    if (!p.isInStock || s === 0) return { label: "Out of Stock", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" };
    if (s < 10) return { label: "Low Stock", bg: "#fffbeb", color: "#92400e", border: "#fcd34d" };
    return { label: "In Stock", bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" };
  };

  const flagBadges = (p) => {
    const b = [];
    if (p.isFeatured) b.push({ label: "⭐ Featured", bg: "#fdf4ff", color: "#7c3aed", border: "#e9d5ff" });
    if (p.isNewArrival) b.push({ label: "🔥 New", bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" });
    if (p.isOnSale) b.push({ label: "% Sale", bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" });
    return b;
  };

  const activeCount = products.filter((p) => p.isActive).length;
  const inactiveCount = products.filter((p) => !p.isActive).length;
  const activeFilterLabel = selectedSubCategoryId
    ? null
    : selectedCategoryId
      ? parentGroups.find((g) => g._id === selectedCategoryId)?.name
      : null;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { opacity:0;transform:translateY(16px); } to { opacity:1;transform:none; } }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .prod-row:hover td { background: #f8fafc !important; }
        .row-acts { opacity: 0; transition: opacity 0.15s; }
        .prod-row:hover .row-acts { opacity: 1; }
        button:disabled { opacity: 0.45; cursor: not-allowed !important; }
      `}</style>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <ConfirmModal isOpen={!!deleteConfirm} name={deleteConfirm?.name} onConfirm={() => handleDelete(deleteConfirm._id)} onCancel={() => setDeleteConfirm(null)} isLoading={isDeleting} />

      {/* NAV */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 32px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#0f172a" }}>Products</h1>
            <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
              {totalCount} tile{totalCount !== 1 ? "s" : ""} in catalogue
              {activeFilterLabel && (
                <span style={{ marginLeft: 6, padding: "1px 8px", borderRadius: 10, fontSize: 11, background: "#eff8ff", color: "#0070ad", border: "1px solid #bae0f7", fontWeight: 600 }}>
                  ↳ {activeFilterLabel}
                </span>
              )}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: "#f0fdfa", color: "#0f766e", border: "1px solid #99f6e4" }}>
              {activeCount} Active
            </span>
            <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: "#f8fafc", color: "#94a3b8", border: "1px solid #e2e8f0" }}>
              {inactiveCount} Inactive
            </span>
            <button
              onClick={() => fetchProducts(currentPage, search, statusFilter, selectedCategoryId, selectedSubCategoryId)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 13, fontWeight: 500, color: "#475569", cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
            >
              <RefreshCw size={14} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
              Refresh
            </button>
            {/* v2: gradient Add Product button */}
            <button
              onClick={() => { setEditProduct(null); setShowModal(true); }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", background: "linear-gradient(135deg, #005078, #0070ad)", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
            >
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "28px 32px" }}>
        <CategoryFilterPanel
          parentGroups={parentGroups}
          selectedCategoryId={selectedCategoryId}
          selectedSubCategoryId={selectedSubCategoryId}
          onCategoryChange={handleCategoryChange}
          onSubCategoryChange={handleSubCategoryChange}
          productCounts={productCounts}
        />

        {/* Search & Status filter */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 300px", maxWidth: 440 }}>
            <Search size={15} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }} />
            <input
              type="text"
              placeholder="Search by product name or tags…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "11px 40px 11px 42px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 13, color: "#0f172a", background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans',sans-serif", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                <X size={15} />
              </button>
            )}
          </div>
          {/* v2: gradient on active status filter button */}
          <div style={{ display: "flex", background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10, overflow: "hidden" }}>
            {[["all", "All"], ["active", "Active"], ["inactive", "Inactive"]].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setStatusFilter(val)}
                style={{
                  padding: "0 18px",
                  height: 44,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  fontFamily: "'DM Sans',sans-serif",
                  background: statusFilter === val ? "linear-gradient(135deg, #005078, #0070ad)" : "transparent",
                  color: statusFilter === val ? "#fff" : "#64748b",
                  borderRight: val !== "inactive" ? "1px solid #e2e8f0" : "none",
                  transition: "all 0.15s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Product list */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "80px 0", color: "#94a3b8" }}>
            <Loader2 size={28} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: 14 }}>Loading products…</span>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Package size={32} color="#94a3b8" />
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 600, color: "#0f172a" }}>
              {search || selectedCategoryId || selectedSubCategoryId ? "No products match" : "No products yet"}
            </h3>
            <p style={{ margin: "0 0 24px", fontSize: 14, color: "#94a3b8" }}>
              {search ? "Try different keywords" : selectedCategoryId || selectedSubCategoryId ? "Try a different category or clear the filter" : "Add your first tile product"}
            </p>
            {!search && !selectedCategoryId && (
              <button
                onClick={() => { setEditProduct(null); setShowModal(true); }}
                style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 20px", background: "linear-gradient(135deg, #005078, #0070ad)", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
              >
                <Plus size={15} /> Add first product
              </button>
            )}
          </div>
        ) : (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0" }}>
                    {["Product", "Category", "Specifications", "Variants & Price", "Stock", "Status", "Actions"].map((h, i) => (
                      <th key={i} style={{ padding: "13px 16px", textAlign: "left", fontWeight: 600, fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.7px", whiteSpace: "nowrap" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const sb = stockBadge(p);
                    const flags = flagBadges(p);
                    const thumbImg = p.images?.find((i) => i.isPrimary) || p.images?.[0];
                    const thumbUrl = thumbImg ? imgUrl(thumbImg.url) : null;
                    const price = p.startingPrice ?? p.variants?.[0]?.price;
                    const comparePrice = p.variants?.find((v) => v.compareAtPrice)?.compareAtPrice;
                    return (
                      <tr key={p._id} className="prod-row" style={{ borderBottom: "1px solid #f1f5f9", opacity: p.isActive ? 1 : 0.65 }}>
                        <td style={{ padding: "14px 16px", minWidth: 240 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 52, height: 52, borderRadius: 10, overflow: "hidden", border: "1.5px solid #e2e8f0", flexShrink: 0 }}>
                              <FallbackImage src={thumbUrl} alt={p.name} style={{ width: 52, height: 52 }} />
                            </div>
                            <div>
                              <p style={{ margin: 0, fontWeight: 600, color: "#0f172a", lineHeight: 1.3 }}>{p.name}</p>
                              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#94a3b8" }}>/{p.slug}</p>
                              {flags.length > 0 && (
                                <div style={{ display: "flex", gap: 4, marginTop: 5, flexWrap: "wrap" }}>
                                  {flags.map((f) => (
                                    <span key={f.label} style={{ padding: "1px 7px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: f.bg, color: f.color, border: `1px solid ${f.border}` }}>
                                      {f.label}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {p.categories?.length ? (
                              p.categories.slice(0, 2).map((c) => (
                                <span key={c._id} style={{ fontSize: 11, padding: "3px 9px", borderRadius: 10, background: "#eff8ff", color: "#0070ad", border: "1px solid #bae0f7", display: "inline-block", fontWeight: 500 }}>
                                  {c.name}
                                </span>
                              ))
                            ) : (
                              <span style={{ color: "#94a3b8", fontSize: 12 }}>Uncategorized</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", minWidth: 120 }}>
                          <div style={{ fontSize: 12, color: "#64748b", display: "flex", flexDirection: "column", gap: 3 }}>
                            {p.specifications?.finish && (
                              <span style={{ padding: "2px 8px", borderRadius: 6, background: "#f1f5f9", color: "#0f172a", fontWeight: 600, fontSize: 11, display: "inline-block" }}>
                                {p.specifications.finish}
                              </span>
                            )}
                            {p.specifications?.color && <span>{p.specifications.color}</span>}
                            {p.specifications?.thickness && <span>{p.specifications.thickness}</span>}
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                            <span style={{ fontWeight: 700, color: "#0f172a", fontSize: 14 }}>
                              {price != null ? `£${Number(price).toLocaleString("en-GB")}` : "—"}
                            </span>
                            {comparePrice && Number(comparePrice) > Number(price) && (
                              <span style={{ fontSize: 11, color: "#94a3b8", textDecoration: "line-through" }}>
                                £{Number(comparePrice).toLocaleString("en-GB")}
                              </span>
                            )}
                          </div>
                          <p style={{ margin: "2px 0 0", fontSize: 11, color: "#94a3b8" }}>
                            {p.variants?.length || 0} size{p.variants?.length !== 1 ? "s" : ""} · /box
                          </p>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: sb.bg, color: sb.color, border: `1px solid ${sb.border}` }}>
                            {sb.label}
                          </span>
                          <p style={{ margin: "4px 0 0", fontSize: 11, color: "#94a3b8" }}>{p.totalStock ?? 0} boxes</p>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <button
                            onClick={() => handleToggle(p)}
                            disabled={toggling === p._id}
                            style={{ padding: "5px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none", background: p.isActive ? "#f0fdfa" : "#f8fafc", color: p.isActive ? "#0f766e" : "#94a3b8", display: "flex", alignItems: "center", gap: 5, fontFamily: "'DM Sans',sans-serif" }}
                          >
                            {toggling === p._id ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> : p.isActive ? <PowerOff size={11} /> : <Power size={11} />}
                            {p.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <div className="row-acts" style={{ display: "flex", gap: 6 }}>
                            <button
                              onClick={() => { setEditProduct(p); setShowModal(true); }}
                              style={{ padding: "7px", borderRadius: 8, background: "#eff6ff", color: "#2563eb", border: "none", cursor: "pointer", display: "flex" }}
                              title="Edit"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(p)}
                              style={{ padding: "7px", borderRadius: 8, background: "#fef2f2", color: "#dc2626", border: "none", cursor: "pointer", display: "flex" }}
                              title="Delete permanently"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} totalPages={totalPages} totalCount={totalCount} perPage={ITEMS_PER_PAGE} onChange={handlePageChange} />
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          editProduct={editProduct}
          parentGroups={parentGroups}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            fetchProducts(currentPage, search, statusFilter, selectedCategoryId, selectedSubCategoryId);
            showToast(editProduct ? "Product updated" : "Product created");
          }}
        />
      )}
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
// v2: primary button uses blue gradient, all other styles unchanged
const S = {
  primary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 20px",
    background: "linear-gradient(135deg, #005078, #0070ad)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans',sans-serif",
  },
  ghost: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 16px",
    background: "transparent",
    color: "#64748b",
    border: "1px solid #e2e8f0",
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "'DM Sans',sans-serif",
  },
  danger: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 16px",
    background: "#dc2626",
    color: "#fff",
    border: "none",
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "'DM Sans',sans-serif",
  },
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: "#374151",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },
  err: {
    margin: "4px 0 0",
    fontSize: 11,
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    gap: 3,
  },
  input: (err) => ({
    width: "100%",
    padding: "10px 13px",
    border: `1.5px solid ${err ? "#fca5a5" : "#e2e8f0"}`,
    borderRadius: 9,
    fontSize: 13,
    color: "#0f172a",
    background: "#fff",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'DM Sans',sans-serif",
  }),
  select: {
    width: "100%",
    padding: "10px 13px",
    border: "1.5px solid #e2e8f0",
    borderRadius: 9,
    fontSize: 13,
    color: "#0f172a",
    background: "#fff",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'DM Sans',sans-serif",
  },
};