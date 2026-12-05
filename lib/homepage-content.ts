import type { Category, Brand, Product, Promotion } from "@prisma/client";

export type HomepageProduct = Pick<Product, "id" | "rating" | "salesCount" | "categoryId" | "brandId"> & {
  name: string;
  image: string;
  price: number;
  brand?: Brand | null;
  category?: Category | null;
  _count?: {
    wishlistedBy: number;
  };
};

export type HomepagePromotion = Pick<Promotion, "id" | "title" | "slug" | "bannerImage" | "discountType" | "minDiscount" | "categoryIds" | "brandIds" | "isActive" | "createdAt"> & {
  category?: Category | null;
  brand?: Brand | null;
};

export type HomepageBannerCard = {
  id: string;
  title: string;
  slug: string;
  image: string;
  href: string;
  badge: string;
  isPromoted?: boolean;
  discountText: string;
};

export type HomepageProductRankingOptions = {
  promotedCategoryIds?: Set<string>;
  promotedBrandIds?: Set<string>;
};

export function sortProductsForHomepage(
  products: HomepageProduct[],
  options: HomepageProductRankingOptions = {},
) {
  const promotedCategoryIds = options.promotedCategoryIds ?? new Set<string>();
  const promotedBrandIds = options.promotedBrandIds ?? new Set<string>();

  return [...products].sort((a, b) => {
    const aWishlistScore = a._count?.wishlistedBy ?? 0;
    const bWishlistScore = b._count?.wishlistedBy ?? 0;
    const aRatingScore = a.rating ?? 0;
    const bRatingScore = b.rating ?? 0;
    const aPromotedBonus = promotedCategoryIds.has(a.categoryId) || promotedBrandIds.has(a.brandId) ? 180 : 0;
    const bPromotedBonus = promotedCategoryIds.has(b.categoryId) || promotedBrandIds.has(b.brandId) ? 180 : 0;

    const aScore = aWishlistScore * 8 + aRatingScore * 120 + aPromotedBonus;
    const bScore = bWishlistScore * 8 + bRatingScore * 120 + bPromotedBonus;

    if (bScore !== aScore) return bScore - aScore;
    return (b.rating ?? 0) - (a.rating ?? 0) || (b._count?.wishlistedBy ?? 0) - (a._count?.wishlistedBy ?? 0);
  });
}

export function buildHomepageBannerCards(
  promotions: HomepagePromotion[],
  categories: Category[] = [],
  brands: Brand[] = [],
): HomepageBannerCard[] {
  const cards: HomepageBannerCard[] = promotions.slice(0, 3).map((promo) => ({
    id: promo.id,
    title: promo.title,
    slug: promo.slug,
    image: promo.bannerImage,
    href: `/offers/${promo.slug}`,
    badge: promo.categoryIds.length > 0 || promo.brandIds.length > 0 ? "Promoted" : "Limited offer",
    isPromoted: promo.categoryIds.length > 0 || promo.brandIds.length > 0,
    discountText: promo.discountType === "PERCENT"
      ? `Up to ${promo.minDiscount ?? 0}% off`
      : `Flat ₹${promo.minDiscount ?? 0} off`,
  }));

  if (promotions.length > 3) {
    cards.push({
      id: "view-more-banner",
      title: "View more offers",
      slug: "view-more",
      image: "/placeholder-offer.png",
      href: "/offers",
      badge: "View more",
      discountText: "Explore all deals",
    });
  }

  return cards;
}
