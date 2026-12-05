// components/home/best-sellers-carousel.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Star, ArrowRight, Sparkles } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { WishlistButtonWrapper } from "../AddToWishlistButton/WishlistButtonWrapper";
import { auth } from "@/lib/auth";
import { WishlistInitialSync } from "../AddToWishlistButton/WishlistInitialSync";
import { AddToCartIconButton } from "../AddToCartIcon/AddToCartIconButton";
import { sortProductsForHomepage } from "@/lib/homepage-content";

export default async function BestSellersCarousel() {
  const [promotions, products] = await Promise.all([
    prisma.promotion.findMany({
      where: { isActive: true },
      select: { categoryIds: true, brandIds: true },
    }),
    prisma.product.findMany({
      where: { rating: { gte: 4.0 } },
      include: {
        brand: true,
        category: true,
        _count: { select: { wishlistedBy: true } },
      },
      take: 40,
      orderBy: { rating: "desc" },
    }),
  ]);

  const promotedCategoryIds = new Set(promotions.flatMap((promotion) => promotion.categoryIds));
  const promotedBrandIds = new Set(promotions.flatMap((promotion) => promotion.brandIds));
  const rankedProducts = sortProductsForHomepage(products, {
    promotedCategoryIds,
    promotedBrandIds,
  });
  const featuredProducts = rankedProducts.slice(0, 10);

  if (featuredProducts.length === 0) return null;

  let wishlistIds: string[] = [];
  const session = await auth();

  if (session?.user?.id) {
    const items = await prisma.wishlist.findMany({
      where: { userId: session.user.id },
      select: { productId: true },
    });
    wishlistIds = items.map((i) => i.productId);
  }

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="lg:max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              Most <span className="font-serif">Loved Picks</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>

          <Link
            href="/shop?sort=rating"
            className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
          >
            Explore all
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <WishlistInitialSync serverIds={wishlistIds} />

        <Carousel opts={{ align: "start", dragFree: true }} className="w-full relative">
          <CarouselContent className="-ml-3">
            {featuredProducts.map((product, index) => {
              const isPromoted = promotedCategoryIds.has(product.categoryId) || promotedBrandIds.has(product.brandId);

              return (
                <CarouselItem
                  key={product.id}
                  className="pl-3 basis-[40%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-[12.5%]"
                >
                  <div className="flex flex-col gap-3 group/card h-full">
                    <div className="relative aspect-2/3 w-full overflow-hidden rounded-2xl bg-[#FBFBFA] transition-all duration-500 group-hover/card:shadow-sm border border-slate-50">
                      <Link href={`/product/${product.id}`} className="block h-full">
                        <Image
                          src={product.image || "/placeholder.png"}
                          alt={product.name}
                          fill
                          className="object-contain p-4 transition-transform duration-700 group-hover/card:scale-105"
                          sizes="(max-width: 768px) 40vw, 15vw"
                        />
                      </Link>

                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <div className="bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-sm shadow-sm flex items-center gap-0.5">
                          <span className="text-[7px] font-black text-rose-400/60 uppercase">No</span>
                          <span className="text-[10px] font-bold text-rose-600">0{index + 1}</span>
                        </div>
                        {isPromoted && (
                          <div className="flex items-center gap-1 rounded-full bg-rose-500/90 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.2em] text-white shadow-sm">
                            <Sparkles className="h-2.5 w-2.5" />
                            Promoted
                          </div>
                        )}
                      </div>

                      <div className="absolute top-2 right-2 h-7 w-7 opacity-0 md:group-hover/card:opacity-100 transition-opacity">
                        <WishlistButtonWrapper
                          productId={product.id}
                          variant="floating"
                          className="scale-75 origin-top-right"
                        />
                      </div>
                    </div>

                    <div className="px-1 space-y-1 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">
                          {product.brand?.name}
                        </p>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <Star className="w-2 h-2 fill-amber-400 text-amber-400" />
                          <span className="text-[9px] font-medium text-slate-600">{product.rating}</span>
                        </div>
                      </div>

                      <h3 className="text-[11px] font-medium text-slate-800 line-clamp-1 leading-tight group-hover/card:text-rose-500 transition-colors">
                        {product.name}
                      </h3>

                      <div className="flex items-baseline gap-1.5 pt-0.5 mt-auto">
                        <span className="text-sm font-black text-slate-900">
                          ₹{product.price.toLocaleString()}
                        </span>
                        {isPromoted ? (
                          <span className="text-[8px] font-black text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-sm">Promoted</span>
                        ) : product.rating >= 4.8 ? (
                          <span className="text-[8px] font-black text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-sm">Top Rated</span>
                        ) : null}
                      </div>
                    </div>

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
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  );
}