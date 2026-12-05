// components/offers/promotion-sections.tsx
import { prisma } from "@/lib/prisma";
import { buildHomepageBannerCards } from "@/lib/homepage-content";
import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";

export default async function PromotionSections() {
  const promotions = await prisma.promotion.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  if (promotions.length === 0) return null;

  const bannerCards = buildHomepageBannerCards(promotions);

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="px-4 max-w-6xl mx-auto grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {bannerCards.map((card) => {
          const isViewMore = card.badge === "View more";

          return (
            <Link
              key={card.id}
              href={card.href}
              className={`group relative overflow-hidden rounded-[1.5rem] border border-zinc-100 bg-zinc-50 ${isViewMore ? "flex min-h-[240px] items-center justify-center" : "aspect-[4/3]"}`}
            >
              {!isViewMore && (
                <>
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                </>
              )}

              <div className={`relative z-10 flex h-full flex-col justify-between p-5 ${isViewMore ? "items-center justify-center text-center" : "text-white"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.25em] ${isViewMore ? "bg-rose-500/10 text-rose-600" : "bg-white/90 text-zinc-900"}`}>
                    {card.badge}
                  </span>
                  {card.isPromoted && !isViewMore && (
                    <span className="rounded-full border border-white/40 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-white">
                      Promoted
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className={`font-black uppercase tracking-tight ${isViewMore ? "text-lg text-zinc-900" : "text-xl md:text-2xl"}`}>
                    {card.title}
                  </h3>
                  <p className={`${isViewMore ? "text-sm text-zinc-600" : "text-sm font-semibold text-pink-300"}`}>
                    {card.discountText}
                  </p>
                </div>

                <div className={`flex items-center gap-2 text-sm font-black uppercase tracking-[0.2em] ${isViewMore ? "text-rose-600" : "text-white"}`}>
                  {isViewMore ? "Explore all" : "Shop now"}
                  <MoveRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}