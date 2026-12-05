// app/brands/[slug]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductFilters from "./ProductFilters";
import BrandProductGrid from "./BrandProductGrid";
import { BreadcrumbNav, type BreadcrumbItem } from "@/components/ui/breadcrumb-nav";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; categoryId?: string; subcategory?: string; subcategoryId?: string; sort?: string }>;
}

export default async function BrandPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const {
    category: activeCategoryName,
    categoryId: activeCategoryId,
    subcategory: activeSubCategoryName,
    subcategoryId: activeSubCategoryId,
    sort,
  } = resolvedSearchParams;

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
          _count: {
            select: { products: { where: { brand: { slug } } } },
          },
        },
        orderBy: { name: "asc" },
      },
      products: {
        where: {
          deletedAt: null,
          ...(activeCategoryId
            ? { categoryId: activeCategoryId }
            : activeCategoryName
              ? { category: { name: { equals: activeCategoryName, mode: "insensitive" } } }
              : {}),
          ...(activeSubCategoryId
            ? { subCategoryId: activeSubCategoryId }
            : activeSubCategoryName
              ? { subCategory: { name: { equals: activeSubCategoryName, mode: "insensitive" } } }
              : {}),
        },
        include: { category: true, brand: true, subCategory: true },
        orderBy:
          sort === "price_asc"
            ? { price: "asc" }
            : sort === "price_desc"
              ? { price: "desc" }
              : { createdAt: "desc" },
      },
    },
  });

  if (!brand) notFound();

  const activeCategoryLabel =
    activeCategoryName ||
    (activeCategoryId ? brand.categories.find((category) => category.id === activeCategoryId)?.name : undefined);

  const availableSubCategories = Array.from(
    new Map(
      brand.products
        .filter((product) => product.subCategory)
        .map((product) => [product.subCategory!.id, {
          id: product.subCategory!.id,
          name: product.subCategory!.name,
          categoryId: product.subCategory!.categoryId,
        }])
    ).values()
  );

  const activeSubCategoryLabel =
    activeSubCategoryName ||
    (activeSubCategoryId
      ? availableSubCategories.find((subCategory) => subCategory.id === activeSubCategoryId)?.name
      : undefined);

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Brands", href: "/brands" },
    { label: brand.name, href: `/brands/${slug}`, active: !activeCategoryLabel && !activeSubCategoryLabel },
  ];

  if (activeCategoryLabel) {
    breadcrumbItems.push({ label: activeCategoryLabel, active: !activeSubCategoryLabel });
  }

  if (activeSubCategoryLabel) {
    breadcrumbItems.push({ label: activeSubCategoryLabel, active: true });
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
          <div className="flex items-end justify-between border-b pb-4">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tighter">
                {activeCategoryLabel || activeSubCategoryLabel || "All Arrivals"}
              </h2>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                Found {brand.products.length} curated pieces
              </p>
            </div>
          </div>

          <div className="w-full">
            <BrandProductGrid products={brand.products} />
          </div>
        </div>
      </main>
    </div>
  );
}