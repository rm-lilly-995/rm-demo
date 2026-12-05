// components/offers/OfferCard.tsx
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { Offer } from "@prisma/client"; // Importing the Offer type from Prisma

interface OfferCardProps {
  offer: Partial<Offer> & {
    brand?: { name: string; logo: string | null } | null;
  };
}

export default function OfferCard({ offer }: OfferCardProps) {
  // Helper to format the discount label based on the Enum
  const getDiscountDisplay = () => {
    switch (offer.discountType) {
      case "PERCENT":
        return `UP TO ${offer.discountValue}% OFF`;
      case "FIXED":
        return `FLAT ₹${offer.discountValue} OFF`;
      case "PERCENT_FIXED":
        return `${offer.discountValue}% + ₹${offer.discountValueB} OFF`;
      default:
        return "SPECIAL OFFER";
    }
  };

  return (
    <Link 
      href={`/offers/${offer.slug}`}
      className="group relative block w-full overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-xl hover:-translate-y-1"
    >
      {/* Badge Overlay */}
      {offer.badgeText && (
        <div 
          className="absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg"
          style={{ backgroundColor: offer.badgeColor || "#E11D48" }}
        >
          {offer.badgeText}
        </div>
      )}

      {/* Banner Image Container */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
        {offer.bannerImage ? (
          <Image
            src={offer.bannerImage}
            alt={offer.title || ""}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-pink-50 text-pink-200">
            <Tag size={48} />
          </div>
        )}
        
        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Bottom Left Info (Inside Image) */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-xs font-medium opacity-90">
            {offer.brand?.name || "Store-wide Offer"}
          </p>
          <h3 className="line-clamp-1 text-lg font-bold leading-tight">
            {offer.title}
          </h3>
        </div>
      </div>

      {/* Bottom Content Section */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-sm font-black text-pink-600 tracking-tight">
              {getDiscountDisplay()}
            </span>
            {offer.minOrderValue && (
              <p className="text-[10px] font-medium text-zinc-400 uppercase mt-0.5">
                On orders above ₹{offer.minOrderValue}
              </p>
            )}
          </div>
          
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-colors group-hover:bg-pink-600 group-hover:text-white">
            <ArrowRight size={18} />
          </div>
        </div>
      </div>
    </Link>
  );
}