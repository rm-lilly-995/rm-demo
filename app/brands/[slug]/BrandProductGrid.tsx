"use client";

import Image from "next/image";
import Link from "next/link";
import { Product } from "@prisma/client";
import { Star } from "lucide-react";
import { WishlistButtonWrapper } from "@/components/AddToWishlistButton/WishlistButtonWrapper";
import { AddToCartIconButton } from "@/components/AddToCartIcon/AddToCartIconButton";

export default function BrandProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => {
        const productWithExtras = product as Product & {
          image?: string | null;
          images?: unknown;
          brand?: { name?: string | null } | null;
        };

        const imageSrc =
          productWithExtras.image ||
          (Array.isArray(productWithExtras.images)
            ? productWithExtras.images[0] ?? "/placeholder.png"
            : "/placeholder.png");

        const discount = product.originalPrice
          ? Math.round(
              ((Number(product.originalPrice) - Number(product.price)) /
                Number(product.originalPrice)) *
                100,
            )
          : 0;

        const brandName = productWithExtras.brand?.name ?? "Brand";

        return (
          <div key={product.id} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-100 bg-white transition-all duration-700 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)]">
            <Link
              href={`/product/${product.id}`}
              className="relative aspect-square overflow-hidden bg-[#f8f8f8]"
            >
              <Image
                src={imageSrc || "/placeholder.png"}
                alt={product.name}
                fill
                className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 20vw"
              />

              {discount > 0 && (
                <div className="absolute left-2 top-2 rounded-md bg-slate-900 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
                  -{discount}%
                </div>
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-[9px] font-bold uppercase tracking-tight text-slate-600">
                    {brandName}
                  </span>
                  <div className="flex items-center gap-0.5 text-slate-600">
                    <Star className="h-2.5 w-2.5 fill-slate-900" />
                    <span className="text-[9px] font-bold">{product.rating}</span>
                  </div>
                </div>

                <Link href={`/product/${product.id}`}>
                  <h3 className="min-h-14 overflow-hidden text-[11px] font-medium leading-tight text-slate-800 line-clamp-2">
                    {product.name}
                  </h3>
                </Link>

                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </span>
                  {product.originalPrice && (
                    <span className="text-[9px] text-red-400 line-through">
                      ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <WishlistButtonWrapper productId={product.id} variant="floating" />
                <AddToCartIconButton productId={product.id} className="w-full" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}