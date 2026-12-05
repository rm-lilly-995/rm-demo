// components/home/daily-must-haves-wrapper.tsx
import { prisma } from "@/lib/prisma";
import DailyMustHavesClient from "./daily-must-haves-client";
import { auth } from "@/lib/auth";

interface SectionPromotion {
  id: string;
  title: string;
  slug: string;
  bannerImage: string;
  minDiscount: number | null;
  discountType: string;
}

const DAILY_USE_KEYWORDS = [
  "lipstick",
  "foundation",
  "facewash",
  "cleanser",
  "moisturizer",
  "serum",
  "shampoo",
  "conditioner",
  "soap",
  "cream",
  "sunscreen",
  "toner",
];

interface ProductForRanking {
  id: string;
  name: string;
  description?: string | null;
  salesCount?: number | null;
  rating?: number | null;
  isNew?: boolean | null;
  _count?: {
    wishlistedBy?: number;
    orderItems?: number;
  };
}

interface RankedProduct extends ProductForRanking {
  score: number;
}

function rankProducts(products: ProductForRanking[], categoryName: string) {
  const normalizedCategory = categoryName.toLowerCase();

  return products
    .map((product: ProductForRanking) => {
      const productText = `${product.name} ${product.description ?? ""}`.toLowerCase();
      const isDailyUse = DAILY_USE_KEYWORDS.some(
        (keyword) =>
          normalizedCategory.includes(keyword) || productText.includes(keyword)
      );

      const score =
        (product.salesCount ?? 0) * 100 +
        (product._count?.wishlistedBy ?? 0) * 45 +
        (product._count?.orderItems ?? 0) * 35 +
        (product.rating ?? 0) * 10 +
        (product.isNew ? 15 : 0) +
        (isDailyUse ? 25 : 0);

      return { ...product, score };
    })
    .sort((a: RankedProduct, b: RankedProduct) => b.score - a.score)
    .slice(0, 10);
}

export default async function DailyMustHaves() {
  const categories = await prisma.category.findMany({
    where: { products: { some: {} } },
    select: { id: true, name: true },
    take: 8,
  });

  const promotions = await prisma.promotion.findMany({
    where: { isActive: true },
    select: {
      id: true,
      title: true,
      slug: true,
      bannerImage: true,
      minDiscount: true,
      discountType: true,
      categoryIds: true,
      brandIds: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const categoryProducts = await Promise.all(
    categories.map(async (category: { id: string; name: string }) => {
      const products = await prisma.product.findMany({
        where: {
          categoryId: category.id,
          stockCount: { gt: 0 },
        },
        include: {
          brand: true,
          category: true,
          _count: {
            select: {
              wishlistedBy: true,
              orderItems: true,
            },
          },
        },
        take: 20,
        orderBy: [{ salesCount: "desc" }, { rating: "desc" }],
      });

      const sectionPromotions: SectionPromotion[] = promotions.filter((promotion) => {
        if (promotion.categoryIds.includes(category.id)) {
          return true;
        }

        if (promotion.categoryIds.length > 0 || promotion.brandIds.length === 0) {
          return false;
        }

        return products.some((product) => promotion.brandIds.includes(product.brandId));
      }).map((promotion) => ({
        id: promotion.id,
        title: promotion.title,
        slug: promotion.slug,
        bannerImage: promotion.bannerImage,
        minDiscount: promotion.minDiscount,
        discountType: promotion.discountType,
      }));

      return {
        categoryId: category.id,
        products: rankProducts(products, category.name),
        promotions: sectionPromotions,
      };
    })
  );

  const initialProducts = categoryProducts.flatMap((entry) => entry.products);

  const session = await auth();
  let wishlistIds: string[] = [];

  if (session?.user?.id) {
    const items = await prisma.wishlist.findMany({
      where: { userId: session.user.id },
      select: { productId: true },
    });
    wishlistIds = items.map((i: { productId: string }) => i.productId);
  }

  return (
    <DailyMustHavesClient
      initialProducts={initialProducts}
      categories={categories}
      wishlistIds={wishlistIds}
      sectionPromotions={categoryProducts.map((entry) => ({
        categoryId: entry.categoryId,
        promotions: entry.promotions,
      }))}
    />
  );
}