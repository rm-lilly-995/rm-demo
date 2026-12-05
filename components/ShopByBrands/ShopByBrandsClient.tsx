"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LoaderCircle, Star } from "lucide-react";
import { useState } from "react";

export type RankedBrand = {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
  offerImage: string | null;
  offerText: string | null;
  offerColor: string | null;
  isFeatured?: boolean | null;
  isPromoted?: boolean | null;
  productCount: number;
  totalSales: number;
  totalWishlists: number;
  avgRating: number;
  isPromotedFlag?: boolean;
  isFeaturedFlag?: boolean;
  score: number;
};

interface ShopByBrandsClientProps {
  initialBrands: RankedBrand[];
}

export default function ShopByBrandsClient({ initialBrands }: ShopByBrandsClientProps) {
  const [visibleCount, setVisibleCount] = useState(6);
  const [isExpanding, setIsExpanding] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const hasMoreBrands = initialBrands.length > 6;
  const visibleBrands = initialBrands.slice(0, visibleCount);

  const formatPath = (path: string | null) => {
    if (!path) return "/placeholder-logo.png";
    return path.startsWith("http") || path.startsWith("/") ? path : `/${path}`;
  };

  const handleToggleBrands = () => {
    if (isExpanded) {
      setIsExpanding(true);
      window.setTimeout(() => {
        setVisibleCount(6);
        setIsExpanded(false);
        setIsExpanding(false);
      }, 400);
      return;
    }

    if (!hasMoreBrands) return;

    setIsExpanding(true);
    window.setTimeout(() => {
      setVisibleCount(initialBrands.length);
      setIsExpanded(true);
      setIsExpanding(false);
    }, 500);
  };

  return (
    <section className="bg-[radial-gradient(circle_at_top_right,rgba(201,168,104,0.1),transparent_55%)] py-6 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="overflow-hidden rounded-[2rem] border border-[rgba(160,42,60,0.12)] bg-white/95 p-6 shadow-[0_24px_95px_rgba(43,20,32,0.07)]">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-2">
              <div>
                <h2 className="text-2xl font-light tracking-tight text-[var(--gv-ink)]">
                  Shop by <span className="font-serif">Brands</span>
                </h2>
                <div className="h-0.5 w-8 rounded-full bg-[var(--gv-lacquer)]" />
              </div>
            </div>

            {hasMoreBrands && (
              <Link href="/brands" className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--gv-muted)] transition-colors hover:text-[var(--gv-lacquer)]">
                View More
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visibleBrands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-[rgba(160,42,60,0.1)] bg-[rgba(255,255,255,0.92)] p-1 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(43,20,32,0.08)]"
              >
                <div className="relative flex aspect-video items-center justify-center rounded-xl bg-gray-100">
                  <Image
                    src={formatPath(brand.logo)}
                    alt={brand.name}
                    fill
                    className="object-contain transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 768px) 40vw, 20vw"
                  />
                </div>
              </Link>
            ))}
          </div>

          {hasMoreBrands && (
            <div className="mt-8 flex justify-center">
              <Link href="/brands" className="inline-flex items-center gap-2 rounded-full border border-[rgba(160,42,60,0.18)] bg-[rgba(160,42,60,0.08)] px-5 py-2.5 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--gv-ink)] transition-all duration-200 hover:border-[var(--gv-lacquer)] hover:bg-[rgba(160,42,60,0.14)] hover:text-[var(--gv-lacquer)]">
                View all brands
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
