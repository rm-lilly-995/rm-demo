"use client";

import Link from "next/link";
import { normalizeRouteSegment } from "@/lib/shop-route-normalize";
import { cn } from "@/lib/utils";

interface CategoryItem {
  id: string;
  name: string;
  slug?: string | null;
}

interface OfferBrandCategoryBarsProps {
  brandSlug: string;
  categories: CategoryItem[];
  activeCategorySlug?: string | null;
  activeSubCategorySlug?: string | null;
  categorySubCategories?: CategoryItem[];
  childSubCategories?: CategoryItem[];
}

function buildHref(
  brandSlug: string,
  categorySlug?: string | null,
  subCategorySlug?: string | null,
  childSlug?: string | null,
) {
  let href = `/offer/brand/${encodeURIComponent(brandSlug)}`;
  if (categorySlug) href += `/${encodeURIComponent(categorySlug)}`;
  if (subCategorySlug) href += `/${encodeURIComponent(subCategorySlug)}`;
  if (childSlug) href += `/${encodeURIComponent(childSlug)}`;
  return href;
}

export default function OfferBrandCategoryBars({
  brandSlug,
  categories,
  activeCategorySlug,
  activeSubCategorySlug,
  categorySubCategories = [],
  childSubCategories = [],
}: OfferBrandCategoryBarsProps) {
  const getRouteSlug = (value?: string | null, fallback?: string | null) =>
    normalizeRouteSegment(value ?? fallback ?? "");

  const categoryPillClass = (isActive: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200",
      isActive
        ? "border-(--gv-lacquer) bg-(--gv-lacquer) text-(--gv-vellum) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
        : "border-zinc-200 bg-white text-zinc-700 hover:border-(--gv-lacquer) hover:text-(--gv-lacquer)"
    );

  return (
    <div className="mb-8 space-y-4 rounded-[28px] border border-zinc-200 bg-gradient-to-br from-white via-zinc-50/80 to-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2">
        <div className="rounded-full bg-pink-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.3em] text-pink-600">
          Browse by category
        </div>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto px-1 py-1 no-scrollbar">
        <Link href={buildHref(brandSlug)} className={categoryPillClass(!activeCategorySlug)}>
          All Categories
        </Link>

        {categories.map((category) => {
          const slug = getRouteSlug(category.slug, category.name);
          const isActive = slug === activeCategorySlug;
          return (
            <Link key={category.id} href={buildHref(brandSlug, slug)} className={categoryPillClass(isActive)}>
              {category.name}
            </Link>
          );
        })}
      </div>

      {activeCategorySlug && categorySubCategories.length > 0 && (
        <div className="space-y-2">
          <div className="px-1 text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
            Sub-categories
          </div>
          <div className="flex items-center gap-3 overflow-x-auto px-1 py-1 no-scrollbar">
            {categorySubCategories.map((sub) => {
              const slug = getRouteSlug(sub.slug, sub.name);
              const isActive = slug === activeSubCategorySlug;
              return (
                <Link key={sub.id} href={buildHref(brandSlug, activeCategorySlug, slug)} className={categoryPillClass(isActive)}>
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {activeCategorySlug && activeSubCategorySlug && childSubCategories.length > 0 && (
        <div className="space-y-2">
          <div className="px-1 text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
            More options
          </div>
          <div className="flex items-center gap-3 overflow-x-auto px-1 py-1 no-scrollbar">
            {childSubCategories.map((sub) => {
              const slug = getRouteSlug(sub.slug, sub.name);
              const isActive = slug === activeSubCategorySlug;
              return (
                <Link key={sub.id} href={buildHref(brandSlug, activeCategorySlug, activeSubCategorySlug, slug)} className={categoryPillClass(isActive)}>
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
