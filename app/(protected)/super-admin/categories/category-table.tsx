"use client";

import { useTransition } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { 
  softDeleteCategory, 
  toggleCategoryStatus 
} from "@/lib/actions/admin/categories/category-actions";
import { CategoryWithRelations } from "./types"; 
import { CategoryFormModal } from "./edit-category-form-modal";

interface CategoryTableProps {
  // Use the extended type to allow sub-categories to flow through to the modal
  categories: CategoryWithRelations[];
}

export default function CategoryTable({ categories }: CategoryTableProps) {
  const [isPending, startTransition] = useTransition();

  const onToggleStatus = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      try {
        const result = await toggleCategoryStatus(id, currentStatus);
        if (result.success) {
          toast.success("Status updated");
        } else {
          toast.error(result.error || "Failed to update status");
        }
      } catch {
        toast.error("Failed to update status");
      }
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Sub-categories will also be affected.")) return;

    startTransition(async () => {
      try {
        const result = await softDeleteCategory(id);
        if (result.success) {
          toast.success("Category moved to trash");
        } else {
          toast.error(result.error || "Could not delete");
        }
      } catch {
        toast.error("Could not delete category");
      }
    });
  };

  return (
    <div className="rounded-md border bg-white shadow-sm relative">
      {/* Visual loading overlay for background transitions */}
      {isPending && (
        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/50">
            <TableHead className="w-[150px]">Status</TableHead>
            <TableHead>Category Name</TableHead>
            <TableHead>Sub-Categories</TableHead>
            <TableHead>Branding Preview</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                No categories found.
              </TableCell>
            </TableRow>
          ) : (
            categories.map((cat) => (
              <TableRow 
                key={cat.id} 
                className={`transition-opacity ${!cat.isActive ? "opacity-60 bg-slate-50/30" : ""}`}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Switch 
                      disabled={isPending}
                      checked={cat.isActive} 
                      onCheckedChange={() => onToggleStatus(cat.id, cat.isActive)}
                    />
                    <Badge variant={cat.isActive ? "default" : "secondary"} className="font-medium">
                      {cat.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="font-semibold text-slate-700">
                  {cat.name}
                  <p className="text-[10px] text-muted-foreground font-normal lowercase">
                    {cat.type}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {cat.subCategories?.length > 0 ? (
                      cat.subCategories.slice(0, 3).map((sub) => (
                        <Badge key={sub.id} variant="outline" className="text-[9px] px-1 py-0 h-4">
                          {sub.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[10px] text-muted-foreground italic">None</span>
                    )}
                    {cat.subCategories?.length > 3 && (
                      <span className="text-[9px] text-muted-foreground">+{cat.subCategories.length - 3} more</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                   <span 
                     className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm"
                     style={{ backgroundColor: cat.bgColor, color: cat.textColor }}
                   >
                     {cat.name}
                   </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {/* initialData now includes subCategories thanks to our type */}
                    <CategoryFormModal initialData={cat} />
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      disabled={isPending}
                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => onDelete(cat.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}