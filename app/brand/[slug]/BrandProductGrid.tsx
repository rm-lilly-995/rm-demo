"use client";

import Image from "next/image";
import Link from "next/link";
import { Product } from "@prisma/client";
import { Star } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton/AddToCartButton";

export default function BrandProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16">
      {products.map((product) => (
        <div key={product.id} className="group relative flex flex-col">
          {/* Visual Container */}
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-white rounded-xl border border-zinc-100 transition-all duration-700 group-hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)]">
            <Link href={`/product/${product.id}`} className="block h-full w-full">
              <Image
                src={Array.isArray(product.images) && product.images.length > 0 
                  ? (product.images[0] as string) 
                  : "/placeholder.png"}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-[1.5s] group-hover:scale-110"
              />
            </Link>
          </div>
            

          {/* Typography Details */}
          <div className="mt-6 flex flex-col items-center text-center space-y-2">
            <Link href={`/product/${product.id}`}>
              <h3 className="text-[11px] uppercase tracking-[0.12em] font-medium text-zinc-800 line-clamp-1 px-2 leading-relaxed">
                {product.name}
              </h3>
            </Link>
            
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-zinc-900 tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className="text-[10px] text-zinc-400 line-through tabular-nums italic">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {/* Micro-Rating Badge */}
            <div className="flex items-center gap-1.5 opacity-60">
              <Star className="w-2.5 h-2.5 fill-zinc-900 text-zinc-900" />
              <span className="text-[9px] font-black tracking-tighter">{product.rating}</span>
              <span className="h-2 w-px bg-zinc-300 mx-1" />
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">Verified</span>
            </div>
            {/* Add to Bag on Hover */}
          </div>
            <div className="py-2">
              <AddToCartButton productId={product.id} />
            </div>
        </div>
      ))}
    </div>
  );
}