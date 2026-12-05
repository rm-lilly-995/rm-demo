// components/home/top-brands-grid.tsx
import { prisma } from "@/lib/prisma";
import { rankBrandsForDiscovery } from "@/lib/brand-ranking";
import ShopByBrandsClient from "./ShopByBrandsClient";

export default async function ShopByBrands() {
  const brands = await prisma.brand.findMany({
    include: {
      _count: { select: { products: true } },
      products: {
        select: {
          salesCount: true,
          rating: true,
          _count: { select: { wishlistedBy: true } },
        },
      },
    },
  });

  const rankedBrands = rankBrandsForDiscovery(brands).map((brand) => ({
    ...brand,
    isPromotedFlag: Boolean(brand.isPromoted),
    isFeaturedFlag: Boolean(brand.isFeatured),
  }));

  return <ShopByBrandsClient initialBrands={rankedBrands} />;
}