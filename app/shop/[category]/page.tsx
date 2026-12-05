import { notFound } from "next/navigation";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import { prisma } from "@/lib/prisma";
import { findCategoryByRouteSegment } from "@/lib/shop-route-server";
import CategoryExplorer from "@/components/CategoryExplorer";
import { CommonBreadcrumbs } from "@/components/common/Breadcrumbs";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function ShopCategoryPage({ params }: PageProps) {
  const { category: categorySlug } = await params;
  const decodedSlug = decodeURIComponent(categorySlug);

  // Find the category by slug or name
  const category = await findCategoryByRouteSegment(decodedSlug);
  if (!category) return notFound();

  // Get all subcategories for this category
  const subCategories = await prisma.subCategory.findMany({
    where: {
      categoryId: category.id,
      parentId: null, // Top-level only
    },
    include: {
      children: {
        include: {
          children: true, // 2 levels deep for filter
        },
      },
    },
    orderBy: { order: "asc" },
  });

  // Get all products in this category
  const products = await prisma.product.findMany({
    where: { 
      categoryId: category.id,
      deletedAt: null,
    },
    include: { 
      brand: true,
      subCategory: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const breadcrumbSteps = [
    { label: category.name, active: true },
  ];

  return (
    <div className="min-h-screen bg-white">
      <CommonBreadcrumbs steps={breadcrumbSteps} />
      <div className="max-w-7xl mx-auto px-4">
        <div className="space-y-8">
          {subCategories.length > 0 && (
            <CategoryExplorer
              categoryName={category.name}
              categorySlug={categorySlug}
              subCategories={subCategories}
            />
          )}

          <section>
            <ProductGrid products={products} />
          </section>
        </div>
      </div>
    </div>
  );
}
