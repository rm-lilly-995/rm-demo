// components/home/deal-of-the-day.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { DealTimer } from "./deal-timer";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
} from "@/components/ui/carousel";
import { WishlistButtonWrapper } from "../AddToWishlistButton/WishlistButtonWrapper";
import { AddToCartIconButton } from "../AddToCartIcon/AddToCartIconButton";

export default async function DealOfTheDay() {
  const now = new Date();
  const dealProducts = await prisma.product.findMany({
    where: { 
      isDealOfTheDay: true,
      dealExpires: { gt: now }
    },
    include: { brand: true },
    take: 8,
    orderBy: { rating: 'desc' },
  });

  if (dealProducts.length === 0) return null;

  const expiry = new Date();
  expiry.setHours(23, 59, 59, 999);

  return (
    <section className="py-4 md:py-20 bg-[radial-gradient(circle_at_top_left,rgba(201,168,104,0.12),transparent_55%)]">
      <div className="container mx-auto px-4 md:px-6">
        <div className="overflow-hidden rounded-[2rem] border border-[rgba(160,42,60,0.12)] bg-white/90 p-6 shadow-[0_24px_80px_rgba(43,20,32,0.06)]">
        
        {/* --- HEADER: Mobile Optimized --- */}
        <div className="flex flex-col gap-4 mb-8 md:flex-row md:items-end justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.2em]">Live Deals</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Flash Deals
            </h2>
          </div>

          <div className="inline-flex items-center gap-3 rounded-3xl border border-[rgba(160,42,60,0.14)] bg-[rgba(160,42,60,0.06)] px-4 py-3 shadow-sm w-fit">
            <div className="text-(--gv-ink) font-mono text-sm font-bold">
              <DealTimer expiryDate={expiry} />
            </div>
          </div>
        </div>

        {/* --- MOBILE-FRIENDLY CAROUSEL --- */}
        <Carousel
          opts={{ 
            align: "start",
            dragFree: true // Allows for smoother "flick" scrolling on mobile
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4 md:-ml-6">
            {dealProducts.map((product) => {
              const discount = product.originalPrice 
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <CarouselItem 
                  key={product.id} 
                  // Mobile: basis-[40%] results in 2.5 items (100 / 40 = 2.5)
                  // Tablet: basis-1/3 (3 items); Desktop: basis-1/4 or 1/6 for smaller cards
                  className="pl-3 basis-[40%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-[12.5%]"
                >
                  <div className="group relative flex flex-col gap-1.5">
                    {/* 1. Smaller Image Area with fixed Aspect Ratio */}
                    <Link 
                      href={`/product/${product.id}`} 
                      className="relative aspect-4/5 overflow-hidden rounded-2xl bg-[#f8f8f8]"
                    >
                      <Image
                        src={product.image || "/placeholder.png"}
                        alt={product.name}
                        fill
                        className="object-contain p-3 transition-transform duration-500 group-active:scale-95"
                        sizes="(max-width: 768px) 40vw, 15vw"
                      />
                      
                      {/* Smaller Discount Badge */}
                      {discount > 0 && (
                        <div className="absolute top-2 left-2 bg-slate-900 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md">
                          -{discount}%
                        </div>
                      )}
                    </Link>
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[rgba(43,20,32,0.28)] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <div className="">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-bold text-slate-600 uppercase tracking-tight truncate ">
                            {product.brand?.name}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <Star className="w-2 h-2 fill-slate-900" />
                            <span className="text-[9px] font-bold">{product.rating}</span>
                          </div>
                        </div>
                      </div>
                    {/* 2. Compressed Product Details */}
                    <div className="flex flex-col px-0.5 justify-between">
                      <Link href={`/product/${product.id}`}>
                        <h3 className="text-[11px] font-medium font-sans text-slate-800 line-clamp-1 leading-tight">
                          {product.name}
                        </h3>
                      </Link>

                      {/* 3. Price & Action Area */}
                      <div className="flex flex-col mt-0.5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-medium text-slate-800">
                            ₹{product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && (
                            <span className="text-[9px] text-red-400 line-through">
                              ₹{product.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {/* Action Buttons: Compressed for small cards */}
                        <div className="flex items-center gap-1.5 mt-2 justify-end-safe">
                          <div className="">
                            <WishlistButtonWrapper 
                              productId={product.id} 
                              variant="floating" 
                            />
                          </div>
                          <div className="">
                            <AddToCartIconButton productId={product.id} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
        </div>
      </div>
    </section>
  );
}