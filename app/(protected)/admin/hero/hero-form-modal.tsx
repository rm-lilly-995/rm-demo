// app/admin/hero/hero-form-modal.tsx
"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { HeroSlider } from "@prisma/client";
import { Plus, Edit, Loader2, UploadCloud, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { upsertHero, HeroInput } from "@/lib/actions/admin/hero/hero-actions";
import { uploadHeroImage } from "@/lib/actions/admin/hero/upload-action";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { buildHeroRedirectLink, parseHeroRedirectLink } from "@/lib/hero-redirect";

interface HeroFormModalProps {
  initialData?: HeroSlider | null;
}

interface BrandOption {
  id: string;
  name: string;
}

interface CategoryOption {
  id: string;
  name: string;
  slug?: string | null;
}

interface SubCategoryOption {
  id: string;
  name: string;
  categoryId: string;
}

interface FlatCategoryNode {
  id: string;
  name: string;
  categoryId?: string;
  children?: FlatCategoryNode[];
}

function flattenSubCategories(nodes: FlatCategoryNode[], categoryId: string): SubCategoryOption[] {
  return nodes.flatMap((node) => {
    const current: SubCategoryOption[] = [{ id: node.id, name: node.name, categoryId }];
    if (node.children?.length) {
      return current.concat(flattenSubCategories(node.children, categoryId));
    }
    return current;
  });
}

function getInitialRedirectSelection(initialData?: HeroSlider | null) {
  const parsed = parseHeroRedirectLink(initialData?.link);

  return {
    brandId: parsed.brandId ?? "",
    categoryId: parsed.categoryId ?? "",
    subCategoryId: parsed.subCategoryId ?? "",
  };
}

export function HeroFormModal({ initialData }: HeroFormModalProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(initialData?.image || null);
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategoryOption[]>([]);
  const initialRedirectSelection = getInitialRedirectSelection(initialData);
  const [selectedBrandId, setSelectedBrandId] = useState(initialRedirectSelection.brandId);
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialRedirectSelection.categoryId);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(initialRedirectSelection.subCategoryId);

  const { register, handleSubmit, setValue, reset } = useForm<HeroInput>({
    defaultValues: initialData ? {
      title: initialData.title ?? undefined,
      subtitle: initialData.subtitle ?? undefined,
      image: initialData.image,
      bgColor: initialData.bgColor,
      isActive: initialData.isActive,
      link: initialData.link ?? undefined,
    } : {
      title: "",
      subtitle: "",
      image: "",
      bgColor: "bg-pink-600",
      link: "",
    },
  });

  useEffect(() => {
    const loadOptions = async () => {
      const [brandRes, categoryRes] = await Promise.all([
        fetch("/api/admin/brands"),
        fetch("/api/admin/category-tree"),
      ]);

      const brandData = await brandRes.json();
      const categoryData = await categoryRes.json();

      setBrands(Array.isArray(brandData) ? brandData : brandData.brands ?? []);
      const categoryList = Array.isArray(categoryData) ? categoryData : categoryData.data ?? [];
      setCategories(categoryList);

      const flattened = categoryList.flatMap((category: CategoryOption & { subTree?: FlatCategoryNode[] }) => {
        if (!category.subTree?.length) return [];
        return flattenSubCategories(category.subTree, category.id);
      });

      setSubCategories(flattened);
    };

    if (open) {
      loadOptions();
    }
  }, [open]);

  const handleCategoryChange = (value: string) => {
    const nextValue = value === "__none__" ? "" : value;
    setSelectedCategoryId(nextValue);
    setSelectedSubCategoryId("");
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Create instant local preview
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await uploadHeroImage(formData);
    
    if (res.success && res.url) {
      setValue("image", res.url); // Set the DB path
      toast.success("Image uploaded!");
    } else {
      setPreview(null);
      toast.error("Upload failed");
    }
    setIsUploading(false);
  };

  const onSubmit = async (data: HeroInput) => {
    if (!data.image) return toast.error("Please upload an image");

    const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
    const redirectLink = buildHeroRedirectLink(
      {
        brandId: selectedBrandId || undefined,
        categoryId: selectedCategoryId || undefined,
        subCategoryId: selectedSubCategoryId || undefined,
      },
      {
        categorySlug: selectedCategory?.slug || undefined,
      }
    );

    const payload = {
      ...data,
      link: redirectLink,
    };
    
    const res = await upsertHero(payload, initialData?.id);
    if (res.success) {
      toast.success("Slide saved!");
      setOpen(false);
      if (!initialData) {
        reset();
        setPreview(null);
        setSelectedBrandId("");
        setSelectedCategoryId("");
        setSelectedSubCategoryId("");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={initialData ? "ghost" : "default"} size={initialData ? "icon" : "default"}>
          {initialData ? <Edit className="h-4 w-4" /> : <><Plus className="h-4 w-4 mr-2" /> Add Slide</>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader><DialogTitle>{initialData ? "Edit" : "New"} Hero Slide</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          
          <div className="space-y-2">
            <Label>Slide Image (1920x1080)</Label>
            <div className="border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50 relative min-h-[180px]">
              {preview ? (
                <div className="relative w-full aspect-video">
                  <img src={preview} className="w-full h-full object-cover rounded-lg" alt="Preview" />
                  <button 
                    type="button" 
                    onClick={() => { setPreview(null); setValue("image", ""); }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center gap-2 w-full py-8">
                  {isUploading ? <Loader2 className="animate-spin text-pink-600" /> : <UploadCloud className="text-slate-400 w-10 h-10" />}
                  <span className="text-sm font-medium">Upload Banner Image</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Title</Label>
            <Input {...register("title", { required: true })} placeholder="e.g. UP TO 50% OFF" />
          </div>

          <div className="space-y-2">
            <Label>Theme Color</Label>
            <Input {...register("bgColor")} placeholder="bg-pink-600 or #FF0055" />
          </div>

          <div className="space-y-2">
            <Label>Redirect Target</Label>
            <p className="text-xs text-muted-foreground">Choose where this banner should go when clicked. A brand, category, or sub-category selection will route to the shop with the matching filters.</p>

            <div className="space-y-3 rounded-lg border p-3">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wide">Brand</Label>
                <Select
                  value={selectedBrandId}
                  onValueChange={(value) => {
                    setSelectedBrandId(value === "__none__" ? "" : value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="No brand filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">No brand filter</SelectItem>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wide">Category</Label>
                <Select
                  value={selectedCategoryId}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="No category filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">No category filter</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wide">Sub-category</Label>
                <Select
                  value={selectedSubCategoryId}
                  onValueChange={(value) => {
                    setSelectedSubCategoryId(value === "__none__" ? "" : value);
                  }}
                  disabled={!selectedCategoryId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a sub-category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">No sub-category filter</SelectItem>
                    {subCategories
                      .filter((item) => !selectedCategoryId || item.categoryId === selectedCategoryId)
                      .map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isUploading}>
            {isUploading ? "Uploading..." : "Save Hero Slide"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}