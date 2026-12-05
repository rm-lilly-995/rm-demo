import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductDetails from "./ProductDetails";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import ReviewsSection from "./ReviewsSection";
import { auth } from "@/lib/auth";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { CommonBreadcrumbs } from "@/components/common/Breadcrumbs";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  // 1. First, get the main product to know the categoryId for related items
  const product = await prisma.product.findUnique({
    where: { id },
    include: { brand: true, category: true,
      variants: {
        orderBy: {
          order: 'asc'
        }
      }
     },
  });

  if (!product) return notFound();

  // 2. Fetch everything else in parallel now that we have the product context
  const [relatedProducts, reviewStats, reviews, rawDistribution, purchaseRecord] = await Promise.all([
    // Related Products
    prisma.product.findMany({
      where: { 
        categoryId: product.categoryId, 
        NOT: { id: product.id } 
      },
      include: { brand: true },
      take: 4,
    }),

    // Aggregate Stats
    prisma.review.aggregate({
      where: { productId: id },
      _avg: { rating: true },
      _count: { rating: true },
    }),

    // Recent Reviews with specific User fields (to match our UI types)
    prisma.review.findMany({
      where: { productId: id },
      include: { 
        user: { 
          select: { name: true, image: true } 
        } 
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),

    // GroupBy is much faster than 5 separate count queries
    prisma.review.groupBy({
      by: ['rating'],
      where: { productId: id },
      _count: { rating: true },
    }),
      session?.user?.id
        ? prisma.orderItem.findFirst({
            where: {
              productId: id,
              order: {
                userId: session.user.id,
                status: 'SUCCESS',
              },
            },
            select: { id: true },
          })
        : Promise.resolve(null),
  ]);

  // 3. Format the distribution into a clean 5-1 array
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    rating: star,
    count: rawDistribution.find((d) => d.rating === star)?._count.rating || 0,
  }));

  const stats = {
    average: reviewStats._avg.rating || 0,
    total: reviewStats._count.rating || 0,
    distribution
  };

  // Define your dynamic steps here
  const breadcrumbSteps = [
    ...(product.category ? [{ label: product.category.name, href: `/category/${product.category.id}` }] : []),
    { label: product.brand.name, href: `/brands/${product.brand.slug}` },
    { label: product.name } // No href = Current Page
  ];

  return (
    <div className="min-h-screen bg-(--gv-vellum) text-(--gv-ink)">

      {/* Dynamic Breadcrumbs Section */}
      <div className="max-w-360 mx-auto px-4 lg:px-12 pt-6 hidden">
        <Breadcrumb>
          <BreadcrumbList className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/" className="flex items-center gap-1 hover:text-pink-600 transition-colors">
                  <Home className="h-3 w-3" />
                  HOME
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            
            <BreadcrumbSeparator>
              <ChevronRight className="h-3 w-3" />
            </BreadcrumbSeparator>

            {product.category && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link 
                      href={`/category/${product.category.id}`} 
                      className="hover:text-pink-600 transition-colors"
                    >
                      {product.category.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-3 w-3" />
                </BreadcrumbSeparator>
              </>
            )}

            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link 
                  href={`/brands/${product.brand.slug}`} 
                  className="hover:text-pink-600 transition-colors"
                >
                  {product.brand.name}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator>
              <ChevronRight className="h-3 w-3" />
            </BreadcrumbSeparator>

            <BreadcrumbItem>
              <BreadcrumbPage className="text-zinc-400 truncate max-w-37.5 sm:max-w-none">
                {product.name}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <CommonBreadcrumbs steps={breadcrumbSteps} />

      <ProductDetails product={product} reviewStats={stats} />

      <ReviewsSection 
        productId={id} 
        reviews={reviews} // Cast as any or use the refined types we built
        stats={stats} 
        session={session}
          hasPurchased={Boolean(purchaseRecord)}
      />

      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-10 sm:py-12 border-t border-white/10 bg-gradient-to-b from-transparent to-black/[0.02]">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-(--gv-muted)">
                More to explore
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-(--gv-ink)">
                Recommended
              </h2>
            </div>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}