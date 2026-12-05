"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { slugify } from "@/types/offers";

interface SubCategory {
  id: string;
  name: string;
  slug?: string | null;
  children?: SubCategory[];
}

interface CategoryFilterProps {
  categoryName: string;
  categorySlug: string;
  subCategories: SubCategory[];
  currentSubCategorySlug?: string;
  currentSubCategoryId?: string;
  currentChildCategorySlug?: string;
  currentChildCategoryId?: string;
  level: "category" | "subCategory" | "childCategory";
  parentSlug?: string;
  parentName?: string;
  queryParamMode?: boolean;
}

const buildFilterPath = (chain: string[]) => {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))
    .join("/");
  return `/shop/${segmentPath}`;
};

const buildQueryHref = (path: string, subId?: string) => {
  if (!subId) return path;
  return `${path}?sub=${encodeURIComponent(subId)}`;
};

const isMatchingCategory = (
  item: SubCategory,
  slug?: string,
  id?: string
) => {
  if (id) return item.id === id;
  if (slug) return slugify(slug) === slugify(item.slug ?? item.name);
  return false;
};

export default function CategoryFilter({
  categoryName,
  categorySlug,
  subCategories,
  currentSubCategorySlug,
  currentSubCategoryId,
  currentChildCategorySlug,
  currentChildCategoryId,
  level,
  parentSlug,
  parentName,
  queryParamMode = false,
}: CategoryFilterProps) {
  if (subCategories.length === 0) return null;

  const selectedSubCategory = {
    slug: currentSubCategorySlug,
    id: currentSubCategoryId,
  };

  const selectedChildCategory = {
    slug: currentChildCategorySlug,
    id: currentChildCategoryId,
  };

  const renderCategoryItem = (item: SubCategory, parentChain: string[]) => {
    const currentChain = [...parentChain, slugify(item.slug ?? item.name ?? item.id)];
    const children = item.children ?? [];
    const isCurrentSub = isMatchingCategory(item, selectedSubCategory.slug, selectedSubCategory.id);
    const isCurrentChild = isMatchingCategory(item, selectedChildCategory.slug, selectedChildCategory.id);
    const isActive = isCurrentSub || isCurrentChild;

    return (
      <div key={item.id} className="mb-2">
        <Link
          href={buildFilterPath(currentChain)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
            isActive
              ? "bg-(--gv-lacquer) text-(--gv-vellum) font-semibold border border-(--gv-lacquer)"
              : "bg-white text-(--gv-ink) border border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
          }`}
        >
          <span className="flex-1">{item.name}</span>
          {children.length > 0 && (
            <ChevronRight className={`h-4 w-4 transition-transform ${isActive ? "text-(--gv-vellum)" : "text-(--gv-charcoal)"}`} />
          )}
        </Link>

        {/* Show nested children if parent is active */}
        {isCurrentSub && children.length > 0 && (
          <div className="ml-3 mt-2 border-l-2 border-(--gv-lacquer)/20 pl-2 space-y-1">
            {children.map((child) => {
              const childChain = [...currentChain, slugify(child.slug ?? child.name ?? child.id)];
              const isChildActive = isCurrentChild && isMatchingCategory(child, currentChildCategorySlug, currentChildCategoryId);

              return (
                <Link
                  key={child.id}
                  href={buildFilterPath(childChain)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${
                    isChildActive
                      ? "bg-(--gv-lacquer-hover)/20 text-(--gv-lacquer) font-semibold border border-(--gv-lacquer)"
                      : "bg-white text-(--gv-ink) border border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
                  }`}
                >
                  {child.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  if (level === "category") {
    const allActive = !selectedSubCategory.slug && !selectedSubCategory.id;
    const chipClass = (isActive: boolean) =>
      `px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition ${
        isActive
          ? "bg-(--gv-lacquer) text-(--gv-vellum) border border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
          : "bg-white text-(--gv-ink) border border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
      }`;

    const categoryBasePath = buildFilterPath([categorySlug]);

    return (
      <div className="bg-white  overflow-hidden">
        <div className="flex min-w-max items-center gap-2 px-3 py-3 overflow-x-auto no-scrollbar scroll-smooth">
          <Link href={buildQueryHref(categoryBasePath)} className={chipClass(allActive)}>
            All {categoryName}
          </Link>

          {subCategories.map((subCat) => {
            const isActive = isMatchingCategory(subCat, selectedSubCategory.slug, selectedSubCategory.id);
            const href = queryParamMode
              ? buildQueryHref(categoryBasePath, subCat.id)
              : buildFilterPath([categorySlug, slugify(subCat.slug ?? subCat.name)]);

            return (
              <Link
                key={subCat.id}
                href={href}
                className={chipClass(!!isActive)}
              >
                {subCat.name}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  if (parentSlug) {
    const activeChild = selectedChildCategory;
    const isAllActive = !activeChild.slug && !activeChild.id;
    const parentChain =
      level === "childCategory" && currentSubCategorySlug
        ? [categorySlug, slugify(currentSubCategorySlug), slugify(parentSlug)]
        : [categorySlug, slugify(parentSlug)];
    const parentLabel = parentName ? `All ${parentName}` : "All";
    const chipClass = (isActive: boolean) =>
      `px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition ${
        isActive
          ? "bg-(--gv-lacquer) text-(--gv-vellum) border border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
          : "bg-white text-(--gv-ink) border border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
      }`;

    const basePath = buildFilterPath(parentChain);

    return (
      <div className="bg-white  overflow-x-auto no-scrollbar scroll-smooth">
        <div className="flex min-w-max items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          <Link href={buildQueryHref(basePath)} className={chipClass(isAllActive)}>
            {parentLabel}
          </Link>

          {subCategories.map((subCat) => {
            const isActive = isMatchingCategory(subCat, activeChild.slug, activeChild.id);
            const href = queryParamMode
              ? buildQueryHref(basePath, subCat.id)
              : buildFilterPath([...parentChain, slugify(subCat.slug ?? subCat.name)]);

            return (
              <Link
                key={subCat.id}
                href={href}
                className={chipClass(!!isActive)}
              >
                {subCat.name}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-(--gv-charcoal)/15 p-5 h-fit scrollbar-thin scrollbar-thumb-(--gv-charcoal)/30 scrollbar-track-(--gv-charcoal)/10 overflow-y-auto max-h-[calc(100vh-200px)]">
      <div className="mb-5 pb-4 border-b border-(--gv-charcoal)/10">
        <Link
          href={buildFilterPath([categorySlug])}
          className="flex items-center gap-2 text-sm font-bold transition-all px-3 py-2 rounded-lg text-(--gv-ink) border border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
        >
          <span>View All {categoryName}</span>
        </Link>
      </div>

      <div className="space-y-1">
        {subCategories.map((subCat) => renderCategoryItem(subCat, [categorySlug]))}
      </div>
    </div>
  );
}
