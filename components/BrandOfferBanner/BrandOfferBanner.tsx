// components/home/top-brands-carousel.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MoveRight, Sparkles } from "lucide-react";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from "@/components/ui/carousel";

export default async function TopBrandsCarousel() {
  const brands = await prisma.brand.findMany({
    where: { NOT: { offerText: null } },
    take: 14,
  });

  const formatPath = (path: string | null) => {
    if (!path) return "/placeholder-logo.png";
    return path.startsWith("http") || path.startsWith("/") ? path : `/${path}`;
  };

  const pairedBrands = [];
  for (let i = 0; i < brands.length; i += 2) {
    pairedBrands.push(brands.slice(i, i + 2));
  }

  return (
    <section className="mx-auto w-full py-4 md:py-24 overflow-hidden">
      <div className="lg:max-w-7xl mx-auto px-4">
        
        {/* --- DYNAMIC HEADER --- */}
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              Shop by <span className="font-serif">Brands</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>
          
        <Link 
          href="/brands" 
          className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors">
          Explore more
          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
        </Link>
        </div>

        {/* --- 2.5 PEEK CAROUSEL --- */}
        <Carousel 
          opts={{ align: "start", dragFree: true }} 
          className="w-full relative"
        >
          <CarouselContent className="-ml-3 md:-ml-6">
            {pairedBrands.map((pair, idx) => (
              <CarouselItem 
                key={idx} 
                className="pl-3 md:pl-6 basis-[45%] sm:basis-[33%] lg:basis-[28.5%]"
              >
                <div className="flex flex-col gap-3 md:gap-6">
                  {pair.map((brand) => (
                    <Link 
                      key={brand.id} 
                      href={`/brands/${brand.id}`} 
                      className="group relative flex flex-col items-center justify-center aspect-video md:aspect-square rounded-[2rem] md:rounded-[3rem] bg-white/40 backdrop-blur-sm border border-white/50 transition-all duration-700 overflow-hidden"
                    >
                      {/* --- RADIAL GRADIENT HALO (#ffffff to transparent) --- */}
                      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,#ffffff_0%,transparent_75%)] opacity-80 group-hover:scale-150 transition-transform duration-1000" />

                      {/* Brand Initial Decoration */}
                      <span className="absolute inset-0 flex items-center justify-center text-[70px] md:text-[130px] font-serif italic text-white/50 pointer-events-none select-none z-0">
                        {brand.name.charAt(0)}
                      </span>

                      {/* Brand Logo - Fixed & Bold */}
                      <div className="relative z-10 w-26 h-26 md:w-32 md:h-32 transition-all duration-700 group-hover:scale-110">
                        <Image
                          src={formatPath(brand.logo)}
                          alt={brand.name}
                          fill
                          className="object-contain drop-shadow-sm"
                        />
                      </div>

                      {/* BOLD Permanent Name */}
                      <div className="absolute bottom-4 left-0 w-full px-4 text-center z-10">
                        <p className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.25em] text-slate-900">
                          {brand.name}
                        </p>
                      </div>

                      {/* Distinctive Offer Badge */}
                      <div className="absolute top-4 left-4 z-20">
                        <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-white bg-purple-600 px-3 py-1 rounded-full shadow-lg shadow-purple-200">
                          {brand.offerText}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  );
}