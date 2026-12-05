// components/home/top-rated-section.tsx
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

export default async function TopRatedSection() {
  const products = await prisma.product.findMany({
    where: { rating: { gte: 4.5 } },
    take: 10,
    include: { brand: true },
    orderBy: { rating: "desc" },
  });

  if (products.length === 0) return null;

  return (
    <section className="py-4 md:py-20 bg-[radial-gradient(circle_at_top_right,rgba(201,168,104,0.12),transparent_55%)]">
      <div className="lg:max-w-7xl mx-auto px-4">
        <div className="overflow-hidden rounded-[2rem] border border-[rgba(160,42,60,0.12)] bg-white/95 p-6 shadow-[0_24px_80px_rgba(43,20,32,0.06)]">
          <div className="flex flex-col gap-4 mb-8 md:flex-row md:items-end md:justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-light tracking-tight text-(--gv-ink)">
                Best <span className="font-serif italic text-[rgba(74,59,63,0.6)]">Sellings</span>
              </h2>
              <div className="h-0.5 w-8 bg-(--gv-lacquer) rounded-full" />
            </div>

            <Link
              href="/shop?sort=rating"
              className="group inline-flex items-center gap-2 rounded-full border border-[rgba(160,42,60,0.14)] bg-[rgba(160,42,60,0.08)] px-4 py-3 text-[10px] font-black uppercase tracking-[0.28em] text-(--gv-ink) transition duration-200 hover:border-(--gv-lacquer) hover:bg-[rgba(160,42,60,0.14)] hover:text-(--gv-lacquer)"
            >
              Explore more
              <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <p className="max-w-2xl text-sm font-medium text-(--gv-muted) mb-6">
            Curated top-rated cosmetics with elevated product cards, golden highlights, and a soft glow that feels premium.
          </p>

          <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
            <CarouselContent className="-ml-3 md:-ml-4">
              {products.map((product) => {
                const discount = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;

                return (
                  <CarouselItem
                    key={product.id}
                    className="pl-3 basis-[42%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-[12.5%]"
                  >
                    <div className="group relative flex flex-col gap-1.5 rounded-[1.8rem] border border-[rgba(160,42,60,0.08)] bg-[rgba(247,239,230,0.85)] p-3 shadow-[0_16px_40px_rgba(43,20,32,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(43,20,32,0.12)]">
                      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-[#f8f8f8]">
                        <Link href={`/product/${product.id}`} className="block h-full w-full">
                          <Image
                            src={product.image || "/placeholder.png"}
                            alt={product.name}
                            fill
                            className="object-contain p-3 transition-transform duration-500 group-hover:scale-105 group-active:scale-95"
                            sizes="(max-width: 768px) 40vw, 15vw"
                          />
                        </Link>

                        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/5 via-30% to-transparent pointer-events-none" />

                        <div className="absolute bottom-2 left-2 flex flex-col pointer-events-none">
                          <span className="text-[8px] font-black text-white/90 uppercase tracking-tighter truncate w-24">
                            {product.brand?.name}
                          </span>
                        </div>

                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          {discount > 0 && (
                            <div className="bg-(--gv-ink) text-(--gv-vellum) text-[8px] font-black px-1.5 py-0.5 rounded-md">
                              -{discount}%
                            </div>
                          )}
                        </div>

                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-md px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                          <Star className="w-2 h-2 fill-[#C9A868] text-[#C9A868]" />
                          <span className="text-[9px] font-black text-(--gv-ink)">{product.rating}</span>
                        </div>
                      </div>

                      <div className="flex flex-col px-0.5">
                        <Link href={`/product/${product.id}`}>
                          <h3 className="text-[11px] font-medium text-(--gv-ink) line-clamp-1 leading-tight transition-colors duration-200 group-hover:text-(--gv-lacquer)">
                            {product.name}
                          </h3>
                        </Link>

                        <div className="flex items-center justify-between mt-1 gap-2">
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-bold text-(--gv-ink) leading-none">
                              ₹{product.price.toLocaleString()}
                            </span>
                            {product.originalPrice && (
                              <span className="text-[9px] text-(--gv-lacquer) line-through">
                                ₹{product.originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <WishlistButtonWrapper productId={product.id} variant="floating" />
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
      </div>
    </section>
  );
}