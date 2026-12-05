// app/admin/promotions/promotion-table.tsx
"use client";

import { Promotion } from "@prisma/client";
import { MoreHorizontal, Trash2, ExternalLink } from "lucide-react";
import { PromotionFormModal } from "./promotion-form-modal";
import { deletePromotion } from "@/lib/actions/admin/promotions/promotion-actions";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PromotionTableProps {
  data: Promotion[];
  availableCategories: { id: string; name: string }[];
  availableBrands: { id: string; name: string }[];
}

export function PromotionTable({ data, availableCategories, availableBrands }: PromotionTableProps) {
  const onDelete = async (id: string) => {
    if (!confirm("Delete this promotion? Redirects will stop working.")) return;
    const res = await deletePromotion(id);
    if (res.success) toast.success("Promotion removed");
  };

  return (
    <div className="rounded-md border">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b">
          <tr>
            <th className="px-6 py-4 text-left font-bold">Banner</th>
            <th className="px-6 py-4 text-left font-bold">Slug & Target</th>
            <th className="px-6 py-4 text-left font-bold">Min Disc.</th>
            <th className="px-6 py-4 text-right font-bold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-10 rounded border overflow-hidden bg-zinc-100">
                    <img src={item.bannerImage} className="w-full h-full object-cover" alt="" />
                  </div>
                  <span className="font-medium">{item.title}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-col gap-1">
                  <code className="text-[10px] text-pink-600 bg-pink-50 px-2 py-0.5 rounded w-fit">/offers/{item.slug}</code>
                  <div className="flex gap-1">
                     <Badge variant="outline" className="text-[9px]">{item.categoryIds.length} Categories</Badge>
                     <Badge variant="outline" className="text-[9px]">{item.brandIds.length} Brands</Badge>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 font-bold text-emerald-600">
                {item.minDiscount || 0}% +
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                  <PromotionFormModal 
                    initialData={item} 
                    availableCategories={availableCategories} 
                    availableBrands={availableBrands} 
                  />
                  <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}