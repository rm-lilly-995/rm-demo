"use client";

import { useEffect, useState, ChangeEvent, useCallback, useRef } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import {
  Plus, Loader2, UploadCloud, X, Edit3, ImageIcon,
  Tag, Info, Ruler, Trash2, Star, Check,
  Pencil, ChevronUp, Package, BadgePercent,
} from "lucide-react";
import { ProductMediaPreview } from "@/components/ProductMediaPreview";
import {
  PRODUCT_MEDIA_ACCEPT,
  getProductMediaMaxBytes,
  isAllowedProductMediaFile,
} from "@/lib/product-media";
import { upsertProduct } from "@/lib/actions/admin/products/product-actions";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Product, Brand } from "@prisma/client";
import { CategoryWithRelations } from "../categories/types";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// ─── Types ────────────────────────────────────────────────────────────────────

export type VariantInput = {
  id?: string;          // present when editing an existing DB row
  label: string;        // Auto-generated: "{value}{unit}" e.g. "100ml"
  value: number;        // Size/quantity value: 100, 50, 1, etc.
  unit: string;         // Unit type: "ml", "g", "pcs", etc.
  price: number;        // Selling price for this variant (₹)
  originalPrice: number;// Original/list price for this variant (₹)
  stockCount: number;   // Inventory count for this specific variant
  isDefault: boolean;   // If true, this variant is shown by default in product view
  order: number;        // Display order in the variant list
};

/**
 * VARIANT SYSTEM EXPLAINED:
 * 
 * Each product can have multiple size/unit variants with independent pricing:
 * 
 * Example: Cetaphil Cleanser
 * - 50ml variant: ₹299 (original: ₹399)
 * - 100ml variant: ₹499 (original: ₹699)  ← Default variant
 * - 200ml variant: ₹799 (original: ₹1099)
 * 
 * Each variant has:
 * - Independent price and originalPrice (for showing discounts)
 * - Independent stockCount
 * - A label for customer display (auto-generated from value + unit)
 * - An order field to control display sequence
 * - An isDefault flag to show which variant loads first
 * 
 * When submitted, the form ensures exactly ONE default variant exists.
 * The product's base price/originalPrice are set from the default variant.
 */

export type ProductFormValues = {
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  stockCount: number;
  isNew: boolean;
  isTool: boolean;
  isDealOfTheDay: boolean;
  dealExpires: string;
  categoryId: string;
  subCategoryId: string;
  brandId: string;
  images: string[];
  imagesMeta?: string; // JSON string of [{url, description}]
  rating: number;
  howToUse: string;
  benefits: string;
  ingredients: string;
  variants: VariantInput[];
};

type ProductWithRelations = Product & {
  images: string[];
  variants?: VariantInput[];
};

interface CategoryTreeNode {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
  categoryId: string;
}

/**
 * CATEGORY HIERARCHY SYSTEM:
 * 
 * Products are organized in a nested 3-level hierarchy:
 * 
 * Level 0: Category (e.g., "Makeup", "Skincare")
 * Level 1: Sub-category (e.g., "Face", "Eyes")
 * Level 2: Sub-sub-category (e.g., "Primer", "Foundation", "Kajal")
 * 
 * This form allows you to:
 * 1. Select a Category (required) - e.g. "Makeup"
 * 2. Select a Sub-category (optional) - e.g. "Face" under Makeup
 * 3. Select a Sub-sub-category (optional) - e.g. "Primer" under Face
 * 
 * The dropdown automatically indents subcategories based on their depth:
 *   Makeup
 *     Face      ← depth 1 (indented)
 *       Primer  ← depth 2 (double indented)
 *     Eyes
 *       Kajal   ← depth 2
 * 
 * When you select a Category, only its direct children and deeper
 * nested subcategories are shown in the Sub-category dropdown.
 */

interface ProductFormModalProps {
  initialData?: ProductWithRelations | null;
  categories: CategoryWithRelations[];
  brands: Brand[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const UNITS = [
  { label: "ml", group: "Volume" },
  { label: "L", group: "Volume" },
  { label: "fl oz", group: "Volume" },
  { label: "g", group: "Weight" },
  { label: "kg", group: "Weight" },
  { label: "oz", group: "Weight" },
  { label: "lb", group: "Weight" },
  { label: "pcs", group: "Count" },
  { label: "pack", group: "Count" },
  { label: "set", group: "Count" },
];

const EMPTY_VARIANT: VariantInput = {
  label: "", value: 0, unit: "ml",
  price: 0, originalPrice: 0,
  stockCount: 0, isDefault: false, order: 0,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const autoLabel = (value: number, unit: string) =>
  value ? `${value}${unit}` : "";

const calcDiscount = (original: number, selling: number) =>
  original > selling && original > 0
    ? Math.round(((original - selling) / original) * 100)
    : 0;

function resolveSubCategorySelection(
  subCategoryId: string | null | undefined,
  categories: CategoryWithRelations[],
  categoryId: string
): { intermediate: string; leaf: string } {
  if (!subCategoryId || !categoryId) {
    return { intermediate: "", leaf: "" };
  }

  const category = categories.find((c) => c.id === categoryId);
  const node = category?.subCategories?.find((s) => s.id === subCategoryId);
  if (!node) {
    return { intermediate: "", leaf: "" };
  }

  if (node.parentId) {
    return { intermediate: node.parentId, leaf: node.id };
  }

  return { intermediate: node.id, leaf: "" };
}

// ─── VariantRow ───────────────────────────────────────────────────────────────
// Renders a single variant as either a compact summary card OR an editable form.
// An existing variant (has id) opens in "view" mode by default.
// A newly appended variant opens straight into "edit" mode.

interface VariantRowProps {
  index: number;
  field: VariantInput & { reactHookFormId: string };
  watchVariants: VariantInput[];
  register: ReturnType<typeof useForm<ProductFormValues>>["register"];
  setValue: ReturnType<typeof useForm<ProductFormValues>>["setValue"];
  update: (index: number, value: VariantInput) => void;
  remove: (index: number) => void;
  onSetDefault: (index: number) => void;
  isNew: boolean; // true = just appended, start in edit mode
}

function VariantRow({
  index, field, watchVariants, register, setValue,
  remove, onSetDefault, isNew,
}: VariantRowProps) {
  const [editing, setEditing] = useState(isNew);
  const v = watchVariants?.[index] ?? field;
  const discount = calcDiscount(v.originalPrice, v.price);
  const isDefault = v.isDefault;

  return (
    <div
      className={cn(
        "rounded-xl border transition-all duration-200",
        isDefault
          ? "border-violet-300 bg-violet-50/40 shadow-sm"
          : "border-slate-200 bg-white",
        editing && "ring-2 ring-violet-400/30"
      )}
    >
      {/* ── Collapsed header (always visible) ── */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Drag handle placeholder */}
        <span className="text-slate-300 text-xs select-none font-mono">#{index + 1}</span>

        {/* Summary chips */}
        <div className="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
          <span className="font-mono font-semibold text-sm text-slate-800 truncate">
            {v.label || autoLabel(v.value, v.unit) || "Untitled variant"}
          </span>
          {isDefault && (
            <Badge className="bg-violet-600 text-white text-[10px] px-2 py-0 h-5 rounded-full">
              Default
            </Badge>
          )}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-800">₹{v.price}</span>
            {v.originalPrice > v.price && (
              <>
                <span className="line-through text-slate-400">₹{v.originalPrice}</span>
                <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50 text-[10px] h-5 px-1.5">
                  -{discount}%
                </Badge>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Package className="w-3 h-3" />
            <span>{v.stockCount} in stock</span>
          </div>
          {v.id && (
            <span className="text-[10px] font-mono text-slate-300 hidden sm:inline">
              id:{v.id.slice(-8)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {!isDefault && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSetDefault(index)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Set as default</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className={cn(
              "p-1.5 rounded-lg transition-colors text-sm font-medium flex items-center gap-1",
              editing
                ? "bg-violet-100 text-violet-700 hover:bg-violet-200"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            )}
          >
            {editing ? (
              <><ChevronUp className="w-3.5 h-3.5" /><span className="text-xs hidden sm:inline">Done</span></>
            ) : (
              <><Pencil className="w-3.5 h-3.5" /><span className="text-xs hidden sm:inline">Edit</span></>
            )}
          </button>

          <button
            type="button"
            onClick={() => remove(index)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Expandable edit panel ── */}
      {editing && (
        <>
          <Separator />
          <div className="px-4 pb-4 pt-3 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Value */}
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Value *</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 100"
                  {...register(`variants.${index}.value`, {
                    valueAsNumber: true,
                    onChange: (e) => {
                      const lbl = autoLabel(
                        Number(e.target.value),
                        watchVariants?.[index]?.unit || "ml"
                      );
                      setValue(`variants.${index}.label`, lbl);
                    },
                  })}
                  className="font-mono h-9 text-sm"
                />
              </div>

              {/* Unit */}
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Unit *</Label>
                <select
                  {...register(`variants.${index}.unit`, {
                    onChange: (e) => {
                      const lbl = autoLabel(
                        watchVariants?.[index]?.value || 0,
                        e.target.value
                      );
                      setValue(`variants.${index}.label`, lbl);
                    },
                  })}
                  className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                >
                  {UNITS.map((u) => (
                    <option key={u.label} value={u.label}>
                      {u.label} ({u.group})
                    </option>
                  ))}
                </select>
              </div>

              {/* Label */}
              <div className="space-y-1 col-span-2">
                <Label className="text-xs text-slate-500">
                  Display Label{" "}
                  <span className="text-slate-400 font-normal">(auto-generated)</span>
                </Label>
                <Input
                  placeholder="e.g. 100ml"
                  {...register(`variants.${index}.label`)}
                  className="font-mono h-9 text-sm"
                />
              </div>

              {/* Price */}
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Selling Price ₹ *</Label>
                <Input
                  type="number"
                  step="0.01"
                  {...register(`variants.${index}.price`, { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </div>

              {/* Original Price */}
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Original Price ₹</Label>
                <Input
                  type="number"
                  step="0.01"
                  {...register(`variants.${index}.originalPrice`, { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </div>

              {/* Stock */}
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Stock Count</Label>
                <Input
                  type="number"
                  {...register(`variants.${index}.stockCount`, { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </div>

              {/* Live discount badge */}
              <div className="flex items-end pb-0.5">
                {discount > 0 ? (
                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 w-full">
                    <BadgePercent className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">{discount}% off</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 w-full">
                    <span className="text-xs text-slate-400">No discount</span>
                  </div>
                )}
              </div>
            </div>

            {/* Confirm edit button — collapses the panel */}
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                size="sm"
                onClick={() => setEditing(false)}
                className="bg-violet-600 hover:bg-violet-700 text-white h-8 px-4 text-xs gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> Apply changes
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── ProductFormModal ─────────────────────────────────────────────────────────

export function ProductFormModal({
  initialData, categories, brands,
}: ProductFormModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [imageMetas, setImageMetas] = useState<{url: string; description: string; open?: boolean}[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [newVariantIndexes, setNewVariantIndexes] = useState<Set<number>>(new Set());
  const [availableSubCategories, setAvailableSubCategories] =
    useState<CategoryTreeNode[]>([]);
  const [availableSubSubCategories, setAvailableSubSubCategories] =
    useState<CategoryTreeNode[]>([]);
  const [intermediateSubCategory, setIntermediateSubCategory] = useState<string>("");
  const prevCategoryRef = useRef<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const mapToFormValues = useCallback((
    p: ProductWithRelations | null | undefined
  ): ProductFormValues => {
    const categoryId = p?.categoryId ?? "";
    const subSelection = resolveSubCategorySelection(
      p?.subCategoryId,
      categories,
      categoryId
    );

    return {
    name: p?.name ?? "",
    description: p?.description ?? "",
    price: p?.price ?? 0,
    originalPrice: p?.originalPrice ?? 0,
    discount: p?.discount ?? 0,
    stockCount: p?.stockCount ?? 0,
    isNew: p?.isNew ?? true,
    isTool: p?.isTool ?? false,
    isDealOfTheDay: p?.isDealOfTheDay ?? false,
    dealExpires: p?.dealExpires
      ? new Date(p.dealExpires).toISOString().slice(0, 16)
      : "",
    categoryId,
    subCategoryId: subSelection.leaf,
    brandId: p?.brandId ?? brands[0]?.id ?? "",
    images: p?.images ?? [],
    rating: p?.rating ?? 0,
    howToUse: p?.howToUse ?? "",
    benefits: p?.benefits ?? "",
    ingredients: p?.ingredients ?? "",
    variants: (p?.variants as VariantInput[]) ?? [],
  };
  }, [brands, categories]);

  const {
    register, handleSubmit, setValue, reset, watch, control,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: mapToFormValues(initialData),
  });

  const { fields: variantFields, append, remove, update } = useFieldArray({
    control,
    name: "variants",
  });

  const watchIsDeal = watch("isDealOfTheDay");
  const watchCategory = watch("categoryId");
  const watchPrice = watch("price");
  const watchOriginal = watch("originalPrice");
  const watchVariants = watch("variants");
  const watchName = watch("name");

  const contentUploadTag = initialData?.id
    ? initialData.id
    : watchName
      ? watchName
          .toLowerCase()
          .trim()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9\-_.]/g, "")
          .replace(/-+/g, "-")
          .replace(/(^-|-$)/g, "")
      : "new";

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      const d = mapToFormValues(initialData);
      reset(d);
      setImages(d.images);
      const initMetas = (d.images || []).map((u) => ({ url: u, description: "", open: false }));
      setImageMetas(initMetas);
      setValue("imagesMeta", JSON.stringify(initMetas));
      setNewVariantIndexes(new Set());

      const subSelection = resolveSubCategorySelection(
        initialData?.subCategoryId,
        categories,
        d.categoryId
      );
      setIntermediateSubCategory(subSelection.intermediate);
      prevCategoryRef.current = d.categoryId;
    }
  }, [open, initialData, mapToFormValues, reset, categories, setValue]);

  // First Level: Get direct subcategories (depth=0) for selected category
  useEffect(() => {
    const cat = categories.find((c) => c.id === watchCategory);
    if (cat?.subCategories) {
      const firstLevelSubs = cat.subCategories
        .filter((s) => s.depth === 0)
        .map((node) => ({
          id: node.id,
          name: node.name,
          parentId: node.parentId,
          depth: node.depth,
          categoryId: cat.id,
        }));
      setAvailableSubCategories(firstLevelSubs);
    } else {
      setAvailableSubCategories([]);
    }

    const categoryChanged =
      prevCategoryRef.current !== "" &&
      prevCategoryRef.current !== watchCategory;

    if (categoryChanged) {
      setIntermediateSubCategory("");
      setValue("subCategoryId", "");
      setAvailableSubSubCategories([]);
    } else if (
      watchCategory &&
      initialData?.categoryId === watchCategory &&
      initialData?.subCategoryId
    ) {
      const subSelection = resolveSubCategorySelection(
        initialData.subCategoryId,
        categories,
        watchCategory
      );
      setIntermediateSubCategory(subSelection.intermediate);
      if (subSelection.leaf) {
        setValue("subCategoryId", subSelection.leaf);
      }
    }

    prevCategoryRef.current = watchCategory;
  }, [watchCategory, categories, setValue, initialData]);

  // Second Level: Get nested subcategories (depth=1) for selected first-level subcategory
  useEffect(() => {
    const cat = categories.find((c) => c.id === watchCategory);
    if (cat?.subCategories && intermediateSubCategory) {
      // Filter to show only second-level subcategories (depth=1, parentId matches selected)
      const secondLevelSubs = cat.subCategories
        .filter((s) => s.depth === 1 && s.parentId === intermediateSubCategory)
        .map((node) => ({
          id: node.id,
          name: node.name,
          parentId: node.parentId,
          depth: node.depth,
          categoryId: cat.id,
        }));
      setAvailableSubSubCategories(secondLevelSubs);
    } else {
      setAvailableSubSubCategories([]);
    }
  }, [intermediateSubCategory, watchCategory, categories]);

  const handleAddVariant = () => {
    const nextIndex = variantFields.length;
    append({ ...EMPTY_VARIANT, order: nextIndex });
    setNewVariantIndexes((prev) => new Set(prev).add(nextIndex));
  };

  const handleSetDefault = (index: number) => {
    variantFields.forEach((_, idx) => {
      update(idx, { ...watchVariants[idx], isDefault: idx === index });
    });
  };

  // ── Image upload ───────────────────────────────────────────────────────────
  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    await handleFilesUpload(files);
  };

  // Reusable file upload handler used by input, drag/drop and paste
  const handleFilesUpload = async (files: File[] | FileList) => {
    const arr = Array.from(files || []);
    if (!arr.length) return;

    setUploading(true);
    const newUrls: string[] = [];
    const failedFiles: string[] = [];

    // Preflight health check to ensure the upload route is reachable
    try {
      const health = await fetch('/api/upload');
      if (!health.ok) {
        const info = await health.json().catch(() => ({}));
        throw new Error(info.error || `status:${health.status}`);
      }
    } catch (healthErr) {
      console.error('Upload health check failed:', healthErr);
      toast.error(`Upload service unreachable: ${healthErr instanceof Error ? healthErr.message : String(healthErr)}`);
      setUploading(false);
      return;
    }

    try {
      for (const file of arr) {
        try {
          if (!isAllowedProductMediaFile(file)) {
            failedFiles.push(`${file.name} (not an image or video)`);
            continue;
          }

          const maxBytes = getProductMediaMaxBytes(file);
          if (file.size > maxBytes) {
            const limitMb = Math.round(maxBytes / (1024 * 1024));
            failedFiles.push(`${file.name} (exceeds ${limitMb}MB)`);
            continue;
          }

          // Create FormData and upload
          const formData = new FormData();
          formData.append("file", file);
          const folder = `products/${initialData?.id || "new"}`;
          formData.append("folder", folder);

          // Attach a tag (prefer product id, else slugified name) so the server can name the file
          const nameValue = initialData?.id || (typeof watch === 'function' ? watch('name') : undefined);
          const slug = (s?: string) =>
            s
              ? String(s)
                  .toLowerCase()
                  .trim()
                  .replace(/\s+/g, "-")
                  .replace(/[^a-z0-9\-_.]/g, "")
                  .replace(/-+/g, "-")
                  .replace(/(^-|-$)/g, "")
              : undefined;

          if (nameValue) {
            const slugVal = slug(nameValue);
            if (slugVal) formData.append('tag', slugVal);
          }

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error(`Upload error for ${file.name}:`, errorData);
            failedFiles.push(`${file.name} (${response.status}: ${errorData.error || "Unknown error"})`);
            continue;
          }

          const data = await response.json();

          if (!data.url) {
            console.error(`No URL returned for ${file.name}:`, data);
            failedFiles.push(`${file.name} (server error)`);
            continue;
          }

          newUrls.push(data.url);
          toast.success(`✓ ${file.name} uploaded`);
        } catch (fileError) {
          console.error(`File upload error for ${file.name}:`, fileError);
          failedFiles.push(`${file.name} (${fileError instanceof Error ? fileError.message : "Unknown error"})`);
        }
      }

      // Update images if any succeeded
      if (newUrls.length > 0) {
          const updated = [...images, ...newUrls];
          setImages(updated);
          setValue("images", updated);
          // add meta entries for newly uploaded urls
          const newMetas = newUrls.map((u) => ({ url: u, description: "", open: false }));
          const updatedMetas = [...imageMetas, ...newMetas];
          setImageMetas(updatedMetas);
          setValue("imagesMeta", JSON.stringify(updatedMetas));
          toast.success(`${newUrls.length} image(s) uploaded successfully!`);
      }

      // Show error toast if any failed
      if (failedFiles.length > 0) {
        toast.error(`Failed to upload: ${failedFiles.join(", ")}`);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(
        error instanceof Error ? error.message : "Upload failed - please try again"
      );
    } finally {
      setUploading(false);
      // reset any file inputs on the page
      const inputs = document.querySelectorAll<HTMLInputElement>('input[type="file"]');
      inputs.forEach((i) => (i.value = ""));
    }
  };

  const setAsMain = (i: number) => {
    const u = [...images];
    const [moved] = u.splice(i, 1);
    u.unshift(moved);
    setImages(u);
    setValue("images", u);
    // move meta as well
    const m = [...imageMetas];
    const [mmoved] = m.splice(i, 1);
    if (mmoved) m.unshift(mmoved);
    setImageMetas(m);
    setValue("imagesMeta", JSON.stringify(m));
  };

  const removeImg = (i: number) => {
    const u = images.filter((_, idx) => idx !== i);
    setImages(u);
    setValue("images", u);
    const m = imageMetas.filter((_, idx) => idx !== i);
    setImageMetas(m);
    setValue("imagesMeta", JSON.stringify(m));
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (values: ProductFormValues) => {
    setIsSubmitting(true);
    try {
      const calculatedDiscount = calcDiscount(
        Number(values.originalPrice),
        Number(values.price)
      );
      const processedVariants = values.variants.map((v, i) => ({
        ...v,
        order: i,
        label: v.label || autoLabel(v.value, v.unit),
        price: Number(v.price),
        originalPrice: Number(v.originalPrice),
        stockCount: Number(v.stockCount),
      }));

      if (processedVariants.length) {
        let found = false;

        processedVariants.forEach((v) => {
          if (v.isDefault && !found) {
            found = true;
          } else {
            v.isDefault = false;
          }
        });

        if (!found) {
          processedVariants[0].isDefault = true;
        }
      }
      
      const defaultVariant = processedVariants.find(v => v.isDefault);

      if (defaultVariant) {
        values.price = defaultVariant.price;
        values.originalPrice = defaultVariant.originalPrice;
      }

      const resolvedSubCategoryId =
        values.subCategoryId || intermediateSubCategory || "";
      
      const res = await upsertProduct(
        {
          ...values,
          subCategoryId: resolvedSubCategoryId,
          discount: calculatedDiscount,
          benefits: values.benefits || null,
          ingredients: values.ingredients || null,
          variants: processedVariants,
        },
        initialData?.id
      );

      if (res.success) {
        setOpen(false);
        toast.success("Product saved successfully!");
      } else {
        toast.error(res.error || "Something went wrong");
      }
    } catch {
      toast.error("An error occurred while saving");
    } finally {
      setIsSubmitting(false);
    }
  };

  const globalDiscount = calcDiscount(watchOriginal, watchPrice);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {initialData ? (
          <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50">
            <Edit3 className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="bg-slate-900 hover:bg-violet-700 gap-2 shadow-sm">
            <Plus className="w-4 h-4" /> Add Product
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-205 max-h-[92vh] overflow-y-auto scrollbar-hide p-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b sticky top-0 bg-white z-10">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            {initialData ? "Edit Product" : "Create New Product"}
          </DialogTitle>
          <p className="text-xs text-slate-500 mt-0.5">
            {initialData
              ? `Editing: ${initialData.name}`
              : "Fill in the product details below"}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-8">

          {/* ── Basic Info ── */}
          <Section icon={<Tag className="w-3.5 h-3.5" />} title="Basic Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldGroup label="Product Name *" className="col-span-2">
                <Input
                  {...register("name", { required: true })}
                  placeholder="e.g. Cetaphil Gentle Skin Cleanser"
                  className={cn("h-9", errors.name && "border-red-400 focus-visible:ring-red-400")}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-0.5">Name is required</p>
                )}
              </FieldGroup>

              <FieldGroup label="Category *">
                <select
                  {...register("categoryId", { required: true })}
                  className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Sub-category">
                <select
                  value={intermediateSubCategory}
                  onChange={(e) => {
                    setIntermediateSubCategory(e.target.value);
                    setValue("subCategoryId", ""); // Reset final selection
                  }}
                  disabled={!watchCategory}
                  className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm disabled:opacity-40 outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="">None</option>
                  {availableSubCategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Sub-sub-category">
                <select
                  {...register("subCategoryId")}
                  disabled={!intermediateSubCategory}
                  className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm disabled:opacity-40 outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="">None</option>
                  {availableSubSubCategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Brand *">
                <select
                  {...register("brandId")}
                  className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm outline-none focus:ring-2 focus:ring-violet-500"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </FieldGroup>
            </div>
          </Section>

          {/* ── Base Pricing ── */}
          <Section
            icon={<BadgePercent className="w-3.5 h-3.5" />}
            title="Base Pricing"
            subtitle="Used when no size variants are defined"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <FieldGroup label="Selling price ₹">
                <Input
                  type="number"
                  step="0.01"
                  {...register("price", { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </FieldGroup>
              <FieldGroup label="Original price ₹">
                <Input
                  type="number"
                  step="0.01"
                  {...register("originalPrice", { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </FieldGroup>
              <div className="flex items-end pb-0.5">
                {globalDiscount > 0 ? (
                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 w-full">
                    <BadgePercent className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-sm font-bold text-emerald-700">
                      {globalDiscount}% off
                    </span>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 w-full">
                    <span className="text-xs text-slate-400">No discount</span>
                  </div>
                )}
              </div>
              <FieldGroup label="Stock count">
                <Input
                  type="number"
                  {...register("stockCount", { valueAsNumber: true })}
                  className="font-mono h-9 text-sm"
                />
              </FieldGroup>
            </div>
          </Section>

          {/* ── Variants ── */}
          <Section
            icon={<Ruler className="w-3.5 h-3.5" />}
            title="Size / Unit Variants"
            subtitle="Adds selectable size buttons for customers (e.g. 50ml, 100ml)"
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddVariant}
                className="border-violet-200 text-violet-700 hover:bg-violet-50 hover:border-violet-400 h-8 gap-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Variant
              </Button>
            }
          >
            {variantFields.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl py-8 text-center">
                <Package className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No variants — product sells as a single unit</p>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="mt-3 text-xs text-violet-600 hover:text-violet-800 underline underline-offset-2"
                >
                  Add first variant
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Stats bar */}
                <div className="flex items-center gap-3 text-xs text-slate-500 px-1">
                  <span>{variantFields.length} variant{variantFields.length !== 1 ? "s" : ""}</span>
                  <span>·</span>
                  <span>
                    {watchVariants?.filter((v) => v.stockCount > 0).length ?? 0} in stock
                  </span>
                  <span>·</span>
                  <span>
                    {watchVariants?.some((v) => v.isDefault) ? (
                      <>Default: <strong className="text-violet-600 font-medium">
                        {watchVariants.find((v) => v.isDefault)?.label || "Variant 1"}
                      </strong></>
                    ) : (
                      <span className="text-amber-500">No default set</span>
                    )}
                  </span>
                </div>

                {variantFields.map((field, i) => (
                  <VariantRow
                    key={field.id}
                    index={i}
                    field={{ ...field, reactHookFormId: field.id }}
                    watchVariants={watchVariants ?? []}
                    register={register}
                    setValue={setValue}
                    update={update}
                    remove={(idx) => {
                      remove(idx);
                      setNewVariantIndexes((prev) => {
                        const next = new Set(prev);
                        next.delete(idx);
                        return next;
                      });
                    }}
                    onSetDefault={handleSetDefault}
                    isNew={newVariantIndexes.has(i)}
                  />
                ))}
              </div>
            )}
          </Section>

          {/* ── Media Gallery ── */}
          <Section
            icon={<ImageIcon className="w-3.5 h-3.5" />}
            title="Media Gallery"
            subtitle="Images, GIFs, and videos"
          >
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 p-3 border rounded-xl bg-slate-50/60">
              {images.map((url, i) => (
                <div
                  key={`${url}-${i}`}
                  className="relative aspect-square rounded-lg border bg-white overflow-hidden group shadow-sm"
                >
                  <ProductMediaPreview url={url} alt="Product media" />
                  {i === 0 && (
                    <div className="absolute top-0 left-0 bg-violet-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-br-lg">
                      MAIN
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-1.5 transition-opacity">
                    <button
                      type="button"
                      onClick={() => removeImg(i)}
                      className="bg-red-500 text-white rounded-full p-1 hover:scale-110 transition-transform"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    {i !== 0 && (
                      <button
                        type="button"
                        onClick={() => setAsMain(i)}
                        className="text-[9px] font-bold bg-white text-black px-2 py-0.5 rounded-full hover:bg-slate-100"
                      >
                        Set main
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div
                onClick={() => fileInputRef.current?.click()}
                onPaste={async (e) => {
                  try {
                    const items = e.clipboardData?.items;
                    if (!items) return;
                    const files: File[] = [];
                    for (let i = 0; i < items.length; i++) {
                      const it = items[i];
                      if (it.kind === 'file') {
                        const f = it.getAsFile();
                        if (f) files.push(f);
                      }
                    }
                    if (files.length) await handleFilesUpload(files);
                  } catch (err) {
                    console.error('Paste upload failed', err);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const dt = e.dataTransfer;
                  if (!dt) return;
                  const files = Array.from(dt.files || []);
                  if (files.length) await handleFilesUpload(files);
                }}
                className={"border-2 border-dashed rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer transition-all " +
                  (dragActive ? "border-violet-400 bg-white" : "border-slate-300 bg-transparent hover:border-violet-400 hover:bg-white")}
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
                ) : (
                  <UploadCloud className="w-5 h-5 text-slate-400" />
                )}
                <span className="text-[10px] text-slate-500 font-medium mt-1">
                  {uploading ? "Uploading..." : "Add media — paste or drop files here"}
                </span>
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleUpload}
                  accept={PRODUCT_MEDIA_ACCEPT}
                />
              </div>
            </div>
            {images.length > 0 && (
              <p className="text-xs text-slate-400 mt-1">
                {images.length} item{images.length !== 1 ? "s" : ""} · First item is the main thumbnail · GIF/video up to 20MB
              </p>
            )}
          </Section>

<Accordion type="single" collapsible className="w-full">
  <AccordionItem value="spec" className="border-zinc-100">
      <Section icon={<Info className="w-3.5 h-3.5" />} title="Description">
    <AccordionTrigger className="text-[11px] font-bold uppercase tracking-widest">Description</AccordionTrigger>
    
    <AccordionContent>
          <FieldGroup label="Description" className="col-span-2">
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Product description with headings, lists, and images..."
                  enableImages
                  uploadFolder={`products/${initialData?.id || "new"}/content`}
                  uploadTag={contentUploadTag}
                  minHeight="160px"
                />
              )}
            />
          </FieldGroup>
          </AccordionContent>
          </Section>
          </AccordionItem>
          {/* ── Extra Info ── */}
          <AccordionItem value="benefits" className="border-zinc-100">
                <AccordionTrigger className="text-[11px] font-bold uppercase tracking-widest">Extra Informations</AccordionTrigger>
<AccordionContent>
          <Section icon={<Info className="w-3.5 h-3.5" />} title="Extra Information">
            <div className="space-y-4">
              <FieldGroup label="How to use">
                <Controller
                  name="howToUse"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Step-by-step usage instructions..."
                      minHeight="120px"
                    />
                  )}
                />
              </FieldGroup>
              <FieldGroup label="Key benefits">
                <Controller
                  name="benefits"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="List key benefits with bullet points..."
                      minHeight="100px"
                    />
                  )}
                />
              </FieldGroup>
              <FieldGroup label="Ingredients">
                <Controller
                  name="ingredients"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Full ingredient list..."
                      minHeight="100px"
                    />
                  )}
                />
              </FieldGroup>
            </div>
          </Section>
          </AccordionContent>
          </AccordionItem>
</Accordion>
          {/* ── Flags ── */}
          <Section title="Product Flags">
            <div className="flex flex-wrap gap-4 p-4 bg-slate-50/60 border rounded-xl">
              {[
                { id: "isNew", label: "New Arrival", color: "text-blue-600" },
                { id: "isTool", label: "Professional Tool", color: "text-amber-600" },
                { id: "isDealOfTheDay", label: "Flash Deal", color: "text-red-600" },
              ].map(({ id, label, color }) => (
                <div key={id} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    checked={watch(id as keyof ProductFormValues) as boolean}
                    onCheckedChange={(v) =>
                      setValue(id as keyof ProductFormValues, !!v)
                    }
                  />
                  <Label
                    htmlFor={id}
                    className={cn("cursor-pointer text-sm font-medium", color)}
                  >
                    {label}
                  </Label>
                </div>
              ))}
            </div>

            {watchIsDeal && (
              <div className="mt-3 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                <Label className="text-xs text-red-600 font-medium">
                  Flash Deal Expiry *
                </Label>
                <Input
                  type="datetime-local"
                  {...register("dealExpires")}
                  className="border-red-200 focus-visible:ring-red-400 h-9 text-sm"
                />
              </div>
            )}
          </Section>

          {/* ── Actions ── */}
          <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white pb-2 -mx-6 px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="px-5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || uploading}
              className="bg-violet-600 hover:bg-violet-700 text-white px-7 gap-2"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : (
                <><Check className="w-4 h-4" /> {initialData ? "Update Product" : "Save Product"}</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

function Section({
  title, subtitle, icon, action, children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            {icon}
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-0.5 font-normal normal-case tracking-normal">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </section>
  );
}

function FieldGroup({
  label, hint, className, children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <Label className="text-xs text-slate-600 font-medium">{label}</Label>
      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
      {children}
    </div>
  );
}