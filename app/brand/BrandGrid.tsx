"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { Prisma } from "@prisma/client";

type BrandWithCount = Prisma.BrandGetPayload<{
  include: { _count: { select: { products: true } } }
}>;

export default function BrandGrid({ brands }: { brands: BrandWithCount[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {brands.map((brand) => (
        <Link
          key={brand.id}
          href={`/brands/${brand.slug}`}
          className="group relative flex flex-col items-center"
        >
          {/* Circular/Soft-Square Logo Container */}
          <div className="relative aspect-square w-full shadow-2xl overflow-hidden bg-white border border-zinc-100 rounded-2xl p-8 transition-all duration-500 group-hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] group-hover:-translate-y-2">
            <div className="relative h-full w-full transition-transform duration-700 group-hover:scale-110">
              <Image
                src={brand.logo || "/placeholder.png"}
                alt={brand.name}
                fill
                className="object-contain filter md:grayscale group-hover:grayscale-0 transition-all duration-700"
              />
            </div>
            
            {/* Quick Link Overlay */}
            <div className="absolute inset-0 flex items-end justify-center pb-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Badge variant="secondary" className="bg-white/80 backdrop-blur-md text-[9px] uppercase tracking-widest py-1 px-3 border-none shadow-sm text-zinc-600">
                Explore <ArrowRight className="ml-1 w-3 h-3" />
              </Badge>
            </div>
          </div>

          {/* Brand Info */}
          <div className="mt-5 text-center space-y-1">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-zinc-800">
              {brand.name}
            </h3>
            <p className="text-[10px] text-zinc-400 font-medium">
              {brand._count.products} Products
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}