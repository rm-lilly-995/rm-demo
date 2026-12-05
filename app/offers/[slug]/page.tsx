import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import ProductCard from "@/components/ProductCard/ProductCard";
import { Prisma } from "@prisma/client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function OfferPage({ params }: PageProps) {
  const { slug } = await params;

  if (!slug) notFound();

  const promotion = await prisma.promotion.findUnique({
    where: { slug, isActive: true },
  });

  if (!promotion) notFound();

  // 1. Initialize the AND array with correct types
  const andFilters: Prisma.ProductWhereInput[] = [];

  // 2. Add Category Filter
  if (promotion.categoryIds.length > 0) {
    andFilters.push({ categoryId: { in: promotion.categoryIds } });
  }

  // 3. Add Brand Filter
  if (promotion.brandIds.length > 0) {
    andFilters.push({ brandId: { in: promotion.brandIds } });
  }

  // 4. Handle Discount Logic based on your Product Schema
  if (promotion.discountType === "PERCENT") {
    // Assuming your Product model has a 'discount' field (Int/Float)
    andFilters.push({
      discount: { gte: promotion.minDiscount || 0 },
    });
  } else {
    /**
     * FIXED AMOUNT LOGIC:
     * If you don't have a 'discountAmount' field in the Product model, 
     * we look for products where (originalPrice - price) >= minDiscount.
     * Note: Prisma doesn't support math across columns in 'where'. 
     * If you need exact fixed filtering, you must add 'discountAmount' to your Product schema.
     */
    andFilters.push({
      discount: { gte: 0 }, // Fallback to show all products in the category/brand
    });
  }

  const products = await prisma.product.findMany({
    where: {
      AND: andFilters,
    },
    include: {
      brand: true,
      category: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-white pb-20">
      {/* Banner Header */}
      <div className="relative h-[40vh] md:h-[50vh] w-full overflow-hidden">
        <Image 
          src={promotion.bannerImage} 
          alt={promotion.title} 
          fill 
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent flex flex-col justify-end p-6 md:p-12">
          <div className="max-w-7xl mx-auto w-full">
            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter text-white">
              {promotion.title}
            </h1>
            <div className="flex mt-4">
              <span className="bg-pink-600 text-white px-6 py-2 rounded-full font-bold text-sm md:text-base uppercase tracking-widest">
                {promotion.discountType === "PERCENT" 
                  ? `Min. ${promotion.minDiscount}% OFF` 
                  : `Flat ₹${promotion.minDiscount} OFF`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Display */}
      <div className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-8 border-b border-zinc-100 pb-4">
          <h2 className="text-2xl font-black uppercase tracking-tight">
            Curated For You <span className="text-pink-600">({products.length})</span>
          </h2>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-zinc-200 rounded-2xl bg-zinc-50">
            <h3 className="text-lg font-bold text-zinc-400 uppercase tracking-widest">No matching products</h3>
            <p className="text-zinc-500 text-sm mt-1">Check back later for new deals!</p>
          </div>
        )}
      </div>
    </main>
  );
}