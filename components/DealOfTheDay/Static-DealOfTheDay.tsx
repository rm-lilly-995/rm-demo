import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Star, ChevronRight } from "lucide-react";

export default async function DealOfTheDay() {
  // Fetch top 10 products based on rating from PostgreSQL
  const products = await prisma.product.findMany({
    where: { 
      // Assuming you have a 'rating' field in your schema
      rating: { gte: 4.5 } 
    },
    take: 10,
    include: { brand: true },
    orderBy: { rating: 'desc' }
  });

  // If no products are found, don't break the UI
  if (products.length === 0) {
    return <p className="px-4 text-gray-400"></p>;
  }

  return (
    <section className="py-8 bg-white">
      {/* Header Section */}
      <div className="flex items-center justify-between px-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Deal you can't miss
          </h2>
          <p className="text-xs text-gray-500 font-medium">Loved by our community</p>
        </div>
        <Link 
          href="/top-rated" 
          className="flex items-center text-pink-600 font-bold text-sm hover:underline"
        >
          View All <ChevronRight className="w-4 h-4 ml-0.5" />
        </Link>
      </div>

      {/* Horizontal Scroll Container */}
      <div className="flex overflow-x-auto gap-4 px-4 pb-4 no-scrollbar snap-x">
        {products.map((product) => (
          <div 
            key={product.id} 
            className="flex-shrink-0 w-[160px] md:w-[200px] snap-start border border-gray-100 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow bg-white"
          >
            {/* Product Image */}
            <div className="relative aspect-square mb-3 bg-gray-50 rounded-lg overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2"
              />
              {/* Rating Badge */}
              <div className="absolute bottom-1 left-1 bg-white/90 backdrop-blur-xs px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-xs">
                <span className="text-[10px] font-bold">{product.rating}</span>
                <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
              </div>
            </div>

            {/* Brand & Name */}
            <p className="text-[10px] font-bold text-pink-600 uppercase tracking-widest truncate">
              {product.brand.name}
            </p>
            <h3 className="text-xs font-semibold text-gray-800 line-clamp-2 mt-1 h-8">
              {product.name}
            </h3>

            {/* Price */}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-black text-slate-900">
                ₹{product.price}
              </span>
              <button className="text-[10px] font-bold border border-pink-200 text-pink-600 px-2 py-1 rounded-md hover:bg-pink-50">
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}