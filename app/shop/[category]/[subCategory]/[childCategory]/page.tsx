import { getAllDescendantIds } from "@/lib/offers";
import { notFound } from "next/navigation";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import { prisma } from "@/lib/prisma";
import {
  findCategoryByRouteSegment,
  findSubCategoryByRouteSegment,
  findChildCategoryByRouteSegment,
} from "@/lib/shop-route-server";
import CategoryFilter from "@/components/CategoryFilter";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ category: string; subCategory: string; childCategory: string }>;
  searchParams: Promise<{ sub?: string }>;
}

export default async function ShopChildCategoryPage({ params, searchParams }: PageProps) {
  const { category: categorySlug, subCategory: subCategorySlug, childCategory: childCategorySlug } = await params;
  const { sub: activeGrandchildCategoryId } = await searchParams;
  const decodedCategorySlug = decodeURIComponent(categorySlug);
  const decodedSubCategorySlug = decodeURIComponent(subCategorySlug);
  const decodedChildCategorySlug = decodeURIComponent(childCategorySlug);

  // Find category
  const category = await findCategoryByRouteSegment(decodedCategorySlug);
  if (!category) return notFound();

  // Find parent subcategory (top-level under category)
  const parentSubCategory = await findSubCategoryByRouteSegment(category.id, decodedSubCategorySlug, null);
  if (!parentSubCategory) return notFound();

  // Find child subcategory (nested under parent)
  const childCategory = await findChildCategoryByRouteSegment(
    category.id,
    parentSubCategory.id,
    decodedChildCategorySlug
  );
  if (!childCategory) return notFound();

  // Get grandchild categories for filtering
  const grandchildCategories = await prisma.subCategory.findMany({
    where: {
      categoryId: category.id,
      parentId: childCategory.id,
    },
    include: {
      children: true,
    },
    orderBy: { order: "asc" },
  });

  // Get all descendant IDs (including self and all children)
  const childCategoryIds = await getAllDescendantIds(childCategory.id);
  const isValidGrandchildCategoryId = grandchildCategories.some((grandchild) => grandchild.id === activeGrandchildCategoryId);
  const selectedChildCategoryIds = isValidGrandchildCategoryId
    ? await getAllDescendantIds(activeGrandchildCategoryId!)
    : childCategoryIds;

  // Fetch all products in this child category tree
  const products = await prisma.product.findMany({
    where: {
      categoryId: category.id,
      subCategoryId: { in: selectedChildCategoryIds },
      deletedAt: null,
    },
    include: { 
      brand: true,
      subCategory: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Get all top-level subcategories for the sidebar
  const allSubCategories = await prisma.subCategory.findMany({
    where: {
      categoryId: category.id,
      parentId: null,
    },
    include: {
      children: {
        include: {
          children: true,
        },
      },
    },
    orderBy: { order: "asc" },
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="mb-10 space-y-4">
          <p className="text-sm text-slate-500">
            Shop / 
            <a href={`/shop/${encodeURIComponent(categorySlug)}`} className="hover:text-pink-600"> {category.name}</a> / 
            <a href={`/shop/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subCategorySlug)}`} className="hover:text-pink-600"> {parentSubCategory.name}</a> / 
            {childCategory.name}
          </p>
          <h1 className="text-4xl font-black text-slate-900">{childCategory.name}</h1>
          <p className="max-w-3xl text-base leading-7 text-slate-600">
            All {childCategory.name} products from {parentSubCategory.name} in {category.name}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filter */}
          {allSubCategories.length > 0 && (
            <div className="lg:col-span-1">
              <CategoryFilter
                categoryName={category.name}
                categorySlug={categorySlug}
                subCategories={allSubCategories}
                currentSubCategorySlug={subCategorySlug}
                currentSubCategoryId={parentSubCategory.id}
                currentChildCategorySlug={childCategorySlug}
                currentChildCategoryId={childCategory.id}
                level="childCategory"
              />
            </div>
          )}

          {/* Products Grid */}
          <div className={allSubCategories.length > 0 ? "lg:col-span-3" : "lg:col-span-4"}>
            {grandchildCategories.length > 0 && (
              <div className="mb-6">
                <CategoryFilter
                  categoryName={category.name}
                  categorySlug={categorySlug}
                  subCategories={grandchildCategories}
                  currentSubCategorySlug={subCategorySlug}
                  currentSubCategoryId={parentSubCategory.id}
                  currentChildCategorySlug={childCategorySlug}
                  currentChildCategoryId={isValidGrandchildCategoryId ? activeGrandchildCategoryId : undefined}
                  level="childCategory"
                  parentSlug={childCategorySlug}
                  parentName={childCategory.name}
                  queryParamMode
                />
              </div>
            )}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">{childCategory.name}</h2>
                  <p className="text-sm text-slate-500">All products in this nested subcategory</p>
                </div>
                <span className="text-sm text-slate-500">{products.length} items</span>
              </div>
              <ProductGrid products={products} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}