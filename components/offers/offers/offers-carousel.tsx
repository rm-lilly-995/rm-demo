// components/home/offers-carousel.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Tag, ArrowRight } from "lucide-react";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
} from "@/components/ui/carousel";

export default async function OffersCarousel() {
  const activeOffers = await prisma.offer.findMany({
    where: { 
      status: "ACTIVE",
      displayOnHome: true,
      deletedAt: null 
    },
    include: { brand: true },
    orderBy: { displayOrder: 'asc' },
    take: 6,
  });

  if (activeOffers.length === 0) return null;

  return (
    <section className="py-8 md:py-16 bg-slate-50/50">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* --- HEADER --- */}
        <div className="flex items-end justify-between mb-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Tag className="w-3 h-3 text-rose-500 fill-rose-500" />
              <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.2em]">
                Exclusive Savings
              </span>
            </div>
             <div className="space-y-1">
              <h2 className="text-2xl font-light tracking-tight text-slate-900">
                Deals <span className="font-serif"> {` you can't Miss`}</span>
              </h2>
              <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
            </div>
          </div>
          
          <Link 
            href="/offers" 
            className="hidden group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
          >
            More Offers
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* --- CAROUSEL --- */}
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {activeOffers.map((offer) => {
              // Handle potential null values for TypeScript safety
              const banner = offer.bannerImage ?? "/placeholder-offer.png";
              const discountText = offer.discountType === "PERCENT" 
                ? `Up to ${offer.discountValue}% Off`
                : `Flat ₹${offer.discountValue} Off`;

              return (
                <CarouselItem 
                  key={offer.id} 
                  className="pl-4 basis-[85%] md:basis-1/2 lg:basis-1/3"
                >
                  <Link href={`/offer/${offer.slug}`} className="group block relative">
                    <div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-slate-200 shadow-sm transition-all duration-300 group-hover:shadow-md">
                      {/* Banner Image */}
                      <Image
                        src={banner}
                        alt={offer.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 768px) 85vw, 33vw"
                      />
                      
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/20 to-transparent" />

                      {/* Text Content Overlay */}
                      <div className="absolute inset-0 p-6 flex flex-col justify-center text-white">
                        {offer.badgeText && (
                          <span 
                            className="w-fit px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider mb-2"
                            style={{ backgroundColor: offer.badgeColor ?? "#E11D48" }}
                          >
                            {offer.badgeText}
                          </span>
                        )}
                        <p className="text-[10px] font-bold text-rose-300 uppercase tracking-widest mb-1">
                          {offer.brand?.name || "Glowvia Exclusive"}
                        </p>
                        <h3 className="text-xl md:text-2xl font-bold mb-1 leading-tight max-w-[70%]">
                          {offer.title}
                        </h3>
                        <p className="text-sm font-medium opacity-90 line-clamp-1">
                          {discountText}
                        </p>
                      </div>
                    </div>
                  </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
      </div>

      {/* --- OFFERS GRID --- */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 p-4">
        {activeOffers.map((offer) => {
          const banner = offer.bannerImage ?? "/placeholder-offer.png";
          const discountText =
            offer.discountType === "PERCENT"
              ? `Up to ${offer.discountValue}% Off`
              : `Flat ₹${offer.discountValue} Off`;

          return (
            <Link
              key={offer.id}
              href={`/offer/${offer.slug}`}
              className="group block"
            >
              <div className="relative overflow-hidden rounded-2xl bg-slate-100 aspect-[3/2]">
                {/* Banner Image */}
                <Image
                  src={banner}
                  alt={offer.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />

                {/* Bottom gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Badge top-left */}
                {offer.badgeText && (
                  <span
                    className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide text-white"
                    style={{ backgroundColor: offer.badgeColor ?? "#E11D48" }}
                  >
                    {offer.badgeText}
                  </span>
                )}

                {/* Text bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 text-white">
                  <p className="text-[9px] md:text-[10px] font-bold text-rose-300 uppercase tracking-widest mb-0.5">
                    {offer.brand?.name || "Glowvia Exclusive"}
                  </p>
                  <h3 className="text-sm md:text-base font-bold leading-tight line-clamp-2 mb-1">
                    {offer.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold opacity-90">{discountText}</p>
                    <span className="text-[10px] bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                      Shop →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}