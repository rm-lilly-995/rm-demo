import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import SubCategoryBar from "./SubCategoryBar";
import ProductGrid from "./ProductGrid";
import BrandOfferSection from "./BrandOfferSection";
import { CommonBreadcrumbs } from "@/components/common/Breadcrumbs";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sub?: string }>;
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { id: categoryId } = await params;
  const { sub: activeSubId } = await searchParams;
  const isValidSub = activeSubId && activeSubId !== "" && activeSubId !== "undefined";

  // Fetch all required data chunks in parallel
  const [categoryData, brandsWithOffers, bestSellers] = await Promise.all([
    prisma.category.findUnique({
      where: { id: categoryId },
      include: { subCategories: true }
    }),
    prisma.brand.findMany({
      where: {
        categories: { some: { id: categoryId } },
        NOT: { offerText: null },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        offerImage: true,
        offerText: true,
        offerColor: true,
        promotionCategoryIds: true,
        promotionSubCategoryIds: true,
      },
      take: 5,
    }),
    prisma.product.findMany({
      where: { categoryId, salesCount: { gt: 0 } },
      orderBy: { salesCount: 'desc' },
      take: 10,
      include: { brand: true }
    })
  ]);

  if (!categoryData) return notFound();

  const linkedCategoryIds = [...new Set(brandsWithOffers.flatMap((brand) => brand.promotionCategoryIds ?? []))];
  const linkedSubCategoryIds = [...new Set(brandsWithOffers.flatMap((brand) => brand.promotionSubCategoryIds ?? []))];

  const [linkedCategories, linkedSubCategories] = await Promise.all([
    prisma.category.findMany({
      where: { id: { in: linkedCategoryIds } },
      select: { id: true, name: true },
    }),
    prisma.subCategory.findMany({
      where: { id: { in: linkedSubCategoryIds } },
      select: { id: true, name: true, categoryId: true },
    }),
  ]);

  const categoryMap = new Map(linkedCategories.map((category) => [category.id, category]));
  const subCategoryMap = new Map(linkedSubCategories.map((subCategory) => [subCategory.id, subCategory]));

  const brandOfferCards = brandsWithOffers.map((brand) => {
    const primaryCategoryId = brand.promotionCategoryIds?.[0];
    const primarySubCategoryId = brand.promotionSubCategoryIds?.[0];
    const targetCategory = primaryCategoryId ? categoryMap.get(primaryCategoryId) : undefined;
    const targetSubCategory = primarySubCategoryId ? subCategoryMap.get(primarySubCategoryId) : undefined;

    const params = new URLSearchParams();
    if (targetCategory) {
      params.set("categoryId", targetCategory.id);
    }
    if (targetSubCategory) {
      params.set("subcategoryId", targetSubCategory.id);
    }

    const href = `/brands/${brand.slug}${params.toString() ? `?${params.toString()}` : ""}`;
    const targetLabel = targetCategory
      ? targetSubCategory
        ? `${targetCategory.name} • ${targetSubCategory.name}`
        : targetCategory.name
      : null;

    return {
      id: brand.id,
      name: brand.name,
      slug: brand.slug ?? brand.id,
      offerImage: brand.offerImage,
      offerText: brand.offerText,
      offerColor: brand.offerColor,
      href,
      targetLabel,
    };
  });

  // Fetch the main products (filtered by sub-category if active)
  const products = await prisma.product.findMany({
    where: {
      categoryId,
      ...(isValidSub ? { subCategoryId: activeSubId } : {})
    },
    include: { brand: true },
    orderBy: { createdAt: 'desc' }
  });

  // Find the active sub-category object for breadcrumbs and title
  const activeSub = categoryData.subCategories.find(s => s.id === activeSubId);

  // --- BREADCRUMB LOGIC ---
  const breadcrumbSteps = [
    { 
      label: categoryData.name, 
      href: isValidSub ? `/category/${categoryData.id}` : undefined 
    },
    ...(isValidSub && activeSub ? [{ label: activeSub.name }] : []),
  ];
  
  return (
    <div className="min-h-screen bg-white">
      {/* 1. Header Section */}
      {/* <header className="py-12 px-6" style={{ backgroundColor: categoryData.bgColor || '#f3f4f6' }}>
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-black mb-4" style={{ color: categoryData.textColor }}>
            {categoryData.name}
          </h1>
          <p className="max-w-xl text-lg opacity-90" style={{ color: categoryData.textColor }}>
            {categoryData.description || `Discover the best in ${categoryData.name}`}
          </p>
        </div>
      </header> */}
      <CommonBreadcrumbs steps={breadcrumbSteps} />

      {/* 2. Sub-Category Sticky Bar */}
      <SubCategoryBar 
        subCategories={categoryData.subCategories} 
        activeSubId={activeSubId} 
      />

      <main className="max-w-7xl mx-auto px-4 py-5 space-y-8">
        
        {/* 3. Brand Offers Section (Horizontal Scroll) */}
        {brandsWithOffers.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Exclusive Brand Deals</h2>
            <BrandOfferSection brands={brandOfferCards} />
          </section>
        )}

        {/* 4. Main Product Grid */}
        <section>
          <div className="flex justify-between items-end mb-8 border-b pb-4">
            <h2 className="text-2xl font-bold">
              {isValidSub 
                ? categoryData.subCategories.find(s => s.id === activeSubId)?.name 
                : "All Products"}
            </h2>
            <span className="text-gray-500 font-medium">{products.length} Items found</span>
          </div>
          <ProductGrid products={products} />
        </section>

        {/* 5. Top 10 Best Sellers Mix */}
        {bestSellers.length > 0 && (
          <section className="bg-gray-50 -mx-4 px-4 py-16 rounded-3xl">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-8 w-1 bg-purple-600 rounded-full" />
              <h2 className="text-3xl font-black tracking-tight">Top 10 Best Sellers</h2>
            </div>
            <ProductGrid products={bestSellers} />
          </section>
        )}
      </main>
    </div>
  );
}