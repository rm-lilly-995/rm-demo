"use client";

import { Brand } from "@prisma/client";
import { MoreHorizontal, Trash2, Layers } from "lucide-react";
import { BrandFormModal } from "./brand-form-modal";
import { deleteBrand } from "@/lib/actions/admin/brands/brand-actions";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Updated Interface to include categories and product counts
interface BrandWithRelations extends Brand {
  categories: { id: string; name: string }[];
  _count?: { products: number };
}

interface BrandTableProps {
  data: BrandWithRelations[];
  availableCategories: { id: string; name: string }[];
  availableSubCategories?: { id: string; name: string; categoryId: string }[];
}

export function BrandTable({ data = [], availableCategories = [], availableSubCategories = [] }: BrandTableProps) {
  const onDelete = async (id: string) => {
    if (!confirm("Are you sure? This may affect linked products.")) return;
    
    const res = await deleteBrand(id);
    if (res.success) {
      toast.success("Brand deleted successfully");
    } else {
      toast.error(res.error);
    }
  };

  // 1. Safety Check: If data is empty, show an empty state instead of crashing
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg bg-slate-50">
        <Layers className="w-10 h-10 text-slate-300 mb-2" />
        <p className="text-slate-500 font-medium">No brands found</p>
        <p className="text-slate-400 text-xs mt-1">Add a new brand to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-slate-200">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-slate-50 border-b text-slate-600">
          <tr>
            <th className="px-6 py-4">Brand</th>
            <th className="px-6 py-4">Categories</th>
            <th className="px-6 py-4">Offer Details</th>
            <th className="px-6 py-4">Products</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((brand) => (
            <tr key={brand.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border bg-white overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <img 
                      src={brand.logo || "/placeholder-logo.png"} 
                      alt={brand.name} 
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <span className="font-semibold text-slate-700">{brand.name}</span>
                </div>
              </td>
              
              <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1">
                  {brand.categories?.length > 0 ? (
                    brand.categories.map((cat) => (
                      <Badge key={cat.id} variant="secondary" className="text-[10px] px-2 py-0">
                        {cat.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-slate-400 text-[10px]">Uncategorized</span>
                  )}
                </div>
              </td>

              <td className="px-6 py-4">
                {brand.offerText ? (
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2 h-2 rounded-full shadow-sm" 
                      style={{ backgroundColor: brand.offerColor || "#000" }} 
                    />
                    <span className="text-xs font-medium text-slate-600">{brand.offerText}</span>
                  </div>
                ) : (
                  <span className="text-slate-400 text-xs italic">No promo</span>
                )}
                <div className="mt-2 flex flex-wrap gap-1">
                  {false && <Badge className="bg-amber-500/10 text-amber-700">Featured</Badge>}
                  {false && <Badge className="bg-rose-500/10 text-rose-700">Promoted</Badge>}
                </div>
              </td>
              
              <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                {brand._count?.products || 0} items
              </td>

              <td className="px-6 py-4 text-right">
                <div className="flex justify-end items-center gap-2">
                  {/* We pass both brand data AND global categories to the modal */}
                  <BrandFormModal 
                    initialData={brand} 
                    availableCategories={availableCategories} 
                    availableSubCategories={availableSubCategories} 
                  />
                  <Trash2 onClick={() => onDelete(brand.id)}
                        className="text-red-600 focus:text-red-600 cursor-pointer mr-2 h-4 w-4" /> Delete
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}