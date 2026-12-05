// app/admin/promotions/promotion-form-modal.tsx
"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Promotion } from "@prisma/client";
import { PromotionInput, PromotionType, upsertPromotion } from "@/lib/actions/admin/promotions/promotion-actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Edit3, Loader2, UploadCloud, X, Percent, Banknote, Target } from "lucide-react";

interface PromotionFormModalProps {
  initialData?: Promotion | null;
  availableCategories: { id: string; name: string }[];
  availableBrands: { id: string; name: string }[];
}

export function PromotionFormModal({ initialData, availableCategories, availableBrands }: PromotionFormModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [bannerPreview, setBannerPreview] = useState<string | null>(initialData?.bannerImage || null);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<PromotionInput>({
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      bannerImage: initialData?.bannerImage || "",
      minDiscount: initialData?.minDiscount || 0,
      discountType: (initialData?.discountType as PromotionType) || "PERCENT",
      categoryIds: initialData?.categoryIds || [],
      brandIds: initialData?.brandIds || [],
      isActive: initialData?.isActive ?? true
    }
  });

  const titleValue = watch("title");
  const selectedType = watch("discountType");
  const selectedCats = watch("categoryIds");
  const selectedBrands = watch("brandIds");

  // Logic: Auto-generate URL-friendly slug
  useEffect(() => {
    if (!initialData && titleValue) {
      const slug = titleValue
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setValue("slug", slug);
    }
  }, [titleValue, setValue, initialData]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "promotions");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        setValue("bannerImage", data.url);
        setBannerPreview(data.url);
        toast.success("Banner uploaded");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: PromotionInput) => {
    setIsSubmitting(true);
    const res = await upsertPromotion(data, initialData?.id);
    if (res.success) {
      toast.success(initialData ? "Promotion Updated" : "Promotion Created");
      setOpen(false);
      if (!initialData) reset();
    } else {
      toast.error(res.error);
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {initialData ? (
          <Button variant="ghost" size="icon" className="text-blue-600 hover:bg-blue-50">
            <Edit3 className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="bg-pink-600 hover:bg-pink-700 font-bold gap-2">
            <Plus className="w-4 h-4" /> Add Promo Banner
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase tracking-tight">
            {initialData ? "Edit Promotion" : "Create New Promotion"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase">Campaign Title</Label>
              <Input {...register("title", { required: true })} placeholder="e.g., Payday Sale" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase">URL Slug</Label>
              <Input {...register("slug", { required: true })} />
            </div>
          </div>

          {/* DISCOUNT CONFIGURATION CARD */}
          <div className="bg-zinc-900 p-5 rounded-2xl text-white">
            <div className="flex items-center gap-2 mb-4 text-pink-400">
              <Percent className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Discount Strategy</span>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-zinc-400 text-[10px] uppercase">Reduction Type</Label>
                <Select 
                  defaultValue={selectedType} 
                  onValueChange={(val: PromotionType) => setValue("discountType", val)}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENT">Percentage Off (%)</SelectItem>
                    <SelectItem value="FIXED">Fixed Amount Off (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-400 text-[10px] uppercase">
                  {selectedType === "PERCENT" ? "Value in %" : "Value in ₹"}
                </Label>
                <div className="relative">
                  <Input 
                    type="number" 
                    {...register("minDiscount", { required: true })}
                    className="bg-zinc-800 border-zinc-700 h-11 pl-10"
                    placeholder={selectedType === "PERCENT" ? "20" : "500"}
                  />
                  <div className="absolute left-3 top-3 text-zinc-500">
                    {selectedType === "PERCENT" ? "%" : "₹"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BANNER UPLOAD */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase">Marketing Banner</Label>
            <div className="border-2 border-dashed rounded-2xl aspect-[21/9] flex items-center justify-center bg-zinc-50 relative group overflow-hidden border-zinc-200">
              {bannerPreview ? (
                <>
                  <img src={bannerPreview} className="w-full h-full object-cover" alt="Banner" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button type="button" variant="destructive" size="icon" onClick={() => { setBannerPreview(null); setValue("bannerImage", ""); }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full text-zinc-400 hover:text-pink-500 transition-colors">
                  {isUploading ? <Loader2 className="animate-spin w-8 h-8" /> : <UploadCloud className="w-8 h-8" />}
                  <span className="text-[10px] font-bold uppercase mt-2">Click to upload banner</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                </label>
              )}
            </div>
          </div>

          {/* TARGETING RULES */}
          <div className="grid grid-cols-2 gap-6 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2">
                <Target className="w-3 h-3" /> Target Categories
              </Label>
              <ScrollArea className="h-40 bg-white border rounded-xl p-3">
                {availableCategories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-3 py-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded accent-pink-600"
                      checked={selectedCats.includes(cat.id)}
                      onChange={(e) => {
                        const next = e.target.checked ? [...selectedCats, cat.id] : selectedCats.filter(id => id !== cat.id);
                        setValue("categoryIds", next);
                      }}
                    />
                    <span className="text-xs font-medium group-hover:text-pink-600 transition-colors">{cat.name}</span>
                  </label>
                ))}
              </ScrollArea>
            </div>

            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2">
                <Target className="w-3 h-3" /> Target Brands
              </Label>
              <ScrollArea className="h-40 bg-white border rounded-xl p-3">
                {availableBrands.map(brand => (
                  <label key={brand.id} className="flex items-center gap-3 py-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded accent-pink-600"
                      checked={selectedBrands.includes(brand.id)}
                      onChange={(e) => {
                        const next = e.target.checked ? [...selectedBrands, brand.id] : selectedBrands.filter(id => id !== brand.id);
                        setValue("brandIds", next);
                      }}
                    />
                    <span className="text-xs font-medium group-hover:text-pink-600 transition-colors">{brand.name}</span>
                  </label>
                ))}
              </ScrollArea>
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting || isUploading} className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 text-sm font-black uppercase tracking-widest rounded-xl">
            {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : initialData ? "Update Campaign" : "Launch Campaign"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}