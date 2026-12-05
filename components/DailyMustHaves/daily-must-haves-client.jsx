"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from "@/components/ui/carousel";
import { WishlistButtonWrapper } from "../AddToWishlistButton/WishlistButtonWrapper";
import { AddToCartIconButton } from "../AddToCartIcon/AddToCartIconButton";
import { WishlistInitialSync } from "../AddToWishlistButton/WishlistInitialSync";

export default function DailyMustHavesClient({ initialProducts, categories, wishlistIds, sectionPromotions }) {
  const [activeTab, setActiveTab] = useState("all");

  const filteredProducts = useMemo(() => {
    if (activeTab === "all") {
      return initialProducts;
    }

    return initialProducts.filter((product) => product.category?.id === activeTab);
  }, [activeTab, initialProducts]);

  const activePromotions = useMemo(() => {
    if (activeTab === "all") {
      return sectionPromotions.flatMap((entry) => entry.promotions || []);
    }

    return (sectionPromotions.find((entry) => entry.categoryId === activeTab)?.promotions || []);
  }, [activeTab, sectionPromotions]);

  return (
    <section className="py-4 md:py-20 bg-white">
      <WishlistInitialSync serverIds={wishlistIds} />
      
      <div className="lg:max-w-7xl mx-auto px-4">
        {/* --- DYNAMIC HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              Daily <span className="font-serif">Essentials</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>

          {/* Scrollable Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar p-1">
            <button
              onClick={() => setActiveTab("all")}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                activeTab === "all" 
                ? "bg-slate-900 text-white shadow-md scale-105" 
                : "bg-slate-50 text-slate-400 hover:bg-slate-100"
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeTab === cat.id 
                  ? "bg-indigo-600 text-white shadow-md scale-105" 
                  : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {activePromotions.length > 0 && (
          <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
            {activePromotions.map((promotion) => (
              <Link
                key={promotion.id}
                href={`/offers/${promotion.slug}`}
                className="group relative min-w-[260px] max-w-[260px] overflow-hidden rounded-[24px] border border-zinc-200 bg-zinc-50"
              >
                <div className="relative h-36 w-full">
                  <Image
                    src={promotion.bannerImage || "/placeholder.png"}
                    alt={promotion.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </div>
                <div className="p-4">
                  <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-500">
                    {promotion.discountType === "PERCENT"
                      ? `Min. ${promotion.minDiscount}% OFF`
                      : `Flat ₹${promotion.minDiscount} OFF`}
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 line-clamp-2">{promotion.title}</h3>
                  <div className="mt-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500">
                    View offer
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* --- COMPACT PRODUCT CAROUSEL --- */}
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-3 md:-ml-4">
            {filteredProducts.map((product) => {
              const discount = product.originalPrice 
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              const popularityLabel =
                product._count?.wishlistedBy > 0 || product._count?.orderItems > 0
                  ? product._count?.wishlistedBy >= product._count?.orderItems
                    ? "Most Wishlisted"
                    : "Most Ordered"
                  : product.salesCount > 0
                    ? "Best Seller"
                    : "Daily Use";

              return (
                <CarouselItem 
                  key={product.id} 
                  className="pl-3 basis-[44%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-[14.28%]"
                >
                  <div className="group relative flex flex-col gap-2 transition-opacity duration-300 border-1 rounded-2xl p-1">
                    
                    {/* Image Area */}
                    <div className="relative aspect-4/4 overflow-hidden rounded-2xl bg-[#F9F9F9] border border-transparent group-hover:border-slate-100 transition-colors">
                      <Link href={`/product/${product.id}`} className="block h-full w-full">
                        <Image
                          src={product.image || "/placeholder.png"}
                          alt={product.name}
                          fill
                          className="object-contain transition-transform duration-500 group-hover:scale-110"
                          sizes="(max-width: 768px) 44vw, 15vw"
                        />
                      </Link>

                      {/* Floating Badges */}
                      <div className="absolute top-2 left-2 flex flex-col gap-1">
                        {discount > 0 && (
                          <span className="bg-rose-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-sm shadow-sm">
                            -{discount}%
                          </span>
                        )}
                        <span className="bg-white/90 text-[8px] font-black px-1.5 py-0.5 rounded-sm shadow-sm text-slate-700 uppercase tracking-wider">
                          {popularityLabel}
                        </span>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col gap-1 px-1">
                      <div className="flex items-center justify-between opacity-70">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter truncate max-w-[70%]">
                          {product.brand?.name || 'Glowvia'}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <Star className="w-2 h-2 fill-amber-400 text-amber-400" />
                          <span className="text-[9px] font-black text-slate-800">{product.rating || '4.5'}</span>
                        </div>
                      </div>

                      <Link href={`/product/${product.id}`}>
                        <h3 className="text-[11px] font-medium text-slate-800 line-clamp-2 leading-snug h-8">
                          {product.name}
                        </h3>
                      </Link>

                      <div className="flex items-center justify-between mt-1">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900 leading-none">
                            ₹{product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && (
                            <span className="text-[9px] text-slate-400 line-through">
                              ₹{product.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                        </div>
                        {/* Action Buttons */}
                        <div className="flex items-center gap-1.5">
                          <WishlistButtonWrapper 
                            productId={product.id} 
                            variant="floating" 
                          />
                          <AddToCartIconButton productId={product.id} />
                        </div>
                      
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">No products found in this category</p>
          </div>
        )}
      </div>
    </section>
  );
}