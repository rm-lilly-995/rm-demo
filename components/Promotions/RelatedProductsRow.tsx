"use client";

import Image from "next/image";
import Link from "next/link";
import { WishlistButtonWrapper } from "@/components/AddToWishlistButton/WishlistButtonWrapper";
import { AddToCartIconButton } from "@/components/AddToCartIcon/AddToCartIconButton";
import { Star } from "lucide-react";

export interface RelatedProductsRowProps {
  title: string;
  subtitle: string;
  products: Array<{
    id: string;
    name: string;
    image: string | null;
    price: number;
    originalPrice?: number | null;
    rating?: number | null;
    brand?: { name: string | null } | null;
  }>;
}

export default function RelatedProductsRow({ title, subtitle, products }: RelatedProductsRowProps) {
  if (products.length === 0) return null;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{subtitle}</p>
          <h4 className="text-lg font-semibold text-slate-900">{title}</h4>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar scroll-smooth">
        {products.map((product) => (
          <div key={product.id} className="shrink-0 grow-0 basis-[40%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-[12.5%]">
            <Link href={`/product/${product.id}`} className="block">
            <div className="group overflow-hidden rounded-xl border border-transparent bg-white shadow-[0_18px_60px_rgba(15,23,42,0.06)] transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-2xl">
              <Link href={`/product/${product.id}`} className="relative block overflow-hidden bg-slate-50">
                <div className="relative aspect-2/2 overflow-hidden bg-[#faf7f8]">
                  <Image
                    src={product.image || "/placeholder.png"}
                    alt={product.name}
                    fill
                    className="object-contain transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 40vw, 20vw"
                  />
                </div>
              </Link>

          <div className="p-3 pb-0">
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
              <div className="p-3">
                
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
            </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
