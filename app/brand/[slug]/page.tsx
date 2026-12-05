// app/brand/[slug]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductFilters from "./ProductFilters";
import BrandProductGrid from "./BrandProductGrid";
import { BreadcrumbNav, type BreadcrumbItem } from "@/components/ui/breadcrumb-nav";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; subcategory?: string; sort?: string }>;
}

export default async function BrandPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { category: activeCategoryName, subcategory: activeSubCategoryName, sort } = await searchParams;

  const normalizedCategoryName = activeCategoryName?.trim();
  const normalizedSubCategoryName = activeSubCategoryName?.trim();

  const brand = await prisma.brand.findUnique({
    where: { slug },
    include: {
      categories: {
        where: {
          isActive: true,
          products: { some: { brand: { slug } } },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: {
            select: { products: { where: { brand: { slug } } } },
          },
        },
        orderBy: { name: "asc" },
      },
      products: {
        where: {
          deletedAt: null,
          ...(normalizedCategoryName
            ? {
                category: {
                  OR: [
                    { name: { equals: normalizedCategoryName, mode: "insensitive" } },
                    { slug: { equals: normalizedCategoryName, mode: "insensitive" } },
                  ],
                },
              }
            : {}),
          ...(normalizedSubCategoryName
            ? {
                subCategory: {
                  OR: [
                    { name: { equals: normalizedSubCategoryName, mode: "insensitive" } },
                    { slug: { equals: normalizedSubCategoryName, mode: "insensitive" } },
                  ],
                },
              }
            : {}),
        },
        include: { category: true, brand: true, wishlistedBy: true, subCategory: true },
      },
    },
  });

  if (!brand) notFound();

  const activeCategory =
    brand.categories.find(
      (category) =>
        category.name.toLowerCase() === normalizedCategoryName?.toLowerCase() ||
        category.slug?.toLowerCase() === normalizedCategoryName?.toLowerCase()
    ) ?? null;

  const availableSubCategories = activeCategory
    ? await prisma.subCategory.findMany({
        where: {
          categoryId: activeCategory.id,
          isActive: true,
          products: { some: { brand: { slug } } },
        },
        select: { id: true, name: true, slug: true, categoryId: true },
        orderBy: [{ order: "asc" }, { name: "asc" }],
      })
    : [];

  const sortedProducts = [...brand.products].sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
    if (sort === "top_sellers") return (b.salesCount || 0) - (a.salesCount || 0);
    if (sort === "wishlist") return (b?.wishlistedBy?.length || 0) - (a?.wishlistedBy?.length || 0);
    return (b.createdAt?.getTime?.() || 0) - (a.createdAt?.getTime?.() || 0);
  });

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Brands", href: "/brands" },
    { label: brand.name, href: `/brand/${slug}`, active: !normalizedCategoryName && !normalizedSubCategoryName },
  ];

  if (normalizedCategoryName) {
    breadcrumbItems.push({ label: normalizedCategoryName, active: !normalizedSubCategoryName });
  }

  if (normalizedSubCategoryName) {
    breadcrumbItems.push({ label: normalizedSubCategoryName, active: true });
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 pt-6">
        <BreadcrumbNav items={breadcrumbItems} />
      </div>

      <div className="max-w-[1440px] mx-auto px-6">
        <ProductFilters
          categories={brand.categories}
          subCategories={availableSubCategories}
          brandName={brand.name}
          logoUrl={brand.logo ?? undefined}
          offerImage={brand.offerImage ?? undefined}
          offerText={brand.offerText ?? undefined}
          offerColor={brand.offerColor ?? undefined}
        />
      </div>

      <main className="max-w-[1440px] mx-auto px-6 pb-24">
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tighter">
                {normalizedSubCategoryName || normalizedCategoryName || "All Arrivals"}
              </h2>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                Showing {sortedProducts.length} curated pieces for {brand.name}
              </p>
            </div>
            <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-zinc-500">
              Ranked by relevance & popularity
            </div>
          </div>

          <div className="w-full">
            <BrandProductGrid products={sortedProducts} />
          </div>
        </div>
      </main>
    </div>
  );
}