import Image from "next/image";
import Link from "next/link";
import { Clock, Tag } from "lucide-react";
import { getDiscountLabel, getFullDiscountLabel, OfferWithRelations } from "@/types/offers";
import type { Brand } from "@prisma/client";

interface BrandOfferRouteHeaderProps {
  brand: Pick<Brand, "name" | "slug" | "offerImage" | "offerText" | "offerColor">;
  offer?: OfferWithRelations | null;
  pageTitle: string;
  productsCount: number;
}

export default function BrandOfferRouteHeader({ brand, offer, pageTitle, productsCount }: BrandOfferRouteHeaderProps) {
  const heroImage = offer?.bannerImage || brand.offerImage || "/placeholder.png";
  const discountBadge = offer ? getDiscountLabel(offer) : brand.offerText ?? "Shop Offers";
  const heroBadgeText = offer?.badgeText ?? brand.offerText;
  const heroBadgeColor = offer?.badgeColor ?? brand.offerColor ?? "#ec4899";
  const heroTitle = offer
    ? offer.title
    : `${brand.name} ${pageTitle ? `– ${pageTitle}` : "Offers"}`;
  const heroDescription = offer?.description ??
    (pageTitle
      ? `Explore ${brand.name} offers for ${pageTitle}.`
      : `Explore the latest offers from ${brand.name}.`);

  const expiresAt = offer?.expiresAt ? new Date(offer.expiresAt) : null;
  const daysLeft = expiresAt
    ? Math.ceil((expiresAt.getTime() - new Date().getTime()) / 86_400_000)
    : null;

  return (
    <div className="relative w-full h-[42vh] md:h-[52vh] overflow-hidden bg-zinc-900">
      <Image
        src={heroImage}
        alt={heroTitle}
        fill
        className="object-cover brightness-[0.7]"
      />

      <div className="absolute inset-0 bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400 opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

      <div className="absolute inset-0 p-6 md:p-12 flex flex-col justify-end">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center gap-3 mb-3 text-white/70 text-xs uppercase tracking-[0.3em] font-semibold">
            <Tag className="w-4 h-4 text-white/70" />
            <span>{pageTitle}</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white leading-tight mb-4">
            {heroTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <span className="px-5 py-2 rounded-full text-white font-bold text-sm uppercase tracking-widest" style={{ backgroundColor: heroBadgeColor }}>
              {discountBadge}
            </span>

            {heroBadgeText && (
              <span className="bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                {heroBadgeText}
              </span>
            )}

            {offer?.minOrderValue && (
              <span className="flex items-center gap-1.5 bg-black/30 border border-white/20 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full">
                <span>Min. ₹{offer.minOrderValue}</span>
              </span>
            )}

            {daysLeft !== null && (
              <span className="flex items-center gap-1.5 text-white/60 text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                {daysLeft <= 0 ? "Ends today!" : `${daysLeft}d left`}
              </span>
            )}
          </div>

          <p className="text-white/70 mt-4 max-w-2xl">{heroDescription}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/90">
            <span>{productsCount} product{productsCount !== 1 ? "s" : ""}</span>
            <span className="h-1 w-1 rounded-full bg-white/50" />
            <span>{brand.name} brand offers</span>
          </div>

          <div className="mt-6">
            <Link
              href={`/brands/${encodeURIComponent(brand.slug ?? brand.name)}`}
              className="inline-flex items-center justify-center rounded-full bg-white/95 text-zinc-900 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] shadow-lg shadow-black/10 transition hover:bg-white"
            >
              Visit {brand.name}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
