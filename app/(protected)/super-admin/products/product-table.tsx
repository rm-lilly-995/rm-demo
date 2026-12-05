"use client";

import { useState } from "react";
import Image from "next/image";
import { Product, Category, Brand, SubCategory, ProductVariant } from "@prisma/client";
import { MoreHorizontal, Trash2, Package, ChevronRight } from "lucide-react";
import { ProductFormModal } from "./product-form-modal";
import { ProductVariantManager } from "./ProductVariantManager";
import { deleteProduct } from "@/lib/actions/admin/products/product-actions";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CategoryWithRelations } from "../categories/types";

// Explicitly define the relation structure to avoid TS 'any' errors
interface ProductWithRelations extends Omit<Product, 'images'> {
  images: string[];
  category: Category;
  subCategory: SubCategory | null;
  brand: Brand;
  variants: ProductVariant[];
}

interface ProductTableProps {
  data: ProductWithRelations[];
  categories: CategoryWithRelations[];
  brands: Brand[];
}

export function ProductTable({ data, categories, brands }: ProductTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleExpand = (productId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedRows(newExpanded);
  };

  const onDelete = async (id: string) => {
    if (!confirm("Are you sure? This will permanently delete the product.")) return;
    
    try {
      const res = await deleteProduct(id);
      if (res.success) {
        toast.success("Product deleted");
      } else {
        toast.error(res.error || "Failed to delete");
      }
    } catch {
      toast.error("An unexpected error occurred");
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <thead className="text-xs uppercase bg-slate-50 border-b text-slate-500 font-bold">
          <tr>
            <th className="px-6 py-4">Product</th>
            <th className="px-6 py-4">Hierarchy</th>
            <th className="px-6 py-4">Brand</th>
            <th className="px-6 py-4">Price</th>
            <th className="px-6 py-4">Variants</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>No products found in your inventory.</p>
              </td>
            </tr>
          ) : (
            data.map((product) => (
              <>
                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                {/* 1. PRODUCT INFO & IMAGE */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-md border bg-slate-100 overflow-hidden shrink-0 relative">
                      <Image 
                        src={product.images?.[0] || "/placeholder-product.png"} 
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex flex-col max-w-50">
                      <span className="font-bold text-slate-900 truncate">{product.name}</span>
                      <div className="flex gap-1 mt-1.5">
                        {product.isNew && <Badge className="text-[8px] h-3.5 px-1 bg-emerald-50 text-emerald-600 border-emerald-100 uppercase font-black">New</Badge>}
                        {product.isDealOfTheDay && <Badge className="text-[8px] h-3.5 px-1 bg-amber-50 text-amber-600 border-amber-100 uppercase font-black">Deal</Badge>}
                      </div>
                    </div>
                  </div>
                </td>
                
                {/* 2. CATEGORY BREADCRUMBS */}
                <td className="px-6 py-4">
                  <div className="flex items-center text-[11px] whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                      {product.category.name}
                    </span>
                    {product.subCategory && (
                      <>
                        <ChevronRight className="w-3 h-3 mx-1 text-slate-300" />
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium border border-slate-200">
                          {product.subCategory.name}
                        </span>
                      </>
                    )}
                  </div>
                </td>

                {/* 3. BRAND */}
                <td className="px-6 py-4">
                  <span className="text-slate-600 font-medium">{product.brand.name}</span>
                </td>

                {/* 4. PRICING */}
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 text-base">${product.price.toFixed(2)}</span>
                    {product.originalPrice > product.price && (
                      <span className="text-[10px] text-slate-400 line-through decoration-slate-300">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </td>

                {/* 5. VARIANTS WITH STOCK INDICATORS */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <ProductVariantManager 
                      variants={product.variants || []} 
                      isCompact={true}
                    />
                    {product.variants && product.variants.length > 0 && (
                      <button
                        onClick={() => toggleExpand(product.id)}
                        className="ml-2 inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                      >
                        {expandedRows.has(product.id) ? "Hide" : "Details"}
                      </button>
                    )}
                  </div>
                </td>

                {/* 6. ACTIONS MENU */}
                <td className="px-6 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0 border transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-50 shadow-xl">
                      <DropdownMenuLabel className="text-xs text-slate-400 uppercase">Manage Product</DropdownMenuLabel>
                      <div className="p-1">
                        <ProductFormModal 
                          initialData={product} 
                          categories={categories} 
                          brands={brands} 
                        />Edit
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => onDelete(product.id)}
                        className="text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer font-medium"
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>

              {/* EXPANDABLE DETAIL ROW - Full Variant Information */}
              {expandedRows.has(product.id) && (
                <tr className="bg-slate-50 border-t-2 border-slate-200">
                  <td colSpan={6} className="px-6 py-6">
                    <ProductVariantManager 
                      variants={product.variants || []} 
                      isCompact={false}
                    />
                  </td>
                </tr>
              )}
              </>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}