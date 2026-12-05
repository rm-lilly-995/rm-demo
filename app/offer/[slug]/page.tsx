// app/offers/[slug]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard/ProductCard";
import { getDiscountLabel, getFullDiscountLabel, isOfferValid } from "@/types/offers";
import { getProductsForOffer } from "@/lib/offers";
import { ArrowLeft, Clock, Tag, ShoppingBag, ChevronRight } from "lucide-react";

interface PageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const offer = await prisma.offer.findUnique({ where: { slug, deletedAt: null } });
  if (!offer) return { title: "Offer Not Found" };
  return {
    title: `${offer.title} | Beauty Store`,
    description: offer.description || getFullDiscountLabel(offer),
  };
}

export default async function OfferPage({ params }: PageProps) {
  const { slug } = await params;
  if (!slug) notFound();

  const offer = await prisma.offer.findUnique({
    where: { slug, deletedAt: null },
    include: {
      brand:       { select: { id: true, name: true, logo: true } },
      category:    { select: { id: true, name: true } },
      subCategory: { select: { id: true, name: true, depth: true, parentId: true } },
    },
  });

  if (!offer || !isOfferValid(offer)) notFound();

  const products = await getProductsForOffer(offer.id);

  const now = new Date();
  const daysLeft = offer.expiresAt
    ? Math.ceil((new Date(offer.expiresAt).getTime() - now.getTime()) / 86_400_000)
    : null;

  // Build breadcrumb path
  const breadcrumb = [
    offer.brand?.name    && { label: offer.brand.name,    prefix: "Brand" },
    offer.category?.name && { label: offer.category.name, prefix: "Category" },
    offer.subCategory?.name && { label: offer.subCategory.name, prefix: "Sub" },
  ].filter(Boolean) as { label: string; prefix: string }[];

  const discountBadge = getDiscountLabel(offer);
  const fullLabel     = getFullDiscountLabel(offer);

  return (
    <main className="min-h-screen bg-white">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <div className="relative w-full h-[45vh] md:h-[58vh] overflow-hidden bg-zinc-900">
        {(offer.bannerImage) ? (
          <>
            {/* Mobile image */}
            {offer.mobileBannerImage && (
              <Image
                src={offer.mobileBannerImage}
                alt={offer.title}
                fill
                className="object-cover opacity-70 md:hidden"
                priority
              />
            )}
            {/* Desktop image */}
            <Image
              src={offer.bannerImage}
              alt={offer.title}
              fill
              className={`object-cover opacity-70 ${offer.mobileBannerImage ? "hidden md:block" : ""}`}
              priority
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Back */}
        <Link
          href="/"
          className="absolute top-5 left-5 z-10 flex items-center gap-1.5 text-white/80 hover:text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-5xl mx-auto">
            {/* Breadcrumb */}
            {breadcrumb.length > 0 && (
              <div className="flex items-center gap-1.5 text-white/50 text-xs mb-3 flex-wrap">
                {breadcrumb.map((b, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight className="w-3 h-3" />}
                    <span className="uppercase tracking-widest font-semibold">{b.label}</span>
                  </span>
                ))}
                {offer.subCategory && offer.includeDescendants && (
                  <span className="text-white/30 italic text-[10px] ml-1">+ all sub-categories</span>
                )}
              </div>
            )}

            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter text-white leading-none mb-5">
              {offer.title}
            </h1>

            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="px-5 py-2 rounded-full text-white font-bold text-sm md:text-base uppercase tracking-widest"
                style={{ backgroundColor: offer.badgeColor }}
              >
                {discountBadge}
              </span>

              {offer.badgeText && (
                <span className="bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                  {offer.badgeText}
                </span>
              )}

              {/* Min order callout */}
              {offer.minOrderValue && (
                <span className="flex items-center gap-1.5 bg-black/30 border border-white/20 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full">
                  <ShoppingBag className="w-3 h-3" />
                  Min. ₹{offer.minOrderValue}
                </span>
              )}

              {/* Expiry */}
              {daysLeft !== null && (
                <span className="flex items-center gap-1.5 text-white/60 text-xs font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  {daysLeft <= 0 ? "Ends today!" : `${daysLeft}d left`}
                </span>
              )}
            </div>

            {/* Stacked discount explainer */}
            {offer.discountType === "PERCENT_FIXED" && (
              <div className="mt-4 inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-4 py-2">
                <span className="text-white/90 text-xs font-medium">{fullLabel}</span>
              </div>
            )}

            {offer.description && (
              <p className="text-white/70 mt-3 text-sm md:text-base max-w-xl">{offer.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Products ─────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex items-center justify-between mb-8 border-b border-zinc-100 pb-5">
          <div className="flex items-center gap-3">
            <Tag className="w-5 h-5 text-pink-600" />
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-900">
              {products.length} Product{products.length !== 1 ? "s" : ""}{" "}
              <span className="text-pink-600">on Offer</span>
            </h2>
          </div>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {products.map(product => (
              // <ProductCard
              //   key={product.id}
              //   product={product}
              //   offerBadge={discountBadge}
              //   offerBadgeColor={offer.badgeColor}
              // />

              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-28 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50">
            <div className="text-5xl mb-4">🛍️</div>
            <h3 className="text-lg font-bold text-zinc-400 uppercase tracking-widest">No products yet</h3>
            <p className="text-zinc-400 text-sm mt-1">Check back soon — new deals are coming!</p>
            <Link href="/" className="mt-6 bg-pink-600 text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-pink-700 transition-colors">
              Browse All Products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}