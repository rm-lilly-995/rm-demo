// components/home/new-arrivals.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { WishlistButtonWrapper } from "../AddToWishlistButton/WishlistButtonWrapper";
import { AddToCartIconButton } from "../AddToCartIcon/AddToCartIconButton";

const RECENT_PRODUCTS_CUTOFF = new Date(Date.UTC(2025, 0, 1));

export default async function NewArrivalProducts() {
  const candidateProducts = await prisma.product.findMany({
    where: {
      OR: [
        { isNew: true },
        { createdAt: { gte: RECENT_PRODUCTS_CUTOFF } },
      ],
    },
    include: { brand: true, category: true },
    take: 60,
    orderBy: [
      { salesCount: 'desc' },
      { rating: 'desc' },
      { createdAt: 'desc' },
    ],
  });

  const selectedProducts: typeof candidateProducts = [];
  const seenCategoryIds = new Set<string>();
  const seenBrandIds = new Set<string>();

  for (const product of candidateProducts) {
    const isNewCategory = !seenCategoryIds.has(product.categoryId);
    const isNewBrand = !seenBrandIds.has(product.brandId);

    if (isNewCategory || isNewBrand) {
      selectedProducts.push(product);
      seenCategoryIds.add(product.categoryId);
      seenBrandIds.add(product.brandId);
    }

    if (selectedProducts.length >= 10) break;
  }

  const newProducts = selectedProducts.length > 0 ? selectedProducts : candidateProducts.slice(0, 10);

  if (newProducts.length === 0) return null;

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="lg:max-w-7xl mx-auto px-4">
        
        {/* --- COMPACT HEADER --- */}
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              New <span className="font-serif">Arrivals</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>
          
          <Link 
            href="/shop" 
            className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
          >
            Explore more
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* --- PRODUCT CAROUSEL --- */}
         <Carousel
          opts={{ 
            align: "start",
            dragFree: true // Allows for smoother "flick" scrolling on mobile
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4 md:-ml-6">
            {newProducts.map((product) => {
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
                      className="relative aspect-4/4 overflow-hidden rounded-2xl bg-[#f8f8f8]"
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
    </section>
  );
}