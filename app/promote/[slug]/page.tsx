import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { findCategoryByRouteSegment, findBrandByRouteSegment, getSubCategoryPathSegments } from "@/lib/shop-route-server";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import { BreadcrumbNav, type BreadcrumbItem } from "@/components/ui/breadcrumb-nav";
import OfferOnCategoryCard from "@/components/Promotions/OfferOnCategoryCard";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function PromotePage({ params }: PageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const category = await findCategoryByRouteSegment(decodedSlug);
  const brand = await findBrandByRouteSegment(decodedSlug);

  if (!category && !brand) return notFound();

  const title = brand ? brand.name : category?.name ?? "Promotions";
  const categoryId = category?.id;
  const brandId = brand?.id;

  const offers = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      displayOnHome: true,
      OR: [
        ...(categoryId ? [{ categoryId }] : []),
        ...(brandId ? [{ brandId }] : []),
      ],
    },
    include: {
      brand: { select: { id: true, name: true, logo: true } },
      category: { select: { id: true, name: true, slug: true } },
      subCategory: { select: { id: true, name: true } },
    },
    orderBy: [{ createdAt: "desc" }],
  });

  const offersWithPaths = await Promise.all(
    offers.map(async (offer) => ({
      ...offer,
      subCategoryPath: offer.subCategory?.id
        ? await getSubCategoryPathSegments(offer.subCategory.id)
        : undefined,
    }))
  );

  const products = await prisma.product.findMany({
    where: {
      deletedAt: null,
      OR: [
        ...(categoryId ? [{ categoryId }] : []),
        ...(brandId ? [{ brandId }] : []),
      ],
    },
    include: { brand: true, category: true, subCategory: true },
    orderBy: [{ isDealOfTheDay: "desc" }, { createdAt: "desc" }],
    take: 12,
  });

  const breadcrumbItems: BreadcrumbItem[] = [
    ...(brand
      ? [{ label: "Brands", href: "/brands" }]
      : [{ label: category?.name || "", href: `/shop/${category?.name ?? ""}` }]),
    { label: title, active: true },
  ];

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-4 lg:px-12 space-y-10">
        <BreadcrumbNav items={breadcrumbItems} />
        <section>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 sm:px-8 bg-white">
            {offersWithPaths.map((offer) => (
              <OfferOnCategoryCard
                key={offer.id}
                offer={{
                  id: offer.id,
                  title: offer.title,
                  slug: offer.slug,
                  bannerImage: offer.bannerImage,
                  discountType: offer.discountType,
                  discountValue: offer.discountValue,
                  discountValueB: offer.discountValueB,
                  maxDiscount: offer.maxDiscount,
                  brand: offer.brand ? { name: offer.brand.name } : null,
                  categoryName: offer.category?.name ?? title,
                  subCategoryName: offer.subCategory?.name ?? null,
                  subCategoryPath: offer.subCategoryPath,
                }}
              />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Shop related products</h2>
              <p className="text-sm text-slate-500">Products matching this promotion.</p>
            </div>
            <span className="text-sm text-slate-500">{products.length} items</span>
          </div>
          <div className="mt-6">
            <ProductGrid products={products} />
          </div>
        </section>
      </div>
    </main>
  );
}
