export type BrandDiscoveryItem = {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
  offerImage: string | null;
  offerText: string | null;
  offerColor: string | null;
  isFeatured?: boolean | null;
  isPromoted?: boolean | null;
  _count?: {
    products: number;
  };
  products?: Array<{
    salesCount: number;
    rating: number;
    _count?: {
      wishlistedBy: number;
    };
  }>;
};

export function rankBrandsForDiscovery<T extends BrandDiscoveryItem>(brands: T[]) {
  return [...brands]
    .map((brand) => {
      const products = brand.products ?? [];
      const productCount = brand._count?.products ?? products.length;
      const totalSales = products.reduce((sum, product) => sum + (product.salesCount || 0), 0);
      const totalWishlists = products.reduce(
        (sum, product) => sum + (product._count?.wishlistedBy || 0),
        0
      );
      const avgRating = products.length
        ? products.reduce((sum, product) => sum + (product.rating || 0), 0) / products.length
        : 0;
      const isPromoted = Boolean(brand.isPromoted || brand.offerText || brand.offerImage || brand.offerColor);
      const isFeatured = Boolean(brand.isFeatured);

      const salesScore = Math.min(totalSales / 100, 1);
      const wishlistScore = Math.min(totalWishlists / 50, 1);
      const ratingScore = avgRating / 5;
      const promotedScore = isPromoted ? 1 : 0;
      const featuredScore = isFeatured ? 1 : 0;
      const score =
        salesScore * 0.35 + wishlistScore * 0.15 + ratingScore * 0.2 + promotedScore * 0.15 + featuredScore * 0.15;

      return {
        ...brand,
        productCount,
        totalSales,
        totalWishlists,
        avgRating,
        isPromoted,
        isFeatured,
        score,
      };
    })
    .sort((a, b) => {
      if (Number(b.isFeatured) !== Number(a.isFeatured)) return Number(b.isFeatured) - Number(a.isFeatured);
      if (Number(b.isPromoted) !== Number(a.isPromoted)) return Number(b.isPromoted) - Number(a.isPromoted);
      if (b.score !== a.score) return b.score - a.score;
      if (b.totalSales !== a.totalSales) return b.totalSales - a.totalSales;
      if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
      return a.name.localeCompare(b.name);
    });
}
