import { getAllDescendantIds } from "@/lib/offers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { findCategoryByRouteSegment, getSubCategoryPathSegments } from "@/lib/shop-route-server";
import OfferOnCategoryCard from "@/components/Promotions/OfferOnCategoryCard";
import ProductGrid from "@/app/category/[id]/ProductGrid";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function OfferOnCategoryPage({ params }: PageProps) {
  const { category: categorySlug } = await params;
  const decodedCategorySlug = decodeURIComponent(categorySlug);

  const category = await findCategoryByRouteSegment(decodedCategorySlug);
  if (!category) return notFound();

  const subCategories = await prisma.subCategory.findMany({
    where: {
      categoryId: category.id,
    },
    select: { id: true },
    orderBy: { order: "asc" },
  });

  const descendantIdGroups = await Promise.all(
    subCategories.map((sub) => getAllDescendantIds(sub.id))
  );
  const allSubCategoryIds = Array.from(new Set(descendantIdGroups.flat()));

  const offers = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      displayOnHome: true,
      OR: [
        { categoryId: category.id },
        ...(allSubCategoryIds.length > 0 ? [{ subCategoryId: { in: allSubCategoryIds } }] : []),
      ],
    },
    select: {
      id: true,
      title: true,
      slug: true,
      bannerImage: true,
      discountType: true,
      discountValue: true,
      discountValueB: true,
      maxDiscount: true,
      brand: { select: { name: true } },
      category: { select: { id: true, name: true } },
      subCategory: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const offersWithPaths = await Promise.all(
    offers.map(async (offer) => ({
      ...offer,
      subCategoryPath: offer.subCategory?.id
        ? await getSubCategoryPathSegments(offer.subCategory.id)
        : undefined,
    }))
  );

  const offerCards = offersWithPaths.map((offer) => ({
    id: offer.id,
    title: offer.title,
    slug: offer.slug,
    bannerImage: offer.bannerImage,
    discountType: offer.discountType,
    discountValue: offer.discountValue,
    discountValueB: offer.discountValueB,
    maxDiscount: offer.maxDiscount,
    brand: offer.brand,
    categoryName: offer.category?.name ?? category.name,
    subCategoryName: offer.subCategory?.name ?? null,
    subCategoryPath: offer.subCategoryPath,
  }));

  const productCategoryIds = [category.id, ...allSubCategoryIds];
  const products = await prisma.product.findMany({
    where: {
      deletedAt: null,
      OR: [
        { categoryId: category.id },
        ...(allSubCategoryIds.length > 0 ? [{ subCategoryId: { in: allSubCategoryIds } }] : []),
      ],
    },
    include: {
      brand: true,
      subCategory: true,
    },
    orderBy: [
      { isDealOfTheDay: "desc" },
      { createdAt: "desc" },
    ],
    take: 12,
  });

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-10 lg:px-12">
        <div className="mb-10 rounded-[2rem] bg-linear-to-br from-pink-600 via-fuchsia-500 to-violet-600 px-8 py-12 text-white shadow-2xl shadow-pink-500/20">
          <p className="text-sm uppercase tracking-[0.35em] text-white/80">Offers / {category.name}</p>
          <h1 className="mt-4 text-5xl font-black tracking-tight sm:text-6xl">{category.name} Offers</h1>
          <p className="mt-4 max-w-3xl text-base text-white/80">
            Discover curated offer banners for {category.name}, matching brands, categories, and sub-categories. Tap any banner to explore the related products and promotions.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-white/90">
            <span className="rounded-full bg-white/10 px-4 py-2">{offers.length} banners</span>
            <span className="rounded-full bg-white/10 px-4 py-2">{products.length} products</span>
            <span className="rounded-full bg-white/10 px-4 py-2">Includes subcategory offers</span>
          </div>
        </div>

        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-black text-slate-900">All offer banners</h2>
              <p className="text-sm text-slate-500">Showing banners from {category.name} and related subcategories.</p>
            </div>
            <p className="text-sm text-slate-500">Latest first</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {offerCards.map((offer) => (
              <OfferOnCategoryCard key={offer.id} offer={offer} />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Products to shop</h2>
              <p className="text-sm text-slate-500">Products matching {category.name} and its offer categories.</p>
            </div>
            <span className="text-sm text-slate-500">{products.length} items</span>
          </div>
          <div className="mt-6">
            <ProductGrid products={products} />
          </div>
        </section>
      </div>
    </main>
  );
}
