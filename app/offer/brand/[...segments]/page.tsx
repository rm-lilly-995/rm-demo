import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/ProductCard/ProductCard";
import BrandOfferRouteHeader from "@/components/BrandOfferRouteHeader";
import OfferBrandCategoryBars from "./OfferBrandCategoryBars";
import {
  getAllCategorySubCategoryIds,
  getAllDescendantIds,
  getProductsForOffer,
  getSubCategoryAncestorIds,
} from "@/lib/offers";
import { Tag } from "lucide-react";
import { CommonBreadcrumbs } from "@/components/common/Breadcrumbs";
import {
  findBrandByRouteSegment,
  findCategoryByRouteSegment,
  findSubCategoryByRouteSegment,
} from "@/lib/shop-route-server";
import { normalizeRouteSegment } from "@/lib/shop-route-normalize";
import type { Prisma } from "@prisma/client";

interface PageProps {
  params: Promise<{ segments?: string[] }>;
}

interface ResolvedCategoryPath {
  category: { id: string; name: string; slug?: string | null } | null;
  path: Array<{ id: string; name: string; slug?: string | null }>;
}

async function resolveCategoryPath(segments: string[]): Promise<ResolvedCategoryPath | null> {
  const [categorySegment, ...childSegments] = segments;
  if (!categorySegment) return { category: null, path: [] };

  const category = await findCategoryByRouteSegment(categorySegment);
  if (!category) return null;

  let parentId: string | null = null;
  const path: Array<{ id: string; name: string; slug?: string | null }> = [];

  for (const segment of childSegments) {
    const subCategory = await findSubCategoryByRouteSegment(category.id, segment, parentId);
    if (!subCategory) return null;
    parentId = subCategory.id;
    path.push(subCategory);
  }

  return { category, path };
}

async function getProductsForBrandCategory(
  brandId: string,
  categoryId?: string,
  subCategoryId?: string
) {
  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    brandId,
  };

  if (subCategoryId) {
    const descendantIds = await getAllDescendantIds(subCategoryId);
    const branchConditions: Prisma.ProductWhereInput[] = [{ subCategoryId: { in: descendantIds } }];

    if (categoryId) {
      branchConditions.push({ categoryId });
    }

    where.OR = branchConditions;
  } else if (categoryId) {
    const subCategoryIds = await getAllCategorySubCategoryIds(categoryId);
    where.OR = [
      { categoryId },
      ...(subCategoryIds.length > 0 ? [{ subCategoryId: { in: subCategoryIds } }] : []),
    ];
  }

  return prisma.product.findMany({
    where,
    include: { brand: true, category: true, subCategory: true },
    orderBy: [{ isDealOfTheDay: "desc" }, { salesCount: "desc" }],
    take: 40,
  });
}

export async function generateMetadata({ params }: PageProps) {
  const { segments: rawSegments } = await params;
  const segments = rawSegments ?? [];

  if (segments.length === 0) {
    return { title: "Offer route | Beauty Store" };
  }

  const brandSlug = decodeURIComponent(segments[0]);
  const brand = await findBrandByRouteSegment(brandSlug);
  if (!brand) return { title: "Offer Not Found" };

  const pathSegments = segments.slice(1).map(decodeURIComponent);
  const categoryPath = pathSegments.length > 0 ? await resolveCategoryPath(pathSegments) : { category: null, path: [] };

  const leafSubCategory = categoryPath?.path.length ? categoryPath.path[categoryPath.path.length - 1] : null;

  const titleParts = [brand.name];
  if (categoryPath?.category) titleParts.push(categoryPath.category.name);
  if (leafSubCategory) titleParts.push(leafSubCategory.name);

  return {
    title: `${titleParts.join(" / ")} Offer | Beauty Store`,
  };
}

export default async function BrandOfferRoutePage({ params }: PageProps) {
  const { segments: rawSegments } = await params;
  const segments = rawSegments ?? [];
  if (segments.length === 0) notFound();

  const brandSlug = decodeURIComponent(segments[0]);
  const brand = await findBrandByRouteSegment(brandSlug);
  if (!brand) notFound();

  const brandCategories = await prisma.category.findMany({
    where: { brands: { some: { id: brand.id } } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  const pathSegments = segments.slice(1).map(decodeURIComponent);
  const categoryPath = pathSegments.length > 0 ? await resolveCategoryPath(pathSegments) : { category: null, path: [] };
  if (pathSegments.length > 0 && !categoryPath) notFound();

  const leafSubCategory = categoryPath?.path.length ? categoryPath.path[categoryPath.path.length - 1] : null;

  const activeCategory = categoryPath?.category ?? null;
  const activeSubCategory = leafSubCategory ?? null;

  const categorySubCategories = activeCategory
    ? await prisma.subCategory.findMany({
        where: {
          categoryId: activeCategory.id,
          parentId: null,
          isActive: true,
        },
        orderBy: [{ order: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      })
    : [];

  const childSubCategories = activeSubCategory
    ? await prisma.subCategory.findMany({
        where: {
          categoryId: activeCategory!.id,
          parentId: activeSubCategory.id,
          isActive: true,
        },
        orderBy: [{ order: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      })
    : [];

  const now = new Date();
  const ancestorSubCategoryIds = leafSubCategory ? await getSubCategoryAncestorIds(leafSubCategory.id) : undefined;

  const offerWhere: Prisma.OfferWhereInput = leafSubCategory
    ? {
        status: "ACTIVE",
        deletedAt: null,
        startsAt: { lte: now },
        brandId: brand.id,
        OR: [
          { subCategoryId: { in: ancestorSubCategoryIds } },
          ...(categoryPath?.category ? [{ categoryId: categoryPath.category.id }] : []),
          { expiresAt: null },
          { expiresAt: { gte: now } },
        ],
      }
    : categoryPath?.category
      ? {
          status: "ACTIVE",
          deletedAt: null,
          startsAt: { lte: now },
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          brandId: brand.id,
          categoryId: categoryPath.category.id,
        }
      : {
          status: "ACTIVE",
          deletedAt: null,
          startsAt: { lte: now },
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          brandId: brand.id,
        };

  const offers = await prisma.offer.findMany({
    where: offerWhere,
    include: {
      brand: { select: { id: true, name: true, logo: true, slug: true } },
      category: { select: { id: true, name: true, slug: true } },
      subCategory: { select: { id: true, name: true, depth: true } },
    },
    orderBy: [{ startsAt: "desc" }, { updatedAt: "desc" }],
  });

  const offer = offers.sort((a, b) => {
    if (ancestorSubCategoryIds) {
      const rank = (offer: { subCategoryId: string | null }) =>
        offer.subCategoryId ? ancestorSubCategoryIds!.indexOf(offer.subCategoryId) : Number.MAX_SAFE_INTEGER;
      const rankA = rank(a);
      const rankB = rank(b);
      if (rankA !== rankB) return rankA - rankB;
    }
    return 0;
  })[0] ?? null;

  const pathProducts = await getProductsForBrandCategory(
    brand.id,
    categoryPath?.category?.id ?? undefined,
    leafSubCategory?.id ?? undefined
  );

  const products = pathProducts.length > 0
    ? pathProducts
    : offer
      ? await getProductsForOffer(offer.id)
      : [];

  const activeCategorySlug = activeCategory ? normalizeRouteSegment(activeCategory.slug ?? activeCategory.name) : null;
  const activeSubCategorySlug = activeSubCategory ? normalizeRouteSegment(activeSubCategory.slug ?? activeSubCategory.name) : null;

  const pageTitleParts = [];
  if (activeCategory) pageTitleParts.push(activeCategory.name);
  if (activeSubCategory) pageTitleParts.push(activeSubCategory.name);
  const pageTitle = pageTitleParts.join(" / ");

  const breadcrumbSteps = [
    { label: brand.name, href: `/offer/brand/${encodeURIComponent(brand.slug ?? brand.name)}` },
    ...(activeCategory
      ? [{ label: activeCategory.name, href: activeSubCategory ? undefined : undefined }]
      : []),
    ...(activeSubCategory ? [{ label: activeSubCategory.name }] : []),
  ];

  return (
    <main className="min-h-screen bg-white">
      <CommonBreadcrumbs
        steps={breadcrumbSteps}
      />

      {/* <BrandOfferRouteHeader
        brand={brand}
        offer={offer ?? null}
        pageTitle={pageTitle}
        productsCount={products.length}
      /> */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <OfferBrandCategoryBars
          brandSlug={brand.slug ?? brand.name}
          categories={brandCategories}
          activeCategorySlug={activeCategorySlug}
          activeSubCategorySlug={activeSubCategorySlug}
          categorySubCategories={categorySubCategories}
          childSubCategories={childSubCategories}
        />

        {/* <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-pink-600 shadow-sm">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">
                {brand.name} collection
              </p>
              <h2 className="text-xl font-black uppercase tracking-[0.08em] text-zinc-900 md:text-2xl">
                {products.length} Product{products.length !== 1 ? "s" : ""} on Offer
              </h2>
            </div>
          </div>
          <Link
            href={`/offer/brand/${encodeURIComponent(brand.slug ?? brand.name)}`}
            className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.24em] text-zinc-600 transition-all duration-200 hover:border-pink-400 hover:text-pink-600"
          >
            View all {brand.name} offers
          </Link>
        </div> */}

        {products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-28 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50">
            <div className="text-5xl mb-4">🛍️</div>
            <h3 className="text-lg font-bold text-zinc-400 uppercase tracking-widest">No products found</h3>
            <p className="text-zinc-400 text-sm mt-1">No products match this branded offer path yet.</p>
            <Link
              href={`/brands/${encodeURIComponent(brand.slug ?? brand.name)}`}
              className="mt-6 bg-pink-600 text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-pink-700 transition-colors"
            >
              Browse {brand.name}
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}