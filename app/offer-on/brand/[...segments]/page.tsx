import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/ProductCard/ProductCard";
import BrandOfferRouteHeader from "@/components/BrandOfferRouteHeader";
import { getProductsForOffer } from "@/lib/offers";
import { Tag } from "lucide-react";
import {
  findBrandByRouteSegment,
  findCategoryByRouteSegment,
  findSubCategoryByRouteSegment,
} from "@/lib/shop-route-server";
import type { Prisma } from "@prisma/client";

interface PageProps {
  params: Promise<{ segments?: string[] }>;
}

async function resolveCategoryPath(segments: string[]) {
  const [categorySegment, ...childSegments] = segments;
  if (!categorySegment) return { category: null, leafSubCategory: null };

  const category = await findCategoryByRouteSegment(categorySegment);
  if (!category) return null;

  let parentId: string | null = null;
  let leafSubCategory: { id: string; name: string } | null = null;

  for (const segment of childSegments) {
    const subCategory = await findSubCategoryByRouteSegment(category.id, segment, parentId);
    if (!subCategory) return null;
    parentId = subCategory.id;
    leafSubCategory = subCategory;
  }

  return { category, leafSubCategory };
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
    where.subCategoryId = subCategoryId;
  } else if (categoryId) {
    where.categoryId = categoryId;
  }

  return prisma.product.findMany({
    where,
    include: { brand: true, category: true, subCategory: true },
    orderBy: [{ isDealOfTheDay: "desc" }, { salesCount: "desc" }],
    take: 20,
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
  const categoryPath =
    pathSegments.length > 0
      ? await resolveCategoryPath(pathSegments)
      : { category: null, leafSubCategory: null };

  const titleParts = [brand.name];
  if (categoryPath?.category) titleParts.push(categoryPath.category.name);
  if (categoryPath?.leafSubCategory) titleParts.push(categoryPath.leafSubCategory.name);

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

  const pathSegments = segments.slice(1).map(decodeURIComponent);
  const categoryPath =
    pathSegments.length > 0
      ? await resolveCategoryPath(pathSegments)
      : { category: null, leafSubCategory: null };
  if (pathSegments.length > 0 && !categoryPath) notFound();

  const now = new Date();
  const offerWhere: Prisma.OfferWhereInput = {
    status: "ACTIVE",
    deletedAt: null,
    startsAt: { lte: now },
    OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
    brandId: brand.id,
  };

  if (categoryPath?.leafSubCategory) {
    offerWhere.subCategoryId = categoryPath.leafSubCategory.id;
  } else if (categoryPath?.category) {
    offerWhere.categoryId = categoryPath.category.id;
  }

  const offer = await prisma.offer.findFirst({
    where: offerWhere,
    include: {
      brand: { select: { id: true, name: true, logo: true, slug: true } },
      category: { select: { id: true, name: true, slug: true } },
      subCategory: { select: { id: true, name: true, depth: true } },
    },
    orderBy: [{ startsAt: "desc" }, { updatedAt: "desc" }],
  });

  const products = offer
    ? await getProductsForOffer(offer.id)
    : await getProductsForBrandCategory(
        brand.id,
        categoryPath?.leafSubCategory?.id ?? categoryPath?.category?.id ?? undefined,
        categoryPath?.leafSubCategory?.id ?? undefined
      );

  const pageTitleParts = [];
  if (categoryPath?.category) pageTitleParts.push(categoryPath.category.name);
  if (categoryPath?.leafSubCategory) pageTitleParts.push(categoryPath.leafSubCategory.name);
  const pageTitle = pageTitleParts.join(" / ");

  return (
    <main className="min-h-screen bg-white">
      <BrandOfferRouteHeader
        brand={brand}
        offer={offer ?? null}
        pageTitle={pageTitle}
        productsCount={products.length}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex items-center justify-between mb-8 border-b border-zinc-100 pb-5">
          <div className="flex items-center gap-3">
            <Tag className="w-5 h-5 text-pink-600" />
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-900">
              {products.length} Product{products.length !== 1 ? "s" : ""} on Offer
            </h2>
          </div>
          <Link
            href={`/offer/brand/${encodeURIComponent(brand.slug ?? brand.name)}`}
            className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500 hover:text-rose-500 transition-colors"
          >
            View all {brand.name} offers
          </Link>
        </div>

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