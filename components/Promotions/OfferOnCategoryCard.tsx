import Image from "next/image";
import Link from "next/link";
import { OfferDiscountType, slugify } from "@/types/offers";

export interface OfferOnCategoryCardProps {
  offer: {
    id: string;
    title: string;
    slug: string | null;
    bannerImage: string | null;
    brand?: { name: string } | null;
    categoryName: string;
    subCategoryName?: string | null;
    subCategoryPath?: string[];
    discountType: OfferDiscountType;
    discountValue: number;
    discountValueB: number;
    maxDiscount: number | null;
  };
}

function buildOfferRoute(offer: OfferOnCategoryCardProps["offer"]) {
  if (offer.brand?.name) {
    const segments = ["brand", slugify(offer.brand.name)];
    if (offer.categoryName) segments.push(slugify(offer.categoryName));

    if (offer.subCategoryPath && offer.subCategoryPath.length > 0) {
      const normalizedCategory = slugify(offer.categoryName);
      const normalizedPath = offer.subCategoryPath.map(slugify);
      const pathWithoutDuplicateCategory =
        normalizedPath[0] === normalizedCategory ? normalizedPath.slice(1) : normalizedPath;
      segments.push(...pathWithoutDuplicateCategory);
    } else if (offer.subCategoryName) {
      segments.push(slugify(offer.subCategoryName));
    }

    return `/offer/${segments.join("/")}`;
  }
  return offer.slug ? `/offer/${offer.slug}` : "#";
}

export default function OfferOnCategoryCard({ offer }: OfferOnCategoryCardProps) {
  return (
    <Link href={buildOfferRoute(offer)} className="block">
      <article className="group overflow-hidden rounded-xl bg-white shadow-[0_20px_80px_rgba(15,23,42,0.12)] transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
        <div className="relative aspect-3/4 w-full overflow-hidden bg-zinc-100">
          <Image
            src={offer.bannerImage || "/placeholder.png"}
            alt={offer.title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </div>

        <div className="border-t py-1 px-2 text-left">
          <p className="inline-flex items-center rounded-full text-(--gv-lacquer) py-1 text-[10px] font-semibold tracking-wide uppercase">
            {offer.brand?.name ?? "Featured"}
          </p>
          <p className="text-sm font-medium leading-6 text-slate-950">
            {offer.title}
          </p>
        </div>
      </article>
    </Link>
  );
}
