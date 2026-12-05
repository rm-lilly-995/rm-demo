"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Plus, Loader2, Type, Edit3, UploadCloud, X, FileText, Layers } from "lucide-react";
import { CategoryInput, upsertCategory } from "@/lib/actions/admin/categories/category-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; 
import { toast } from "sonner";
import { SubCategoryManager } from "./sub-category-manager";
import { CategoryWithRelations } from "./types"; // Import the type created above

interface CategoryFormModalProps {
  // Use the extended type here to fix the "Property does not exist" error
  initialData?: CategoryWithRelations | null;
}

export function CategoryFormModal({ initialData }: CategoryFormModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(initialData?.thumbnail || null);
  const isEdit = !!initialData;

  const { register, handleSubmit, setValue, watch, reset } = useForm<CategoryInput>({
    defaultValues: initialData || {
      name: "",
      type: "ESSENTIAL",
      description: "",
      bgColor: "#F3E8FF",
      textColor: "#581C87",
      thumbnail: "",
    }
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
      setPreview(initialData.thumbnail || null);
    } else {
      reset({
        name: "",
        type: "ESSENTIAL",
        description: "",
        bgColor: "#F3E8FF",
        textColor: "#581C87",
        thumbnail: "",
      });
      setPreview(null);
    }
  }, [initialData, reset, open]);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return toast.error("Image must be less than 2MB");
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "thumbnails/admin/categories");

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      if (data.url) {
        setValue("thumbnail", data.url);
        setPreview(data.url);
        toast.success("Image uploaded successfully!");
      }
    } catch (error: unknown) {
      console.log('failed to upload', error)
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: CategoryInput) => {
    setIsSubmitting(true);
    try {
      const result = await upsertCategory(data, initialData?.id);
      
      if (result.success) {
        toast.success(isEdit ? "Category updated!" : "Category created!");
        setOpen(false);
        router.refresh();
        if (!isEdit) {
            reset();
            setPreview(null);
        }
      } else {
        toast.error(result.error || "Something went wrong");
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-primary transition-colors">
            <Edit3 className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="flex items-center gap-2 shadow-sm">
            <Plus className="w-4 h-4" /> Add Category
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Category" : "Add New Category"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update category details and branding." : "Create a new category with custom properties."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <Type className="w-4 h-4 text-muted-foreground" /> Name
              </Label>
              <Input id="name" {...register("name", { required: "Required" })} placeholder="Cosmetics" />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-muted-foreground" /> Type
              </Label>
              <select 
                {...register("type")} 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="ESSENTIAL">ESSENTIAL</option>
                <option value="TOOL">TOOL</option>
                <option value="GIFT">GIFT</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" /> Description
            </Label>
            <Textarea 
              {...register("description")} 
              placeholder="Enter category description..." 
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Background</Label>
              <Input type="color" {...register("bgColor")} className="h-10 cursor-pointer p-1" />
            </div>
            <div className="space-y-2">
              <Label>Text Color</Label>
              <Input type="color" {...register("textColor")} className="h-10 cursor-pointer p-1" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Icon / Thumbnail</Label>
            <div className="mt-2 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 bg-slate-50 transition hover:bg-slate-100 relative">
              {preview ? (
                <div className="relative w-24 h-24 group">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-md shadow-md" />
                  <button 
                    type="button"
                    onClick={() => { setPreview(null); setValue("thumbnail", ""); }}
                    className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 shadow-lg"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center cursor-pointer w-full py-2">
                  {uploading ? <Loader2 className="animate-spin text-primary" /> : <UploadCloud className="w-8 h-8 text-slate-400" />}
                  <span className="text-xs font-medium mt-2">Click to upload image</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                </label>
              )}
            </div>
          </div>

          {/* SUB-CATEGORY SECTION - ONLY VISIBLE ON EDIT */}
          {isEdit && initialData && (
            <div className="pt-6 mt-6 border-t">
              <SubCategoryManager 
                categoryId={initialData.id} 
                initialSubCategories={initialData.subCategories || []} 
              />
            </div>
          )}

          <div className="p-4 border rounded-xl flex flex-col items-center justify-center bg-slate-50/30">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Live Preview</span>
            <div 
              className="px-6 py-2 rounded-full font-bold shadow-sm"
              style={{ backgroundColor: watch("bgColor"), color: watch("textColor") }}
            >
              {watch("name") || "Category Name"}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting || uploading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Update Category" : "Create Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}