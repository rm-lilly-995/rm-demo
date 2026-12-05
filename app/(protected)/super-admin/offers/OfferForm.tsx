// components/admin/OfferForm.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { slugify, getDiscountLabel, getFullDiscountLabel } from "@/types/offers";
import {
  Tag, Percent, IndianRupee, Calendar, Building2,
  Layers, ChevronRight, ChevronDown, Sparkles, Upload,
  AlertCircle, CheckCircle2, ShoppingBag, Hash, Loader2,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// ── Local types ──────────────────────────────────────────────────────────────
interface SelectOption { id: string; name: string; logo?: string | null }

type DiscountType = "PERCENT" | "FIXED" | "PERCENT_FIXED";
type OfferStatus  = "ACTIVE" | "SCHEDULED" | "DRAFT" | "EXPIRED";

interface CategoryTree {
  id: string;
  name: string;
  slug: string | null;
  subTree: SubCatNode[];
}

interface SubCatNode {
  id: string;
  name: string;
  slug: string | null;
  depth: number;
  parentId: string | null;
  children: SubCatNode[];
}

// The shape returned by GET /api/admin/offers/[id]
interface OfferAPIResponse {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  discountType: DiscountType;
  discountValue: number;
  discountValueB: number | null;
  maxDiscount: number | null;
  minOrderValue: number | null;
  minQuantity: number | null;
  brandId: string | null;
  categoryId: string | null;
  subCategoryId: string | null;
  includeDescendants: boolean;
  startsAt: string;
  expiresAt: string | null;
  status: OfferStatus;
  bannerImage: string | null;
  mobileBannerImage: string | null;
  badgeText: string | null;
  badgeColor: string;
  displayOnHome: boolean;
  displayOrder: number;
  brand?:       { id: string; name: string } | null;
  category?:    { id: string; name: string } | null;
  subCategory?: { id: string; name: string; depth: number } | null;
}

interface FormState {
  title: string;
  description: string;
  slug: string;
  discountType: DiscountType;
  discountValue: string;
  discountValueB: string;
  maxDiscount: string;
  minOrderValue: string;
  minQuantity: string;
  brandId: string;
  categoryId: string;
  subCategoryId: string;
  includeDescendants: boolean;
  startsAt: string;
  expiresAt: string;
  status: OfferStatus;
  bannerImage: string;
  mobileBannerImage: string;
  badgeText: string;
  badgeColor: string;
  displayOnHome: boolean;
  displayOrder: string;
}

interface OfferFormProps {
  mode: "create" | "edit";
  offerId?: string;         // required when mode === "edit"
  onClose?: () => void; // Add this line
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  // "2025-06-01T10:30:00.000Z" → "2025-06-01T10:30"
  return new Date(iso).toISOString().slice(0, 16);
}

function apiToForm(offer: OfferAPIResponse): FormState {
  return {
    title:              offer.title,
    description:        offer.description        ?? "",
    slug:               offer.slug,
    discountType:       offer.discountType,
    discountValue:      String(offer.discountValue),
    discountValueB:     offer.discountValueB != null ? String(offer.discountValueB) : "",
    maxDiscount:        offer.maxDiscount     != null ? String(offer.maxDiscount)    : "",
    minOrderValue:      offer.minOrderValue   != null ? String(offer.minOrderValue)  : "",
    minQuantity:        offer.minQuantity     != null ? String(offer.minQuantity)    : "",
    brandId:            offer.brandId         ?? "",
    categoryId:         offer.categoryId      ?? "",
    subCategoryId:      offer.subCategoryId   ?? "",
    includeDescendants: offer.includeDescendants,
    startsAt:           toDatetimeLocal(offer.startsAt),
    expiresAt:          toDatetimeLocal(offer.expiresAt),
    status:             offer.status,
    bannerImage:        offer.bannerImage        ?? "",
    mobileBannerImage:  offer.mobileBannerImage  ?? "",
    badgeText:          offer.badgeText          ?? "",
    badgeColor:         offer.badgeColor,
    displayOnHome:      offer.displayOnHome,
    displayOrder:       String(offer.displayOrder),
  };
}

const BLANK_FORM: FormState = {
  title: "", description: "", slug: "",
  discountType: "PERCENT",
  discountValue: "", discountValueB: "",
  maxDiscount: "", minOrderValue: "", minQuantity: "",
  brandId: "", categoryId: "", subCategoryId: "",
  includeDescendants: true,
  startsAt: new Date().toISOString().slice(0, 16), expiresAt: "",
  status: "ACTIVE",
  bannerImage: "", mobileBannerImage: "",
  badgeText: "", badgeColor: "#E11D48",
  displayOnHome: false, displayOrder: "0",
};

const PRESET_COLORS = [
  "#E11D48", "#DB2777", "#7C3AED", "#2563EB",
  "#059669", "#D97706", "#DC2626", "#0891B2",
];

// ── Recursive tree node ───────────────────────────────────────────────────────
function SubCatTreeNode({
  node, selectedId, onSelect, depth = 0,
}: {
  node: SubCatNode;
  selectedId: string;
  onSelect: (id: string, name: string, depth: number) => void;
  depth?: number;
}) {
  const isSelected   = selectedId === node.id;
  const hasChildren  = node.children.length > 0;
  const [open, setOpen] = useState(
    isSelected || isDescendantSelected(node, selectedId)
  );

  return (
    <div>
      <div
        className={`flex items-center gap-1.5 rounded-lg cursor-pointer text-sm transition-colors group
          ${isSelected ? "bg-pink-50 text-pink-700 font-semibold" : "hover:bg-zinc-50 text-zinc-700"}`}
        style={{ padding: `6px 8px 6px ${8 + depth * 16}px` }}
      >
        <button
          type="button"
          className="w-4 h-4 flex-shrink-0 text-zinc-400"
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        >
          {hasChildren
            ? (open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)
            : <span className="w-3.5 block" />}
        </button>
        <span className="flex-1 truncate" onClick={() => onSelect(node.id, node.name, node.depth)}>
          {node.name}
        </span>
        {depth > 0 && (
          <span className="text-[9px] text-zinc-400 font-mono hidden group-hover:block">
            L{depth + 1}
          </span>
        )}
      </div>
      {hasChildren && open && (
        <div>
          {node.children.map(child => (
            <SubCatTreeNode
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function isDescendantSelected(node: SubCatNode, selectedId: string): boolean {
  return node.children.some(c => c.id === selectedId || isDescendantSelected(c, selectedId));
}

function findNodeById(nodes: SubCatNode[], id: string): SubCatNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNodeById(node.children, id);
    if (found) return found;
  }
  return null;
}

// ── Main form ─────────────────────────────────────────────────────────────────
export default function OfferForm({ mode, offerId, onClose }: OfferFormProps) {
  const router = useRouter();

  // ── Core state ────────────────────────────────────────────────────────────
  const [form,              setForm]             = useState<FormState>(BLANK_FORM);
  const [brands,            setBrands]           = useState<SelectOption[]>([]);
  const [categoryTree,      setCategoryTree]     = useState<CategoryTree[]>([]);
  const [selectedCatName,   setSelectedCatName]  = useState("");
  const [selectedSubCatName,setSelectedSubCatName] = useState("");
  const [treeOpen,          setTreeOpen]         = useState(false);

  // ── UI flags ──────────────────────────────────────────────────────────────
  const [initLoading,  setInitLoading]  = useState(mode === "edit"); // skeleton while fetching
  const [initError,    setInitError]    = useState<string | null>(null);
  const [slugManual,   setSlugManual]   = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [saveError,    setSaveError]    = useState<string | null>(null);
  const [saveSuccess,  setSaveSuccess]  = useState(false);
  const [imgUploading, setImgUploading] = useState<"banner" | "mobile" | null>(null);

  const [open, setOpen] = useState(false);

  const treeRef = useRef<HTMLDivElement>(null);

  // ── Load brands + category tree ───────────────────────────────────────────
  const loadReferenceData = useCallback(async () => {
    const [brandRes, catRes] = await Promise.all([
      fetch("/api/admin/brands"),
      fetch("/api/admin/category-tree"),
    ]);
    const brandJson = await brandRes.json();
    const catJson   = await catRes.json();
    setBrands(Array.isArray(brandJson) ? brandJson : (brandJson.brands ?? []));
    setCategoryTree(Array.isArray(catJson)  ? catJson  : (catJson.data   ?? []));
    return catJson as CategoryTree[];    // return for immediate use in edit loader
  }, []);

  // ── In edit mode: fetch the offer then resolve display names ─────────────
  useEffect(() => {
    if (mode === "create") {
      loadReferenceData();   // just load reference data, form stays blank
      return;
    }

    // edit mode ─ fetch in parallel, then marry everything together
    async function loadEditData() {
      setInitLoading(true);
      setInitError(null);
      try {
        const [tree, offerRes] = await Promise.all([
          loadReferenceData(),
          fetch(`/api/admin/offers/${offerId}`),
        ]);

        if (!offerRes.ok) {
          const err = await offerRes.json().catch(() => ({}));
          throw new Error(err.error || `Failed to load offer (${offerRes.status})`);
        }

        const offer: OfferAPIResponse = await offerRes.json();

        // Populate the form
        const populated = apiToForm(offer);
        setForm(populated);
        setSlugManual(true); // don't auto-regenerate slug from title on edit

        // Resolve display names from the already-loaded tree
        if (offer.categoryId) {
          const cat = tree.find(c => c.id === offer.categoryId);
          setSelectedCatName(cat?.name ?? "");

          if (offer.subCategoryId) {
            const allNodes = tree.flatMap(c => c.subTree);
            const found    = findNodeById(allNodes, offer.subCategoryId);
            setSelectedSubCatName(found?.name ?? offer.subCategory?.name ?? "");
          }
        }
      } catch (err: unknown) {
        setInitError(err instanceof Error ? err.message : "Failed to load offer data");
      } finally {
        setInitLoading(false);
      }
    }

    loadEditData();
  }, [mode, offerId, loadReferenceData]);

  // ── Close tree on outside click ────────────────────────────────────────────
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (treeRef.current && !treeRef.current.contains(e.target as Node)) {
        setTreeOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Auto-slug (create mode only, while not manually edited) ───────────────
  useEffect(() => {
    if (mode === "create" && !slugManual && form.title) {
      setForm(f => ({ ...f, slug: slugify(f.title) }));
    }
  }, [form.title, slugManual, mode]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function handleCategorySelect(catId: string) {
    const cat = categoryTree.find(c => c.id === catId);
    setForm(f => ({ ...f, categoryId: catId, subCategoryId: "" }));
    setSelectedCatName(cat?.name ?? "");
    setSelectedSubCatName("");
  }

  function handleSubCatSelect(id: string, name: string, depth: number) {
    set("subCategoryId", id);
    setSelectedSubCatName(name);
    setTreeOpen(false);
  }

  function clearSubCat() {
    set("subCategoryId", "");
    setSelectedSubCatName("");
  }

  async function uploadImage(file: File): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    const res  = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.url as string;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    setSaving(true);

    try {
      // Validations
      if (!form.discountValue || parseFloat(form.discountValue) <= 0)
        throw new Error("Discount value must be greater than 0");
      if (form.discountType === "PERCENT" && parseFloat(form.discountValue) > 100)
        throw new Error("Percent discount cannot exceed 100%");
      if (form.discountType === "PERCENT_FIXED" && (!form.discountValueB || parseFloat(form.discountValueB) <= 0))
        throw new Error("Fixed bonus amount is required for Percent + Fixed type");
      if (form.minOrderValue && parseFloat(form.minOrderValue) < 0)
        throw new Error("Minimum order value cannot be negative");

      const payload = {
        ...form,
        discountValue:  parseFloat(form.discountValue),
        discountValueB: form.discountValueB ? parseFloat(form.discountValueB) : null,
        maxDiscount:    form.maxDiscount    ? parseFloat(form.maxDiscount)    : null,
        minOrderValue:  form.minOrderValue  ? parseFloat(form.minOrderValue)  : null,
        minQuantity:    form.minQuantity    ? parseInt(form.minQuantity)       : null,
        displayOrder:   parseInt(form.displayOrder) || 0,
        brandId:        form.brandId       || null,
        categoryId:     form.categoryId    || null,
        subCategoryId:  form.subCategoryId || null,
        expiresAt:      form.expiresAt     || null,
      };

      const url    = mode === "create" ? "/api/admin/offers" : `/api/admin/offers/${offerId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res  = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      setSaveSuccess(true);
      router.refresh();
      setTimeout(() => {
        if (onClose) onClose();
      }, 1000);
      setTimeout(() => router.push("/super-admin/offers"), 1200);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // ── Live preview ───────────────────────────────────────────────────────────
  const previewOffer = {
    discountType:   form.discountType,
    discountValue:  parseFloat(form.discountValue)  || 0,
    discountValueB: parseFloat(form.discountValueB) || 0,
    maxDiscount:    parseFloat(form.maxDiscount)     || null,
    minOrderValue:  parseFloat(form.minOrderValue)   || null,
  };
  const badgeLabel = form.discountValue ? getDiscountLabel(previewOffer) : "Discount Preview";
  const fullLabel  = form.discountValue ? getFullDiscountLabel(previewOffer) : "";

  const targetParts = [
    brands.find(b => b.id === form.brandId)?.name,
    selectedCatName,
    selectedSubCatName,
  ].filter(Boolean) as string[];

  const currentSubTree = categoryTree.find(c => c.id === form.categoryId)?.subTree ?? [];

  // ── Skeleton while loading edit data ──────────────────────────────────────
  if (initLoading) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3 text-zinc-400 text-sm py-8 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading offer data…
        </div>
        {/* Skeleton cards */}
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-zinc-100 p-5 animate-pulse space-y-3">
            <div className="h-4 bg-zinc-100 rounded w-32" />
            <div className="h-10 bg-zinc-100 rounded-xl" />
            <div className="h-10 bg-zinc-100 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {initError}
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-sm text-pink-600 font-semibold hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  // ── Render form ────────────────────────────────────────────────────────────
  return (

     <Dialog open={open} onOpenChange={setOpen}>
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top alerts */}
      {saveSuccess && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          Offer {mode === "create" ? "created" : "updated"} successfully — redirecting…
        </div>
      )}
      {saveError && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── LEFT COLUMN ─────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">

          {/* 1 · Basic Info */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">
              <Tag className="w-4 h-4 text-pink-600" /> Basic Info
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Title *</label>
                <input
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  required
                  placeholder="e.g. Lakme Summer Mega Sale"
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                  Slug * — <code className="text-pink-500 text-[11px]">/offers/{form.slug || "…"}</code>
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.slug}
                    onChange={e => { setSlugManual(true); set("slug", slugify(e.target.value)); }}
                    required
                    className="flex-1 px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                  <button
                    type="button"
                    onClick={() => { setSlugManual(false); set("slug", slugify(form.title)); }}
                    className="px-3 text-xs bg-zinc-100 hover:bg-zinc-200 rounded-xl text-zinc-600 font-medium transition-colors"
                  >
                    Auto
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Description / Tagline</label>
                <textarea
                  value={form.description}
                  onChange={e => set("description", e.target.value)}
                  rows={2}
                  placeholder="Short customer-facing tagline"
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
            </div>
          </section>

          {/* 2 · Discount Configuration */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">
              <Percent className="w-4 h-4 text-pink-600" /> Discount Configuration
            </h3>

            {/* Type selector */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-zinc-500 mb-2">Discount Type *</label>
              <div className="grid grid-cols-3 gap-2">
                {(["PERCENT", "FIXED", "PERCENT_FIXED"] as const).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => set("discountType", type)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      form.discountType === type
                        ? "bg-pink-600 text-white border-pink-600 shadow-sm"
                        : "bg-white text-zinc-600 border-zinc-200 hover:border-pink-300"
                    }`}
                  >
                    {type === "PERCENT"       && "% Percent"}
                    {type === "FIXED"         && "₹ Fixed"}
                    {type === "PERCENT_FIXED" && "% + ₹ Stacked"}
                  </button>
                ))}
              </div>
              <p className="text-xs text-zinc-400 mt-2">
                {form.discountType === "PERCENT"       && "E.g. 20% off — optionally cap the max saving"}
                {form.discountType === "FIXED"         && "E.g. ₹200 flat off product price"}
                {form.discountType === "PERCENT_FIXED" && "E.g. 15% off AND an extra ₹100 off — both applied together"}
              </p>
            </div>

            {/* Discount value inputs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Primary value */}
              <div className={form.discountType === "PERCENT_FIXED" ? "col-span-1" : "col-span-2 md:col-span-1"}>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                  {form.discountType === "FIXED" ? "₹ Amount Off *" : "% Off *"}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                    {form.discountType === "FIXED"
                      ? <IndianRupee className="w-3.5 h-3.5" />
                      : <Percent className="w-3.5 h-3.5" />}
                  </span>
                  <input
                    type="number" min="0.01" step="0.01"
                    max={form.discountType === "PERCENT" ? "100" : undefined}
                    value={form.discountValue}
                    onChange={e => set("discountValue", e.target.value)}
                    required
                    placeholder={form.discountType === "FIXED" ? "200" : "20"}
                    className="w-full pl-8 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
              </div>

              {/* Secondary value — PERCENT_FIXED only */}
              {form.discountType === "PERCENT_FIXED" && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">+ ₹ Bonus Off *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                    <input
                      type="number" min="1" step="1"
                      value={form.discountValueB}
                      onChange={e => set("discountValueB", e.target.value)}
                      placeholder="100"
                      className="w-full pl-8 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                    />
                  </div>
                </div>
              )}

              {/* Max cap — percent types only */}
              {(form.discountType === "PERCENT" || form.discountType === "PERCENT_FIXED") && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Max Cap (₹)</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                    <input
                      type="number" min="0"
                      value={form.maxDiscount}
                      onChange={e => set("maxDiscount", e.target.value)}
                      placeholder="500"
                      className="w-full pl-8 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                    />
                  </div>
                </div>
              )}

              {/* Min order */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Min Order (₹)</label>
                <div className="relative">
                  <ShoppingBag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="number" min="0"
                    value={form.minOrderValue}
                    onChange={e => set("minOrderValue", e.target.value)}
                    placeholder="699"
                    className="w-full pl-8 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
              </div>

              {/* Min qty */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Min Qty</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="number" min="1"
                    value={form.minQuantity}
                    onChange={e => set("minQuantity", e.target.value)}
                    placeholder="1"
                    className="w-full pl-8 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
              </div>
            </div>

            {/* Live calc preview */}
            {form.discountValue && (
              <div className="mt-4 p-3 rounded-xl border border-dashed border-pink-200 bg-pink-50 space-y-1">
                <p className="text-xs font-bold text-pink-700 uppercase tracking-wider">Customer sees:</p>
                <p className="text-sm font-black text-pink-800">{fullLabel}</p>
                <p className="text-[11px] text-pink-600">
                  {form.discountType === "PERCENT_FIXED"
                    ? `E.g. on ₹1000: ${form.discountValue}% = ₹${((1000 * parseFloat(form.discountValue || "0")) / 100).toFixed(0)} + ₹${form.discountValueB || 0} = ₹${(((1000 * parseFloat(form.discountValue || "0")) / 100) + parseFloat(form.discountValueB || "0")).toFixed(0)} total saving`
                    : form.discountType === "PERCENT"
                    ? `E.g. on ₹1000: saves ₹${((1000 * parseFloat(form.discountValue || "0")) / 100).toFixed(0)}${form.maxDiscount ? ` (capped at ₹${form.maxDiscount})` : ""}`
                    : `Flat ₹${form.discountValue} off any qualifying product`}
                </p>
              </div>
            )}
          </section>

          {/* 3 · Targeting */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4 text-pink-600" /> Targeting
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Leave all blank = all products sitewide. Combine freely.
              SubCategory supports unlimited depth — Skincare › Face › Moisturisers › Night Cream, etc.
            </p>

            <div className="space-y-4">
              {/* Brand */}
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-zinc-500 mb-1.5">
                  <Building2 className="w-3 h-3" /> Brand
                </label>
                <select
                  value={form.brandId}
                  onChange={e => set("brandId", e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">All Brands</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Category</label>
                <select
                  value={form.categoryId}
                  onChange={e => handleCategorySelect(e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">All Categories</option>
                  {categoryTree.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* Sub-Category tree picker — only shown when category is selected */}
              {form.categoryId && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                    Sub-Category (any depth)
                  </label>
                  <div className="relative" ref={treeRef}>
                    {/* Trigger */}
                    <button
                      type="button"
                      onClick={() => setTreeOpen(o => !o)}
                      className="w-full flex items-center justify-between px-4 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white hover:border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-300 transition-colors"
                    >
                      <span className={selectedSubCatName ? "text-zinc-900" : "text-zinc-400"}>
                        {selectedSubCatName || "All Sub-Categories"}
                      </span>
                      <div className="flex items-center gap-2">
                        {selectedSubCatName && (
                          <span
                            onClick={e => { e.stopPropagation(); clearSubCat(); }}
                            className="text-zinc-300 hover:text-red-400 transition-colors text-lg leading-none"
                          >
                            ×
                          </span>
                        )}
                        <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${treeOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {/* Dropdown */}
                    {treeOpen && (
                      <div className="absolute z-30 mt-1 w-full bg-white border border-zinc-200 rounded-xl shadow-lg max-h-64 overflow-y-auto p-2">
                        <div
                          className={`px-2 py-1.5 rounded-lg cursor-pointer text-sm transition-colors mb-1 ${
                            !form.subCategoryId ? "bg-pink-50 text-pink-700 font-semibold" : "hover:bg-zinc-50 text-zinc-500"
                          }`}
                          onClick={() => { clearSubCat(); setTreeOpen(false); }}
                        >
                          All Sub-Categories of {selectedCatName}
                        </div>
                        <div className="border-t border-zinc-100 pt-1">
                          {currentSubTree.length === 0 ? (
                            <p className="text-xs text-zinc-400 px-2 py-3 text-center">No subcategories found</p>
                          ) : (
                            currentSubTree.map(node => (
                              <SubCatTreeNode
                                key={node.id}
                                node={node}
                                selectedId={form.subCategoryId}
                                onSelect={handleSubCatSelect}
                              />
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Include descendants toggle */}
                  {form.subCategoryId && (
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <div
                        onClick={() => set("includeDescendants", !form.includeDescendants)}
                        className={`relative w-9 h-5 rounded-full transition-colors ${form.includeDescendants ? "bg-pink-600" : "bg-zinc-200"}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.includeDescendants ? "translate-x-4" : "translate-x-0.5"}`} />
                      </div>
                      <span className="text-xs text-zinc-600 font-medium">
                        Include all child sub-categories
                        <span className="text-zinc-400 ml-1">(e.g. Moisturisers → Night Cream, Day Cream…)</span>
                      </span>
                    </label>
                  )}
                </div>
              )}

              {/* Live targeting breadcrumb */}
              {targetParts.length > 0 && (
                <div className="p-3 bg-pink-50 border border-pink-100 rounded-xl">
                  <p className="text-xs text-pink-700 font-medium flex items-center gap-1.5 flex-wrap">
                    <span>🎯</span>
                    <span>Applies to:</span>
                    {targetParts.map((p, i) => (
                      <span key={i} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight className="w-3 h-3 text-pink-400" />}
                        <strong>{p}</strong>
                      </span>
                    ))}
                    {form.discountValue && (
                      <span className="ml-auto font-black text-pink-800">{badgeLabel}</span>
                    )}
                    {form.minOrderValue && (
                      <span className="text-pink-500 text-[10px] ml-1">on min ₹{form.minOrderValue}</span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 4 · Validity */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">
              <Calendar className="w-4 h-4 text-pink-600" /> Validity & Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Starts At *</label>
                <input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={e => set("startsAt", e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Expires At</label>
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={e => set("expiresAt", e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={e => set("status", e.target.value as OfferStatus)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="DRAFT">Draft</option>
                  <option value="EXPIRED">Expired</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* ── RIGHT COLUMN ────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Live preview card */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">
              <Sparkles className="w-4 h-4 text-pink-600" /> Live Preview
            </h3>
            <div className="flex flex-col items-center gap-3 py-4 bg-zinc-50 rounded-xl">
              <span
                className="px-5 py-2 rounded-full text-white font-black text-sm uppercase tracking-widest shadow-sm"
                style={{ backgroundColor: form.badgeColor }}
              >
                {badgeLabel}
              </span>
              <div className="w-full mt-1 rounded-xl overflow-hidden border border-zinc-200 text-sm">
                <div
                  className="px-4 py-3 text-white font-black text-center text-base tracking-tight"
                  style={{ backgroundColor: form.badgeColor }}
                >
                  {form.title || "Offer Title"}
                </div>
                <div className="px-4 py-3 bg-white space-y-1.5">
                  {fullLabel && <p className="text-zinc-800 font-bold text-xs">{fullLabel}</p>}
                  {form.minOrderValue && (
                    <p className="text-zinc-500 text-[11px]">Min. purchase ₹{form.minOrderValue}</p>
                  )}
                  {form.expiresAt && (
                    <p className="text-zinc-400 text-[10px]">
                      Valid till {new Date(form.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  )}
                  {targetParts.length > 0 && (
                    <p className="text-zinc-400 text-[10px] truncate">On: {targetParts.join(" › ")}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Badge config */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">Badge</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Badge Label</label>
                <input
                  value={form.badgeText}
                  onChange={e => set("badgeText", e.target.value)}
                  maxLength={20}
                  placeholder="HOT DEAL, NEW ARRIVAL…"
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-2">Color</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {PRESET_COLORS.map(c => (
                    <button
                      key={c} type="button"
                      onClick={() => set("badgeColor", c)}
                      className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                      style={{ backgroundColor: c, borderColor: form.badgeColor === c ? "#000" : "transparent" }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={form.badgeColor}
                  onChange={e => set("badgeColor", e.target.value)}
                  className="w-full h-8 rounded-lg border border-zinc-200 cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* Display / Images */}
          <section className="bg-white rounded-2xl border border-zinc-100 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">
              <Upload className="w-4 h-4 text-pink-600" /> Display
            </h3>
            <div className="space-y-4">

              {/* Banner image upload */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Banner Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setImgUploading("banner");
                    try {
                      const url = await uploadImage(file);
                      set("bannerImage", url);
                    } catch {
                      setSaveError("Banner image upload failed");
                    } finally {
                      setImgUploading(null);
                    }
                  }}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
                {imgUploading === "banner" && (
                  <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Uploading…
                  </p>
                )}
                {form.bannerImage && (
                  <div className="mt-2 h-20 rounded-xl overflow-hidden border border-zinc-100 bg-zinc-50 relative">
                    <img src={form.bannerImage} alt="Banner preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => set("bannerImage", "")}
                      className="absolute top-1 right-1 bg-black/60 text-white text-xs rounded-md px-1.5 py-0.5 hover:bg-black/80"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile banner upload */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                  Mobile Banner <span className="text-zinc-400 font-normal">(portrait, optional)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setImgUploading("mobile");
                    try {
                      const url = await uploadImage(file);
                      set("mobileBannerImage", url);
                    } catch {
                      setSaveError("Mobile image upload failed");
                    } finally {
                      setImgUploading(null);
                    }
                  }}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
                {imgUploading === "mobile" && (
                  <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Uploading…
                  </p>
                )}
                {form.mobileBannerImage && (
                  <div className="mt-2 h-20 rounded-xl overflow-hidden border border-zinc-100 bg-zinc-50 relative">
                    <img src={form.mobileBannerImage} alt="Mobile banner preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => set("mobileBannerImage", "")}
                      className="absolute top-1 right-1 bg-black/60 text-white text-xs rounded-md px-1.5 py-0.5 hover:bg-black/80"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Display order */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Display Order</label>
                <input
                  type="number" min="0"
                  value={form.displayOrder}
                  onChange={e => set("displayOrder", e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>

              {/* Show on home toggle */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div
                  onClick={() => set("displayOnHome", !form.displayOnHome)}
                  className={`mt-0.5 relative w-10 h-5 rounded-full transition-colors cursor-pointer flex-shrink-0 ${form.displayOnHome ? "bg-pink-600" : "bg-zinc-200"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.displayOnHome ? "translate-x-5" : "translate-x-0.5"}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-800">Show on Homepage</p>
                  <p className="text-xs text-zinc-400">Appears in the Top Offer Banners section</p>
                </div>
              </label>
            </div>
          </section>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving || saveSuccess || imgUploading !== null}
            className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-black uppercase tracking-widest py-3.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving       ? "Saving…"
             : saveSuccess ? "✓ Saved!"
             : mode === "create" ? "Create Offer"
             : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-zinc-500 hover:text-zinc-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
    </Dialog>
  );
}