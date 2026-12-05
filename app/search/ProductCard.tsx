"use client"

import Image from "next/image";
import type { Product, Brand } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ShoppingBag, Heart, Star } from "lucide-react";

type ProductWithBrand = Product & {
  brand: Brand;
  _count?: {
    reviews: number;
  };
};

interface ProductCardProps {
  product: ProductWithBrand;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const discountPercentage = product.originalPrice > product.price 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  return (
    <div className={cn(
      "group relative flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-zinc-100 transition-all",
      "hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)]",
      className
    )}>
      {/* 1. Image Section */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-zinc-50">
        <Image
          src={product.image || "/placeholder-product.png"}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button className="absolute top-2 right-2 z-10 p-2 bg-white/90 backdrop-blur-md rounded-full text-zinc-400 hover:text-pink-500 transition-colors shadow-sm active:scale-90">
          <Heart className="w-4 h-4" />
        </button>
        {discountPercentage > 0 && (
          <div className="absolute top-2 left-2 bg-pink-600 text-white text-[9px] font-black px-2 py-0.5 rounded-md shadow-sm">
            -{discountPercentage}%
          </div>
        )}
      </div>

      {/* 2. Content Section */}
      <div className="flex flex-col p-3 flex-1">
        <span className="text-[10px] text-pink-600 font-bold uppercase tracking-widest mb-1">
          {product.brand.name}
        </span>
        
        <h3 className="text-sm font-semibold text-zinc-800 leading-tight mb-1 h-8 line-clamp-2 overflow-hidden">
          {product.name}
        </h3>

        {/* --- RATING & REVIEWS SECTION --- */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center">
            {/* Generates stars based on rating */}
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={cn(
                  "w-3 h-3", 
                  i < Math.floor(product.rating ?? 0) 
                    ? "fill-amber-400 text-amber-400" 
                    : "text-zinc-200"
                )} 
              />
            ))}
          </div>
          <span className="text-[11px] font-bold text-zinc-900">
            {(product.rating ?? 0).toFixed(1)}
          </span>
          {/* Review Count Display */}
          <span className="text-[10px] text-zinc-400 font-medium">
            ({product._count?.reviews ?? 0})
          </span>
        </div>
        
        {/* 3. Bottom Section */}
        <div className="flex items-end justify-between mt-auto">
          <div className="flex flex-col">
            {product.originalPrice > product.price && (
              <span className="text-[10px] text-zinc-400 line-through">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-base font-black text-zinc-900 leading-none">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
          </div>

          <button className="flex items-center justify-center w-9 h-9 bg-zinc-900 text-white rounded-xl hover:bg-pink-600 transition-all active:scale-95 shadow-md shadow-zinc-100">
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}