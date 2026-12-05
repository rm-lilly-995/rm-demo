"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import ReviewForm from "./ReviewForm";
import { Review } from "@prisma/client";
import { Session } from "next-auth";

// Extend Review type locally so TS doesn't fail before prisma generate
export type ReviewWithUser = Review & {
  user: {
    name: string | null;
    image: string | null;
  };
  imageUrls?: string[];
};

interface ReviewStats {
  average: number;
  total: number;
  distribution: { rating: number; count: number }[];
}

interface ReviewsSectionProps {
  productId: string;
  reviews: ReviewWithUser[];
  stats: ReviewStats;
  session: Session | null;
  hasPurchased: boolean;
}

export default function ReviewsSection({ productId, reviews, stats, session, hasPurchased }: ReviewsSectionProps) {
  // Component is client-only; render form immediately on client.
  const [mounted] = useState(true);

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 border-t border-(--gv-border)">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-4 space-y-8">
          <div className="rounded-[2rem] border border-(--gv-border) bg-(--gv-vellum) p-6 shadow-[0_30px_80px_-40px_rgba(43,20,32,0.2)]">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-(--gv-muted) mb-4">Customer Reviews</p>
            <div className="flex items-end gap-4">
              <div className="text-5xl font-black tracking-tight text-(--gv-ink)">{stats.average.toFixed(1)}</div>
              <div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={16} className={cn(s <= Math.round(stats.average) ? "fill-current text-(--gv-lacquer)" : "text-(--gv-border)")} />
                  ))}
                </div>
                <p className="text-sm text-(--gv-muted) mt-1">Based on {stats.total} review{stats.total !== 1 ? "s" : ""}</p>
              </div>
            </div>

            <div className="space-y-3 mt-6">
              {stats.distribution.map((item) => (
                <div key={item.rating} className="flex items-center gap-3 text-sm">
                  <span className="w-8 text-(--gv-ink)">{item.rating}★</span>
                  <div className="flex-1 h-2 rounded-full bg-(--gv-border) overflow-hidden">
                    <div className="h-full rounded-full bg-(--gv-lacquer)" style={{ width: `${Math.round((item.count / (stats.total || 1)) * 100)}%` }} />
                  </div>
                  <span className="w-8 text-right text-(--gv-muted)">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {mounted ? (
            <ReviewForm productId={productId} session={session} hasPurchased={hasPurchased} />
          ) : (
            <div className="p-6 bg-(--gv-vellum) rounded-2xl border border-(--gv-border)">
              <p className="text-sm text-(--gv-muted)">Loading review form…</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="flex items-center justify-between">
            <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-(--gv-muted)">
                Customer reviews
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-(--gv-ink)">
                What customers are saying
              </h2>
            </div>
          </div>
            {reviews.length > 3 ? (
              <button type="button" className="text-sm font-semibold uppercase tracking-[0.22em] text-pink-600">View all</button>
            ) : null}
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-(--gv-border) bg-(--gv-vellum) p-10 text-center text-sm text-(--gv-muted)">No reviews yet for this product.</div>
          ) : (
            <div className="space-y-6">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-(--gv-border) bg-(--gv-vellum) p-6 shadow-[0_20px_50px_-30px_rgba(43,20,32,0.2)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {rev.user.image ? (
                        <Image src={rev.user.image} alt={rev.user.name ?? "Reviewer"} width={44} height={44} className="h-11 w-11 rounded-full bg-(--gv-vellum) object-cover" />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-(--gv-border) bg-(--gv-vellum) text-(--gv-muted)">
                          <ImageIcon size={18} />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-(--gv-ink)">{rev.user.name ?? "Anonymous"}</span>
                        </div>
                        <div className="flex gap-1 mt-1">
                          {[...Array(5)].map((_, idx) => (
                            <Star key={idx} size={14} className={cn(idx < rev.rating ? "fill-current text-(--gv-lacquer)" : "text-(--gv-border)")} />
                          ))}
                        </div>
                      </div>
                    </div>

                    <time className="shrink-0 rounded-full border border-(--gv-border) bg-white/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-(--gv-muted) backdrop-blur-sm">
                      {new Date(rev.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </time>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-(--gv-ink)">{rev.comment}</p>

                  {rev.imageUrls && rev.imageUrls.length > 0 ? (
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {rev.imageUrls.map((url) => (
                        <Image key={url} src={url} alt="Review image" width={160} height={160} className="h-24 w-full rounded-3xl object-cover border border-(--gv-border)" />
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
