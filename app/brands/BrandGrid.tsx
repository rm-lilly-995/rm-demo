"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { BrandDiscoveryItem } from "@/lib/brand-ranking";

export default function BrandGrid({ brands }: { brands: Array<BrandDiscoveryItem & { productCount: number; avgRating: number; totalSales: number; totalWishlists: number; isPromoted: boolean; score: number }> }) {
  const [query, setQuery] = useState("");

  const filteredBrands = useMemo(
    () => brands.filter((brand) => brand.name.toLowerCase().includes(query.toLowerCase())),
    [brands, query]
  );

  return (
    <div className="space-y-6 pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            type="search"
            placeholder="Search brands"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-11"
            aria-label="Search brands"
          />
        </div>
        {/* <p className="text-sm text-zinc-500">
          {filteredBrands.length} of {brands.length} brands
        </p> */}
      </div>

      {filteredBrands.length === 0 ? (
        <div key={query} className="animate-in slide-in-from-bottom-2 duration-700 ease-out rounded-3xl border border-dashed border-zinc-300 bg-white/80 p-10 text-center text-sm text-zinc-500">
          No brands match {query}.
        </div>
      ) : (
        <div key={query} className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 animate-in slide-in-from-bottom-4 duration-700 ease-out">
          {filteredBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl p-1 bg-zinc-50">
                <div className="relative h-full w-full">
                  <Image
                    src={brand.logo || "/placeholder.png"}
                    alt={brand.name}
                    fill
                    className="object-scale-down"
                  />
                </div>
              </div>
              {/* <div className="mt-3 px-3 pb-4 text-center">
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900">{brand.name}</h3>
                <p className="mt-1 text-[11px] text-zinc-500">
                  {brand.productCount} products · {brand.avgRating.toFixed(1)} rating
                </p>
              </div> */}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
