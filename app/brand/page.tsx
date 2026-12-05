// app/brands/page.tsx
import { prisma } from "@/lib/prisma";
import BrandGrid from "./BrandGrid";
import { Separator } from "@/components/ui/separator";

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { name: 'asc' }
  });

  return (
    <main className="min-h-screen bg-[#FCFBFA]">
      <header className="max-w-7xl mx-auto px-6 lg:px-12 mb-16">
        <div className="space-y-3">
          <span className="text-[10px] uppercase tracking-[0.4em] text-pink-600 font-bold">
            Luxury Partners
          </span>
          <h1 className="text-4xl md:text-6xl font-serif italic tracking-tight text-zinc-900">
            The Brand Room
          </h1>
          <p className="max-w-md text-zinc-500 text-sm font-light leading-relaxed">
            Discover our curated selection of global beauty houses and premium labels.
          </p>
        </div>
        <Separator className="mt-12 bg-zinc-200/60" />
      </header>
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <BrandGrid brands={brands} />
      </div>
    </main>
  );
}