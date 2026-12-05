"use client";

import { useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Plus, Loader2, Type, UploadCloud, X, FileText, Layers } from "lucide-react";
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

export function AddCategoryModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const { 
    register, 
    handleSubmit, 
    reset, 
    watch,
    setValue,
    formState: { errors } 
  } = useForm<CategoryInput>({
    defaultValues: {
      name: "",
      type: "ESSENTIAL",
      description: "",
      bgColor: "#F3E8FF",
      textColor: "#581C87",
      thumbnail: "",
    }
  });

  // Watch fields for the live preview bubble
  const watchedName = watch("name");
  const watchedBg = watch("bgColor");
  const watchedText = watch("textColor");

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
        setValue("thumbnail", data.url, { shouldValidate: true });
        setPreview(data.url);
        toast.success("Image uploaded!");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: CategoryInput) => {
    setIsSubmitting(true);
    try {
      const result = await upsertCategory(data);
      
      if (result.success) {
        toast.success("Category created successfully!");
        setOpen(false);
        reset();
        setPreview(null);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to create category");
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 shadow-sm">
          <Plus className="w-4 h-4" /> Add Category
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Category</DialogTitle>
          <DialogDescription>
            Create a new category. You can add sub-categories later by editing this category.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            {/* NAME */}
            <div className="space-y-2">
              <Label htmlFor="add-name" className="flex items-center gap-2">
                <Type className="w-4 h-4 text-muted-foreground" /> Name
              </Label>
              <Input 
                id="add-name" 
                {...register("name", { required: "Name is required" })} 
                placeholder="e.g. Skin Care" 
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            {/* TYPE */}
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

          {/* DESCRIPTION */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" /> Description
            </Label>
            <Textarea 
              {...register("description")} 
              placeholder="Brief description..." 
              className="resize-none"
              rows={3}
            />
          </div>

          {/* COLOR PICKERS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Background Color</Label>
              <div className="flex gap-2">
                <Input type="color" {...register("bgColor")} className="w-10 p-1 h-9 cursor-pointer" />
                <Input {...register("bgColor")} className="font-mono text-[10px] h-9" maxLength={7} />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Text Color</Label>
              <div className="flex gap-2">
                <Input type="color" {...register("textColor")} className="w-10 p-1 h-9 cursor-pointer" />
                <Input {...register("textColor")} className="font-mono text-[10px] h-9" maxLength={7} />
              </div>
            </div>
          </div>

          {/* THUMBNAIL UPLOAD AREA */}
          <div className="space-y-2">
            <Label>Icon / Thumbnail</Label>
            <div className="mt-2 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-4 bg-slate-50 transition hover:bg-slate-100 relative min-h-[120px]">
              {preview ? (
                <div className="relative w-24 h-24 group">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-md shadow-sm" />
                  <button 
                    type="button"
                    onClick={() => { setPreview(null); setValue("thumbnail", ""); }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center cursor-pointer w-full">
                  {uploading ? (
                    <Loader2 className="animate-spin text-primary w-8 h-8" />
                  ) : (
                    <UploadCloud className="w-8 h-8 text-slate-400" />
                  )}
                  <span className="text-xs text-slate-500 mt-2 font-medium">
                    {uploading ? "Uploading..." : "Click to upload icon"}
                  </span>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    disabled={uploading} 
                  />
                </label>
              )}
            </div>
            <input type="hidden" {...register("thumbnail")} />
          </div>

          {/* LIVE PREVIEW SECTION */}
          <div className="p-4 border rounded-xl flex flex-col items-center justify-center bg-slate-50/30">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 font-bold">UI Preview</p>
            <div 
              className="px-6 py-2 rounded-full font-bold shadow-sm transition-all duration-300"
              style={{ backgroundColor: watchedBg, color: watchedText }}
            >
              {watchedName || "Category Name"}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting || uploading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? "Saving..." : "Create Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}