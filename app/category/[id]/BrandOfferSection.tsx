"use client";
import Link from "next/link";
import Image from "next/image";

interface BrandOfferCard {
  id: string;
  name: string;
  slug: string;
  offerImage?: string | null;
  offerText?: string | null;
  offerColor?: string | null;
  href: string;
  targetLabel?: string | null;
}

export default function BrandOfferSection({ brands }: { brands: BrandOfferCard[] }) {
  return (
    <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar snap-x">
      {brands.map((brand) => (
        <Link
          key={brand.id}
          href={brand.href}
          className="group relative min-w-[300px] h-44 rounded-3xl overflow-hidden shadow-md snap-start flex-shrink-0"
        >
          {brand.offerImage ? (
            <Image
              src={brand.offerImage}
              alt={brand.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-500 to-indigo-600" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end">
            <span className="bg-yellow-400 text-black text-[10px] font-black px-2 py-1 rounded w-fit mb-2 shadow-sm">
              {brand.offerText || "SPECIAL OFFER"}
            </span>
            <h3 className="text-white text-xl font-bold">{brand.name}</h3>
            {brand.targetLabel ? (
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/80">
                {brand.targetLabel}
              </p>
            ) : (
              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/80">
                See all products
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}