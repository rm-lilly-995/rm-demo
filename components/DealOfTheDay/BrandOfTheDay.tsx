// components/home/brand-deals.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Zap, ArrowRight, BadgeCheck } from "lucide-react";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from "@/components/ui/carousel";

export default async function BrandOfTheDay() {
  const brands = await prisma.brand.findMany({
    where: { 
      offerText: { not: null }
    },
    take: 10,
  });

  if (brands.length === 0) return null;

  return (
    <section className="mx-auto max-w-[95%] lg:max-w-7xl px-4 py-10">
      {/* --- Section Header --- */}
      <div className="flex items-end justify-between mb-8 px-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-600 font-bold uppercase tracking-[0.2em] text-[10px]">
            <Zap className="w-3.5 h-3.5 fill-indigo-600 animate-pulse" />
            Top Brands
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase text-slate-900 tracking-tighter">
            Brand <span className="text-indigo-600">Spotlight</span>
          </h2>
        </div>
        
        <Link 
          href="/brands" 
          className="hidden md:flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          View All Brands <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* --- Brand Carousel --- */}
      <Carousel
        opts={{ align: "start", loop: false, dragFree: true }}
        className="w-full relative group"
      >
        <CarouselContent className="-ml-4">
          {brands.map((brand) => (
            <CarouselItem 
              key={brand.id} 
              // 80% basis for the "peek" effect on mobile
              className="pl-4 basis-[80%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
            >
              <Link href={`/shop?brand=${brand.id}`} className="block h-full group/card">
                <div className="relative flex flex-col h-full bg-indigo-400/20 rounded-[2rem] p-3 border-2 border-slate-50 transition-all duration-500 hover:border-indigo-100 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]">
                  
                  {/* Image Wrapper: Brands look better with a slight background tint */}
                  <div className="relative aspect-[16/10] w-full bg-slate-50 rounded-[1.5rem] overflow-hidden mb-4">
                    <Image
                      src={brand.offerImage || "/placeholder.png"}
                      alt={brand.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover/card:scale-110"
                      sizes="(max-width: 768px) 80vw, 33vw"
                    />
                    
                    {/* The "Deal" Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-80" />
                    
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-3 py-2 rounded-xl text-center">
                        <p className="text-[10px] uppercase font-bold tracking-widest leading-none mb-1 opacity-80">Special Offer</p>
                        <p className="text-sm font-black uppercase italic leading-none">{brand.offerText}</p>
                      </div>
                    </div>
                  </div>

                  {/* Brand Branding */}
                  <div className="flex items-center justify-between px-2 pb-2">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-black text-slate-800 uppercase truncate max-w-[120px]">
                          {brand.name}
                        </span>
                        <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-50" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{brand.offerText}</span>
                    </div>

                    <div className="h-9 w-9 rounded-full bg-slate-900 text-white flex items-center justify-center transition-all duration-300 group-hover/card:bg-indigo-600 group-hover/card:rotate-[-12deg]">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation - Better placement for Brand UI */}
        <div className="hidden md:block">
          <CarouselPrevious className="-left-4 bg-white shadow-xl border-none h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CarouselNext className="-right-4 bg-white shadow-xl border-none h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </Carousel>
    </section>
  );
}