import Link from "next/link";
import { prisma } from "@/lib/prisma";
import OfferOnCategoryCard from "@/components/Promotions/OfferOnCategoryCard";
import RelatedProductsRow from "@/components/Promotions/RelatedProductsRow";
import { getAllDescendantIds } from "@/lib/offers";
import { getSubCategoryPathSegments } from "@/lib/shop-route-server";
import { ArrowRight } from "lucide-react";
import { OfferDiscountType, slugify } from "@/types/offers";
import type { Product } from "@prisma/client";

function withOpacity(color: string, opacity = 0.4) {
  const normalized = color.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(normalized)) {
    const hex = normalized.slice(1);
    const [r, g, b] =
      hex.length === 3
        ? [hex[0] + hex[0], hex[1] + hex[1], hex[2] + hex[2]]
        : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
    return `rgba(${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}, ${opacity})`;
  }
  return normalized;
}

interface OfferResult {
  id: string;
  title: string;
  slug: string | null;
  bannerImage: string | null;
  discountType: OfferDiscountType;
  discountValue: number;
  discountValueB: number;
  maxDiscount: number | null;
  categoryId: string | null;
  subCategoryId: string | null;
  brand?: { id: string; name: string } | null;
  category?: { id: string; name: string; slug: string | null } | null;
  subCategory?: { id: string; name: string; categoryId: string } | null;
  subCategoryPath?: string[];
}

export default async function CategoryOfferSections() {
  const categories = await prisma.category.findMany({
    where: {
      offers: {
        some: {
          status: "ACTIVE",
          deletedAt: null,
          displayOnHome: true,
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      bgColor: true,
      textColor: true,
    },
    orderBy: { name: "asc" },
  });

  if (!categories.length) {
    return null;
  }

  const categoryIds = categories.map((category) => category.id);

  const offers = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      displayOnHome: true,
      OR: [
        { categoryId: { in: categoryIds } },
        { subCategory: { categoryId: { in: categoryIds } } },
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
      categoryId: true,
      subCategoryId: true,
      brand: {
        select: {
          id: true,
          name: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      subCategory: {
        select: {
          id: true,
          name: true,
          categoryId: true,
        },
      },
    },
    orderBy: { displayOrder: "asc" },
  });

  const offersByCategory = new Map<string, OfferResult[]>();
  categories.forEach((category) => offersByCategory.set(category.id, []));

  offers.forEach((offer) => {
    const targetCategoryId = offer.categoryId ?? offer.subCategory?.categoryId;
    if (!targetCategoryId) return;
    const sectionOffers = offersByCategory.get(targetCategoryId);
    if (sectionOffers) sectionOffers.push(offer);
  });

  const offersWithPaths = await Promise.all(
    offers.map(async (offer) => ({
      ...offer,
      subCategoryPath: offer.subCategory?.id
        ? await getSubCategoryPathSegments(offer.subCategory.id)
        : undefined,
    }))
  );

  const offersWithPathsById = new Map(offersWithPaths.map((offer) => [offer.id, offer]));

  const sections = categories
    .map((category) => ({
      ...category,
      bgColor: category.bgColor ?? "#ffffff",
      textColor: category.textColor ?? "#0f172a",
      offers: (offersByCategory.get(category.id)?.slice(0, 4) ?? []).map(
        (offer) => offersWithPathsById.get(offer.id) ?? offer
      ),
    }))
    .filter((section) => section.offers.length > 0);

  if (!sections.length) {
    return null;
  }

  const relatedCategoryProducts = await Promise.all(
    sections.map(async (section) => {
      const subCategories = await prisma.subCategory.findMany({
        where: { categoryId: section.id, isActive: true, parentId: null },
        select: { id: true, name: true },
        orderBy: { order: "asc" },
      });

      const topSellingProducts = await Promise.all(
        subCategories.map(async (subCategory) => {
          const descendantIds = await getAllDescendantIds(subCategory.id);
          return prisma.product.findFirst({
            where: {
              deletedAt: null,
              subCategoryId: { in: descendantIds },
            },
            include: { brand: true },
            orderBy: [{ salesCount: "desc" }, { rating: "desc" }, { createdAt: "desc" }],
          });
        })
      );

      const topRatedProducts = await Promise.all(
        subCategories.map(async (subCategory) => {
          const descendantIds = await getAllDescendantIds(subCategory.id);
          return prisma.product.findFirst({
            where: {
              deletedAt: null,
              subCategoryId: { in: descendantIds },
            },
            include: { brand: true },
            orderBy: [{ rating: "desc" }, { salesCount: "desc" }, { createdAt: "desc" }],
          });
        })
      );

      return {
        categoryId: section.id,
        categoryName: section.name,
        topSellingProducts: topSellingProducts.filter(Boolean) as Array<Product & { brand: { name: string | null } | null }>,
        topRatedProducts: topRatedProducts.filter(Boolean) as Array<Product & { brand: { name: string | null } | null }>,
      };
    })
  );

  return (
    <section className="py-12 bg-slate-50">
      <div className="mx-auto max-w-full space-y-10 md:px-6 lg:px-8">
        {sections.map((section) => (
          <div key={section.id} className="overflow-hidden">
            <div
              className="px-6 sm:px-8 sm:py-10"
              style={{ backgroundColor: withOpacity(section.bgColor, 0.0), color: section.textColor }}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div>
                    <h2 className="text-2xl font-light tracking-tight text-slate-900">
                      {section.name} <span className="font-serif">deal</span>
                    </h2>
                    <div className="h-0.5 w-8 rounded-full bg-rose-400" />
                  </div>
                </div>

                <Link
                  href={`/promote/${encodeURIComponent(section.slug ?? slugify(section.name))}`}
                  className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:text-rose-500"
                >
                  View all
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 grid-cols-2 px-4 py-8 sm:grid-cols-2 sm:px-8 bg-white" style={{ backgroundColor: withOpacity(section.bgColor, 0.0), color: section.textColor }}>
              {section.offers.map((offer) => (
                <OfferOnCategoryCard
                  key={offer.id}
                  offer={{
                    id: offer.id,
                    title: offer.title,
                    slug: offer.slug,
                    bannerImage: offer.bannerImage,
                    discountType: offer.discountType,
                    discountValue: offer.discountValue,
                    discountValueB: offer.discountValueB,
                    maxDiscount: offer.maxDiscount,
                    brand: offer.brand ? { name: offer.brand.name } : null,
                    categoryName: section.name,
                    subCategoryName: offer.subCategory?.name ?? null,
                    subCategoryPath: offer.subCategoryPath,
                  }}
                />
              ))}
            </div>

            {relatedCategoryProducts.find((item) => item.categoryId === section.id) && (
              <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <RelatedProductsRow
                  title={`${section.name} most selling`}
                  subtitle=""
                  products={relatedCategoryProducts.find((item) => item.categoryId === section.id)?.topSellingProducts ?? []}
                />

                <RelatedProductsRow
                  title={`${section.name} top rated`}
                  subtitle=""
                  products={relatedCategoryProducts.find((item) => item.categoryId === section.id)?.topRatedProducts ?? []}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
