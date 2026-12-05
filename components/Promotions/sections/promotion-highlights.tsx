// components/sections/promotion-highlights.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { MoveRight } from "lucide-react";

export async function PromotionHighlights() {
  const promotions = await prisma.promotion.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  if (promotions.length === 0) return null;

  // Split promotions for different UI sections
  const heroPromo = promotions[0];
  const gridPromos = promotions.slice(1, 4);
  const scrollPromos = promotions.slice(4);

  return (
    <div className="space-y-12 py-10">
      {/* 1. HERO SECTION (Largest Impact) */}
      <section className="px-4 max-w-7xl mx-auto">
        <Link href={`/offers/${heroPromo.slug}`} className="group relative block w-full aspect-[21/9] rounded-3xl overflow-hidden shadow-2xl">
          <Image 
            src={heroPromo.bannerImage} 
            alt={heroPromo.title} 
            fill 
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent flex items-center p-8 md:p-16">
            <div className="max-w-md space-y-4">
              <Badge className="bg-pink-600 hover:bg-pink-600 text-white border-none px-4 py-1 rounded-full uppercase tracking-widest text-[10px] font-black">
                Featured Offer
              </Badge>
              <h2 className="text-4xl md:text-6xl font-black text-white uppercase leading-[0.9] tracking-tighter">
                {heroPromo.title}
              </h2>
              <p className="text-white/80 font-medium text-lg">
                {heroPromo.discountType === "PERCENT" 
                  ? `Get Minimum ${heroPromo.minDiscount}% OFF on top categories.` 
                  : `Flat ₹${heroPromo.minDiscount} OFF on your favorite brands.`}
              </p>
              <button className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold text-sm uppercase group-hover:bg-pink-600 group-hover:text-white transition-colors">
                Shop The Sale <MoveRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Link>
      </section>

      {/* 2. GRID SECTION (Category/Brand Focus) */}
      <section className="px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-black uppercase tracking-tight">Best of Deals</h3>
          <Link href="/offers" className="text-sm font-bold border-b-2 border-pink-600">View All</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {gridPromos.map((promo) => (
            <Link key={promo.id} href={`/offers/${promo.slug}`} className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-100">
              <Image 
                src={promo.bannerImage} 
                alt={promo.title} 
                fill 
                className="object-cover transition-opacity group-hover:opacity-90"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                <p className="text-white font-black uppercase text-xl leading-none">{promo.title}</p>
                <p className="text-pink-400 font-bold text-sm mt-1">
                  {promo.discountType === "PERCENT" ? `${promo.minDiscount}% OFF` : `₹${promo.minDiscount} OFF`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. SCROLLABLE STRIP (Secondary Banners) */}
      {scrollPromos.length > 0 && (
        <section className="bg-zinc-50 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h3 className="text-lg font-black uppercase tracking-widest text-zinc-400 mb-6 text-center">More Ways To Save</h3>
            <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide no-scrollbar">
              {scrollPromos.map((promo) => (
                <Link 
                  key={promo.id} 
                  href={`/offers/${promo.slug}`} 
                  className="min-w-[280px] md:min-w-[400px] aspect-[16/7] relative rounded-xl overflow-hidden flex-shrink-0"
                >
                  <Image src={promo.bannerImage} alt="" fill className="object-cover" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}