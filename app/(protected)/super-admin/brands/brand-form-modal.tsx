"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Plus, Loader2, UploadCloud, X, Edit3, Tag, Palette, ImageIcon, Type, Trash2, Layers, Sparkles, BadgePercent, CheckCircle2 } from "lucide-react";
import { BrandInput, upsertBrand, deleteBrand } from "@/lib/actions/admin/brands/brand-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

// Use a custom type for the prop to include relational data from Prisma
interface BrandWithCategories {
  id: string;
  name: string;
  logo: string | null;
  offerImage: string | null;
  offerText: string | null;
  offerColor: string | null;
  isFeatured?: boolean | null;
  isPromoted?: boolean | null;
  promotionCategoryIds?: string[];
  promotionSubCategoryIds?: string[];
  categories: { id: string; name: string }[];
}

interface BrandFormModalProps {
  initialData?: BrandWithCategories | null;
  availableCategories: { id: string; name: string }[];
  availableSubCategories?: { id: string; name: string; categoryId: string }[];
}

export function BrandFormModal({ initialData, availableCategories, availableSubCategories = [] }: BrandFormModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "offerImage" | null>(null);
  
  const [logoPreview, setLogoPreview] = useState<string | null>(initialData?.logo || null);
  const [offerPreview, setOfferPreview] = useState<string | null>(initialData?.offerImage || null);

  const isEdit = !!initialData;

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<BrandInput>({
    defaultValues: {
      name: initialData?.name || "",
      offerText: initialData?.offerText || "",
      offerColor: initialData?.offerColor || "#000000",
      logo: initialData?.logo || "",
      offerImage: initialData?.offerImage || "",
      isFeatured: initialData?.isFeatured ?? false,
      isPromoted: initialData?.isPromoted ?? false,
      promotionCategoryIds: initialData?.promotionCategoryIds || [],
      promotionSubCategoryIds: initialData?.promotionSubCategoryIds || [],
      categoryIds: initialData?.categories?.map((c) => c.id) || [],
    },
  });

  const selectedCategoryIds = watch("categoryIds") || [];
  const isPromoted = watch("isPromoted") || false;
  const selectedPromotionCategoryIds = watch("promotionCategoryIds") || [];
  const selectedPromotionSubCategoryIds = watch("promotionSubCategoryIds") || [];
  const availablePromotionSubCategories = availableSubCategories.filter((sub) => selectedCategoryIds.includes(sub.categoryId));

  // Reset form state whenever the modal opens so add-brand starts fresh.
  useEffect(() => {
    if (!open) return;

    if (initialData) {
      reset({
        name: initialData.name,
        offerText: initialData.offerText || "",
        offerColor: initialData.offerColor || "#000000",
        logo: initialData.logo || "",
        offerImage: initialData.offerImage || "",
        isFeatured: initialData.isFeatured ?? false,
        isPromoted: initialData.isPromoted ?? false,
        promotionCategoryIds: initialData.promotionCategoryIds || [],
        promotionSubCategoryIds: initialData.promotionSubCategoryIds || [],
        categoryIds: initialData.categories?.map((c) => c.id) || [],
      });
      setLogoPreview(initialData.logo || null);
      setOfferPreview(initialData.offerImage || null);
      return;
    }

    reset({
      name: "",
      offerText: "",
      offerColor: "#000000",
      logo: "",
      offerImage: "",
      isFeatured: false,
      isPromoted: false,
      promotionCategoryIds: [],
      promotionSubCategoryIds: [],
      categoryIds: [],
    });
    setLogoPreview(null);
    setOfferPreview(null);
  }, [initialData, open, reset]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>, field: "logo" | "offerImage") => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(field);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "brands");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        setValue(field, data.url);
        if (field === "logo") {
          setLogoPreview(data.url);
        } else {
          setOfferPreview(data.url);
        }
        toast.success("Upload successful");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const onSubmit = async (data: BrandInput) => {
    setIsSubmitting(true);
    try {
      const result = await upsertBrand(data, initialData?.id);
      if (result.success) {
        toast.success(isEdit ? "Brand updated!" : "Brand created!");
        reset({
          name: "",
          offerText: "",
          offerColor: "#000000",
          logo: "",
          offerImage: "",
          isFeatured: false,
          isPromoted: false,
          promotionCategoryIds: [],
          promotionSubCategoryIds: [],
          categoryIds: [],
        });
        setLogoPreview(null);
        setOfferPreview(null);
        setOpen(false);
      } else {
        toast.error(result.error || "Failed to save brand");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDelete = async () => {
    if (!initialData?.id) return;
    setIsDeleting(true);
    try {
      const result = await deleteBrand(initialData.id);
      if (result.success) {
        toast.success("Brand deleted successfully");
        setOpen(false);
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
            <Edit3 className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="gap-2 bg-pink-600 hover:bg-pink-700">
            <Plus className="w-4 h-4" /> Add Brand
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <DialogTitle>{isEdit ? "Edit Brand" : "Add New Brand"}</DialogTitle>
            <DialogDescription>Configure brand identity and category links.</DialogDescription>
          </div>
          {isEdit && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete the brand. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete} className="bg-red-600">
                    {isDeleting ? <Loader2 className="animate-spin" /> : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2"><Type className="w-4 h-4" /> Brand Name</Label>
            <Input {...register("name", { required: "Name is required" })} placeholder="e.g. Glow Recipe" />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <Label className="flex items-center gap-2"><Layers className="w-4 h-4" /> Brand Visibility</Label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-amber-300 text-amber-600" {...register("isFeatured")} />
                  Featured
                </label>
                <label className="flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-medium text-rose-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-rose-300 text-rose-600" {...register("isPromoted")} />
                  Promoted
                </label>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500">Featured brands surface higher in discovery, and promoted brands unlock banner and category targeting options.</p>
          </div>

          {/* CATEGORY MULTI-SELECT SECTION */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2"><Layers className="w-4 h-4" /> Linked Categories</Label>
            <div className="grid grid-cols-2 gap-2 p-4 border rounded-lg bg-zinc-50/50">
              {(availableCategories || []).map((cat) => (
                <label key={cat.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-white transition-all cursor-pointer border border-transparent hover:border-zinc-200">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-zinc-300 text-pink-600 focus:ring-pink-500"
                    checked={selectedCategoryIds.includes(cat.id)}
                    onChange={(e) => {
                      const updatedIds = e.target.checked
                        ? [...selectedCategoryIds, cat.id]
                        : selectedCategoryIds.filter((id) => id !== cat.id);
                      const filteredPromotionCategoryIds = (watch("promotionCategoryIds") || []).filter((id) => updatedIds.includes(id));
                      const filteredPromotionSubCategoryIds = (watch("promotionSubCategoryIds") || []).filter((subId) =>
                        availableSubCategories.some((sub) => sub.id === subId && updatedIds.includes(sub.categoryId))
                      );
                      setValue("categoryIds", updatedIds);
                      setValue("promotionCategoryIds", filteredPromotionCategoryIds);
                      setValue("promotionSubCategoryIds", filteredPromotionSubCategoryIds);
                    }}
                  />
                  <span className="text-xs font-medium text-zinc-700">{cat.name}</span>
                </label>
              ))}
            </div>
            <p className="text-[10px] text-zinc-400">Select which categories this brand belongs to (e.g., Skin, Hair).</p>
          </div>

          {isPromoted && (
            <div className="space-y-4 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-orange-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                <Sparkles className="h-4 w-4" /> Promotion Setup
              </div>
              <p className="text-[11px] text-zinc-600">Add a promotional banner, offer copy, and choose the category and sub-category levels that should surface this brand.</p>

              <div className="space-y-2">
                <Label className="flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Promotion Banner</Label>
                <div className="border-2 border-dashed rounded-lg aspect-[21/9] flex items-center justify-center bg-white/80 relative group overflow-hidden">
                  {offerPreview ? (
                    <>
                      <img src={offerPreview} className="w-full h-full object-cover" alt="Banner" />
                      <button type="button" onClick={() => {setOfferPreview(null); setValue("offerImage", "");}} 
                        className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm text-red-500 rounded-full p-1.5 shadow-sm hover:bg-white transition-colors">
                        <X className="w-4 h-4"/>
                      </button>
                    </>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center w-full h-full justify-center">
                      {uploading === "offerImage" ? <Loader2 className="animate-spin" /> : <UploadCloud className="w-8 h-8 text-slate-400" />}
                      <span className="text-[10px] text-slate-500 mt-2 font-medium">Upload banner for this promotion</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, "offerImage")} />
                    </label>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Tag className="w-4 h-4" /> Offer Copy</Label>
                <Input {...register("offerText")} placeholder="e.g. 10% Off, Upto 20% Off, Save ₹100" />
                <p className="text-[10px] text-zinc-500">Use a short offer string like 10%, 100, up to 20%, or up to 200.</p>
              </div>

              <div className="space-y-3">
                <Label className="flex items-center gap-2"><BadgePercent className="w-4 h-4" /> Promotion Targets</Label>
                <div className="rounded-xl border border-white/80 bg-white/80 p-3 space-y-3">
                  {selectedCategoryIds.length === 0 ? (
                    <p className="text-[11px] text-zinc-500">Select linked categories above to enable promotion targeting.</p>
                  ) : (
                    availableCategories.filter((cat) => selectedCategoryIds.includes(cat.id)).map((cat) => (
                      <div key={cat.id} className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3">
                        <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-zinc-300 text-rose-600"
                            checked={selectedPromotionCategoryIds.includes(cat.id)}
                            onChange={(e) => {
                              const updatedIds = e.target.checked
                                ? [...selectedPromotionCategoryIds, cat.id]
                                : selectedPromotionCategoryIds.filter((id) => id !== cat.id);
                              setValue("promotionCategoryIds", updatedIds);
                            }}
                          />
                          {cat.name}
                        </label>
                        {availablePromotionSubCategories.filter((sub) => sub.categoryId === cat.id).length > 0 && (
                          <div className="ml-6 mt-2 grid grid-cols-2 gap-2">
                            {availablePromotionSubCategories.filter((sub) => sub.categoryId === cat.id).map((sub) => (
                              <label key={sub.id} className="flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[11px] text-zinc-600">
                                <input
                                  type="checkbox"
                                  className="h-3.5 w-3.5 rounded border-zinc-300 text-rose-600"
                                  checked={selectedPromotionSubCategoryIds.includes(sub.id)}
                                  onChange={(e) => {
                                    const updatedIds = e.target.checked
                                      ? [...selectedPromotionSubCategoryIds, sub.id]
                                      : selectedPromotionSubCategoryIds.filter((id) => id !== sub.id);
                                    setValue("promotionSubCategoryIds", updatedIds);
                                  }}
                                />
                                {sub.name}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Brand Logo</Label>
              <div className="border-2 border-dashed rounded-full w-24 h-24 mx-auto flex items-center justify-center bg-slate-50 relative group overflow-hidden">
                {logoPreview ? (
                  <>
                    <img src={logoPreview} className="w-full h-full object-contain p-2" alt="Logo" />
                    <button type="button" onClick={() => {setLogoPreview(null); setValue("logo", "");}} 
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                      <X className="w-5 h-5"/>
                    </button>
                  </>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center p-2">
                    {uploading === "logo" ? <Loader2 className="animate-spin" /> : <UploadCloud className="w-6 h-6 text-slate-400" />}
                    <span className="text-[10px] text-slate-500 mt-1">Upload</span>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, "logo")} />
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Palette className="w-4 h-4" /> Theme Color</Label>
              <div className="flex gap-2">
                <Input type="color" {...register("offerColor")} className="w-12 h-10 p-1 cursor-pointer rounded-md" />
                <Input {...register("offerColor")} className="font-mono text-xs uppercase" maxLength={7} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !!uploading} className="bg-zinc-900 hover:bg-zinc-800">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Update Brand" : "Create Brand"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}