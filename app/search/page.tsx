// app/search/page.tsx
import { searchProducts, searchProductsWithFilters } from "@/lib/actions/search/search";
import { getTrendingProducts } from "@/lib/actions/products/trending";
import { ProductCardData } from "@/types/product"; 
import Link from "next/link";
import ProductCard from "./ProductCard";
import { cn } from "@/lib/utils";

interface SearchPageProps {
  searchParams: Promise<{ 
    q?: string; 
    rating?: string;
    concern?: string;
    skin?: string;
    hair?: string;
    budget?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const { q: query, rating } = params;

  // 1. Parse filters
  const minRating = rating ? parseFloat(String(rating)) : undefined;

  // 2. Fetch data with filters
  const products = await searchProductsWithFilters(params as any) as ProductCardData[];
  const hasResults = products.length > 0;

  // 3. Fallback logic
  const displayProducts: ProductCardData[] = hasResults 
    ? products 
    : (await getTrendingProducts() as unknown as ProductCardData[]);

  return (
    <main className="container mx-auto px-4 py-12 min-h-screen">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-zinc-900">
            {hasResults ? `Results for "${query}"` : `Zero matches for "${query}"`}
          </h1>
          <p className="text-zinc-500 mt-2 text-lg">
            {hasResults 
              ? `We found ${products.length} items matching your criteria.` 
              : "We couldn't find an exact match. Here are some community favorites instead."}
          </p>
        </div>

        {/* Rating Filter UI */}
        {hasResults && (
          <div className="flex flex-wrap gap-2">
            {[4.5, 4.0, 3.0].map((num) => (
              <Link
                key={num}
                href={`/search?q=${query || ""}&rating=${num}`}
                className={cn(
                  "px-4 py-2 rounded-full border text-xs font-bold transition-all",
                  minRating === num 
                    ? "bg-zinc-900 text-white border-zinc-900" 
                    : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-900"
                )}
              >
                {num}+ Stars
              </Link>
            ))}
            {minRating && (
              <Link 
                href={`/search?q=${query || ""}`} 
                className="px-4 py-2 text-xs text-pink-600 font-bold hover:underline"
              >
                Clear Filters
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10">
        {displayProducts.map((item) => (
          <Link 
            key={item.id} 
            href={`/product/${item.id}`} 
            className="block h-full group"
          >
            <ProductCard product={item} />
          </Link>
        ))}
      </div>

      {/* Empty State Help Section */}
      {!hasResults && (
        <div className="mt-20 p-12 bg-zinc-50 rounded-[40px] text-center border border-zinc-100">
          <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-zinc-900 mb-3">Need a recommendation?</h2>
            <p className="text-zinc-500 mb-8 leading-relaxed">
              Our beauty specialists can help you find exactly what your skin needs.
            </p>
            <button className="px-10 py-4 bg-pink-600 text-white rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-pink-700 transition-all shadow-xl shadow-pink-100">
              Chat with a Specialist
            </button>
          </div>
        </div>
      )}
    </main>
  );
}