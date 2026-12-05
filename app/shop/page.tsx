import { prisma } from "@/lib/prisma";
import ProductGrid from "@/app/category/[id]/ProductGrid";
import { notFound } from "next/navigation";

interface ShopPageProps {
  searchParams: Promise<{ brand?: string; category?: string; sub?: string }>;
}

export const dynamic = "force-dynamic";

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { brand, category, sub } = await searchParams;

  const where: Record<string, unknown> = {
    deletedAt: null,
  };

  if (brand) {
    where.brandId = brand;
  }

  if (category) {
    where.categoryId = category;
  }

  if (sub) {
    where.subCategoryId = sub;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      category: true,
      subCategory: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-white px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900">Shop</h1>
          <p className="mt-2 text-sm text-slate-600">Filtered products from your hero banner selection.</p>
        </div>

        {products.length > 0 ? (
          <ProductGrid products={products as any[]} />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
            <p className="text-lg font-semibold text-slate-600">No products match this selection.</p>
          </div>
        )}
      </div>
    </main>
  );
}
