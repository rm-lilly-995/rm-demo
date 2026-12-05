"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product, Brand } from "@prisma/client";
import { cn } from "@/lib/utils";
import AddToCartButton from "@/components/AddToCartButton/AddToCartButton";
import { WishlistButtonWrapper } from "@/components/AddToWishlistButton/WishlistButtonWrapper";

// Define the type to include the Brand relation
type ProductWithBrand = Product & {
  brand: Brand;
};

interface ProductCardProps {
  product: ProductWithBrand;
  offerBadge?: string;
  offerBadgeColor?: string;
  className?: string;
}

export default function ProductCard({
  product,
  offerBadge,
  offerBadgeColor,
  className,
}: ProductCardProps) {
  const discountPercentage =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  return (
    <div
      className={cn(
        "group/card flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-zinc-100 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-100 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)]",
        className
      )}
    >
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-4/5 overflow-hidden bg-linear-to-b from-rose-50/80 via-white to-white p-4">
          <Image
            src={product.image || "/placeholder-product.png"}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-contain p-2 transition-transform duration-500 group-hover/card:scale-105"
          />

          {product.isNew && (
            <span className="absolute top-3 left-3 z-10 rounded-full bg-slate-900 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-sm">
              NEW
            </span>
          )}

          {discountPercentage > 0 && !offerBadge && (
            <span className="absolute top-3 right-3 z-10 rounded-full bg-rose-600 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-sm">
              -{discountPercentage}%
            </span>
          )}

          {offerBadge && (
            <span
              className="absolute top-3 right-3 z-10 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-sm"
              style={{ backgroundColor: offerBadgeColor || "#E11D48" }}
            >
              {offerBadge}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-3">
        <Link href={`/product/${product.id}`} className="space-y-1">
          <span className="block text-[10px] font-black uppercase tracking-[0.22em] text-rose-500">
            {product.brand?.name || "Brand"}
          </span>

          <h3 className="line-clamp-2 text-sm font-medium leading-tight text-zinc-800 transition-colors group-hover/card:text-rose-600">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-black text-zinc-900">
            ₹{product.price?.toFixed(2)}
          </span>

          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-zinc-400 line-through">
              ₹{product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <WishlistButtonWrapper
            productId={product.id}
            variant="minimal"
            className="shrink-0"
          />
          <AddToCartButton productId={product.id} />
        </div>
      </div>
    </div>
  );
}