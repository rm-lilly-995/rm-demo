// app/brands/page.tsx
import { prisma } from "@/lib/prisma";
import BrandGrid from "./BrandGrid";
import { Separator } from "@/components/ui/separator";
import { rankBrandsForDiscovery } from "@/lib/brand-ranking";

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    include: {
      _count: {
        select: { products: true },
      },
      products: {
        select: {
          salesCount: true,
          rating: true,
          _count: {
            select: { wishlistedBy: true },
          },
        },
      },
    },
  });

  const rankedBrands = rankBrandsForDiscovery(brands);

  return (
    <main className="min-h-screen bg-[#FCFBFA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <BrandGrid brands={rankedBrands} />
      </div>
    </main>
  );
}