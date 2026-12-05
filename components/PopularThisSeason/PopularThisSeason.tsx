// components/home/popular-this-season.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";

export default async function PopularThisSeason() {
  const brands = await prisma.brand.findMany({
    take: 6,
  });

  const formatPath = (path: string | null) => {
    if (!path) return "/images/uploads/populer/1.png";
    return path.startsWith("http") || path.startsWith("/") ? path : `/${path}`;
  };

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto">
        
        {/* --- REFINED HEADER: MORE AIR --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 px-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-purple-600 font-bold text-[10px] uppercase tracking-[0.5em]">
              <div className="h-px w-8 bg-purple-200" />
              Seasonal Edit
            </div>
            <h2 className="text-5xl md:text-8xl font-extralight tracking-tighter text-slate-900 leading-[0.85]">
              Popular <br />
              <span className="font-serif italic text-purple-500/60">This Season</span>
            </h2>
          </div>
          
          <Link href="/shop" className="group flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 border-b border-slate-200 pb-2 hover:border-purple-400 transition-all">
            Explore All <MoveRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
          </Link>
        </div>

        {/* --- MODERN GRID: STAGGERED EFFECT --- */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-20 md:gap-x-12 md:gap-y-32">
          {brands.map((brand, index) => (
            <Link 
              href={`/brands/${brand.id}`} 
              key={brand.id} 
              // This logic creates a "staggered" look on desktop for visual interest
              className={`group flex flex-col relative transition-all duration-1000 ${
                index % 3 === 1 ? "md:translate-y-16" : ""
              }`}
            >
              {/* Image Frame: Larger Rounding & Deeper Shadow */}
              <div className="relative aspect-3/4 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden mb-8 bg-white transition-all duration-700 group-hover:shadow-[0_40px_80px_-20px_rgba(168,85,247,0.25)]">
                <Image
                  src={formatPath(brand.offerImage)}
                  alt={brand.name}
                  fill
                  className="object-cover transition-transform duration-1000 cubic-bezier(0.16, 1, 0.3, 1) group-hover:scale-105"
                />
                
                {/* Brand Identity Overlay: Sophisticated Glass */}
                <div className="absolute top-6 left-6 md:top-8 md:left-8">
                  <div className="bg-white/30 backdrop-blur-xl border border-white/40 px-4 py-2 rounded-2xl">
                    <span className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em] text-slate-900">
                      {brand.name}
                    </span>
                  </div>
                </div>

                {/* Floating "Peek" Offer: High Contrast */}
                {brand.offerText && (
                  <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 overflow-hidden rounded-full">
                    <div className="bg-white px-5 py-2 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out shadow-xl">
                       <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 italic">
                        {brand.offerText}
                       </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Text Footer: Airy & Minimalist */}
              <div className="space-y-3 px-4">
                <div className="overflow-hidden">
                  <h3 className="text-xl md:text-2xl font-extralight text-slate-900 tracking-tighter leading-tight group-hover:text-purple-600 transition-colors">
                    {brand.name} <span className="font-serif italic text-slate-300 group-hover:text-purple-200">Exclusive</span>
                  </h3>
                </div>
                <div className="h-px w-full bg-slate-100 group-hover:bg-purple-100 transition-colors" />
                <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
                  Shop Curated Selection
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}