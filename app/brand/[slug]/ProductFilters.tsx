"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Tag } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategoryProp {
  id: string;
  name: string;
  slug?: string | null;
}

interface SubCategoryProp {
  id: string;
  name: string;
  slug?: string | null;
  categoryId: string;
}

interface BrandHeaderProps {
  brandName?: string;
  logoUrl?: string;
  offerImage?: string;
  offerText?: string;
  offerColor?: string;
}

interface ProductFiltersProps extends BrandHeaderProps {
  categories: CategoryProp[];
  subCategories?: SubCategoryProp[];
}

export default function ProductFilters({
  categories,
  subCategories = [],
  brandName = "Collections",
  logoUrl,
  offerImage,
  offerText,
  offerColor = "#db2777",
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subcategory") || "";
  const currentSort = searchParams.get("sort") || "newest";

  const updateQuery = (key: string, value: string): void => {
    const params = new URLSearchParams(searchParams.toString());

    if (key === "category") {
      if (value === "" || value === "all") {
        params.delete("category");
        params.delete("subcategory");
      } else if (currentCategory === value) {
        params.delete("category");
        params.delete("subcategory");
      } else {
        params.set("category", value);
        params.delete("subcategory");
      }
    } else if (key === "subcategory") {
      if (value === "" || value === "all") {
        params.delete("subcategory");
      } else if (currentSubCategory === value) {
        params.delete("subcategory");
      } else {
        params.set("subcategory", value);
      }
    } else if (key === "sort") {
      if (value === "" || value === "newest") {
        params.delete("sort");
      } else {
        params.set("sort", value);
      }
    }

    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : "", { scroll: false });
  };

  return (
    <div className="w-full bg-background">
      {offerImage && (
        <div className="relative mb-8 w-full overflow-hidden">
          <div className="aspect-[21/9] w-full overflow-hidden rounded-2xl bg-zinc-100">
            <img
              src={offerImage}
              alt={brandName}
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          <div className="absolute -bottom-6 left-6 flex items-end gap-4">
            {logoUrl && (
              <div className="h-20 w-20 rounded-2xl border border-white/20 bg-white p-2 shadow-2xl shadow-black/10 backdrop-blur-md">
                <img src={logoUrl} alt={brandName} className="h-full w-full object-contain" />
              </div>
            )}

            {offerText && (
              <div
                className="mb-8 flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg"
                style={{ backgroundColor: offerColor }}
              >
                <Tag className="h-3 w-3" />
                {offerText}
              </div>
            )}
          </div>
        </div>
      )}

      <div className={cn("px-1 space-y-8", offerImage ? "mt-12" : "py-6")}>
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl font-black uppercase tracking-tighter text-foreground italic">
              {brandName}
            </h1>
            <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {categories?.length || 0} Categories available
            </p>
          </div>

          {(currentCategory || currentSubCategory) && (
            <button
              onClick={() => updateQuery("category", "")}
              className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-red-500"
            >
              Reset <X className="h-3 w-3 transition-transform group-hover:rotate-90" />
            </button>
          )}
        </div>

        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-3">
            {categories?.map((cat) => {
              const categoryValue = cat.slug ?? cat.name;
              const isActive = currentCategory === categoryValue || currentCategory === cat.name;
              return (
                <button key={cat.id} onClick={() => updateQuery("category", categoryValue)} className="outline-none">
                  <Badge
                    variant={isActive ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer rounded-full px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95",
                      isActive
                        ? "border-(--gv-lacquer) bg-(--gv-lacquer) text-(--gv-vellum) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
                        : "border-(--gv-charcoal) bg-white text-(--gv-ink) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
                    )}
                  >
                    {cat.name}
                  </Badge>
                </button>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>

        {currentCategory && subCategories.length > 0 && (
          <div className="space-y-3">
            <div className="px-1 text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
              Sub-categories
            </div>
            <div className="flex flex-wrap gap-2">
              {subCategories.map((subCategory) => {
                const subCategoryValue = subCategory.slug ?? subCategory.name;
                const isActive = currentSubCategory === subCategoryValue || currentSubCategory === subCategory.name || currentSubCategory === subCategory.id;
                return (
                  <button
                    key={subCategory.id}
                    onClick={() => updateQuery("subcategory", subCategoryValue)}
                    className="outline-none"
                  >
                    <Badge
                      variant={isActive ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer rounded-full border-zinc-200 bg-zinc-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600 transition-all active:scale-95",
                        isActive && "border-pink-600 bg-pink-600 text-white"
                      )}
                    >
                      {subCategory.name}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-zinc-100 pb-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <SlidersHorizontal className="h-3 w-3" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Filter By</span>
          </div>

          <Select value={currentSort} onValueChange={(value: string) => updateQuery("sort", value)}>
            <SelectTrigger className="h-auto w-fit border-none bg-transparent p-0 text-[10px] font-black uppercase tracking-[0.15em] focus:ring-0">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent align="end" className="rounded-xl border-zinc-100 shadow-2xl">
              <SelectItem value="newest" className="text-[10px] uppercase">New Arrivals</SelectItem>
              <SelectItem value="price_asc" className="text-[10px] uppercase">Price: Low to High</SelectItem>
              <SelectItem value="price_desc" className="text-[10px] uppercase">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}