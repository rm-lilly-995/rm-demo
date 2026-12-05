import { getAllDescendantIds } from "@/lib/offers";
import { notFound } from "next/navigation";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import { prisma } from "@/lib/prisma";
import { findCategoryByRouteSegment, findSubCategoryByRouteSegment } from "@/lib/shop-route-server";
import CategoryFilter from "@/components/CategoryFilter";
import { CommonBreadcrumbs } from "@/components/common/Breadcrumbs";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ category: string; subCategory: string }>;
  searchParams: Promise<{ sub?: string }>;
}

export default async function ShopSubCategoryPage({ params, searchParams }: PageProps) {
  const { category: categorySlug, subCategory: subCategorySlug } = await params;
  const { sub: activeChildCategoryId } = await searchParams;
  const decodedCategorySlug = decodeURIComponent(categorySlug);
  const decodedSubCategorySlug = decodeURIComponent(subCategorySlug);

  // Find category
  const category = await findCategoryByRouteSegment(decodedCategorySlug);
  if (!category) return notFound();

  // Find subcategory (top-level under category, parentId = null)
  const subCategory = await findSubCategoryByRouteSegment(category.id, decodedSubCategorySlug, null);
  if (!subCategory) return notFound();

  // Get child categories for filtering
  const childCategories = await prisma.subCategory.findMany({
    where: {
      categoryId: category.id,
      parentId: subCategory.id,
    },
    include: {
      children: true,
    },
    orderBy: { order: "asc" },
  });

  // Get all descendant IDs (including self and all children)
  const subCategoryIds = await getAllDescendantIds(subCategory.id);

  const isValidChildCategoryId = childCategories.some((child) => child.id === activeChildCategoryId);
  const selectedSubCategoryIds = isValidChildCategoryId
    ? await getAllDescendantIds(activeChildCategoryId!)
    : subCategoryIds;

  // Fetch all products in this subcategory tree, optionally narrowing to a single child category tree
  const products = await prisma.product.findMany({
    where: {
      categoryId: category.id,
      subCategoryId: { in: selectedSubCategoryIds },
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

  const breadcrumbSteps = [
    { label: category.name, href: `/shop/${encodeURIComponent(categorySlug)}` },
    { label: subCategory.name, active: true },
  ];

  return (
    <div className="min-h-screen bg-white">
      <CommonBreadcrumbs steps={breadcrumbSteps} />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-4">
          {/* Sidebar Filter */}
          {/* {allSubCategories.length > 0 && (
            <div className="lg:col-span-1">
              <CategoryFilter
                categoryName={category.name}
                categorySlug={categorySlug}
                subCategories={allSubCategories}
                currentSubCategorySlug={subCategorySlug}
                currentSubCategoryId={subCategory.id}
                level="subCategory"
              />
            </div>
          )} */}

          {/* Products Grid */}
          <div className={allSubCategories.length > 0 ? "lg:col-span-3" : "lg:col-span-4"}>
            {childCategories.length > 0 && (
              <div className="mb-6">
                <CategoryFilter
                  categoryName={category.name}
                  categorySlug={categorySlug}
                  subCategories={childCategories}
                  currentSubCategorySlug={subCategorySlug}
                  currentSubCategoryId={subCategory.id}
                  currentChildCategoryId={isValidChildCategoryId ? activeChildCategoryId : undefined}
                  level="subCategory"
                  parentSlug={subCategorySlug}
                  parentName={subCategory.name}
                  queryParamMode
                />
              </div>
              
            )}

            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">{subCategory.name}</h2>
                  <p className="text-sm text-slate-500">All products in this subcategory</p>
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