import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowRight } from "lucide-react";
import { getDiscountLabel, OfferDiscountType } from "@/types/offers";

interface MakeupOffer {
  id: string;
  title: string;
  slug: string;
  bannerImage: string | null;
  discountType: OfferDiscountType;
  discountValue: number;
  discountValueB: number;
  maxDiscount: number | null;
}

export default async function MakeupOfferSection() {
  const offers: MakeupOffer[] = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      displayOnHome: true,
      deletedAt: null,
      OR: [
        { category: { is: { name: { contains: "makeup", mode: "insensitive" } } } },
        { subCategory: { is: { name: { contains: "makeup", mode: "insensitive" } } } },
      ],
    },
    select: {
      id: true,
      title: true,
      slug: true,
      bannerImage: true,
      discountType: true,
      discountValue: true,
      discountValueB: true,
      maxDiscount: true,
    },
    orderBy: {
      displayOrder: "asc",
    },
  });

  if (offers.length === 0) return null;

  return (
    <section className="py-10 bg-white">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
                    <h2 className="text-2xl font-light tracking-tight text-slate-900">
                    Offers on <span className="font-serif">Makeup </span>
                    </h2>
                    <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
                </div>
          <Link
            href="/shop/makeup"
            className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500 transition hover:text-rose-500"
          >
            Explore Makeup
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((offer: MakeupOffer) => (
            <Link
              key={offer.id}
              href={`/offer/${offer.slug}`}
              className="group overflow-hidden rounded-[28px] border border-zinc-200 bg-zinc-50 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <Image
                  src={offer.bannerImage || "/placeholder.png"}
                  alt={offer.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              </div>

              <div className="space-y-3 p-5">
                <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-rose-500">
                  {getDiscountLabel(offer)}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">
                  {offer.title}
                </h3>
                <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-slate-500">
                  View offer
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
