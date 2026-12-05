// components/home/product-carousel-peek.tsx
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
} from "@/components/ui/carousel";
import { AddToCartButtons } from "../addToCartWithQnty/AddToCartButton";
import { WishlistButtonWrapper } from "../AddToWishlistButton/WishlistButtonWrapper";

export default async function NewArrivalProductsUI() {
  const candidateProducts = await prisma.product.findMany({
    where: {
      OR: [
        { isNew: true },
        { createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 180) } },
      ],
    },
    take: 60,
    include: { brand: true, category: true },
    orderBy: [
      { salesCount: 'desc' },
      { rating: 'desc' },
      { createdAt: 'desc' },
    ],
  });

  const selectedProducts: typeof candidateProducts = [];
  const seenCategoryIds = new Set<string>();
  const seenBrandIds = new Set<string>();

  for (const product of candidateProducts) {
    const isNewCategory = !seenCategoryIds.has(product.categoryId);
    const isNewBrand = !seenBrandIds.has(product.brandId);

    if (isNewCategory || isNewBrand) {
      selectedProducts.push(product);
      seenCategoryIds.add(product.categoryId);
      seenBrandIds.add(product.brandId);
    }

    if (selectedProducts.length >= 10) break;
  }

  const products = selectedProducts.length > 0 ? selectedProducts : candidateProducts.slice(0, 10);

  return (
    <section className="mx-auto w-full py-20 bg-white overflow-hidden">
      <div className="lg:max-w-7xl mx-auto px-4">
        
        {/* --- HEADER --- */}
        <div className="flex items-end justify-between mb-12">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-rose-400">Curated Collection</span>
            <h2 className="text-4xl md:text-5xl font-extralight tracking-tighter text-slate-900">
              New <span className="font-serif italic text-slate-400">Essentials</span>
            </h2>
          </div>
          <Link href="/shop" className="group flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
            View All <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* --- THE 3.5 PEEK CAROUSEL --- */}
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full"
        >
          {/* We use -ml-4 and basis to control the "cut-off" effect */}
          <CarouselContent className="-ml-4">
            {products.map((product) => (
              <CarouselItem 
                key={product.id} 
                // Mobile: 1.5 items (basis-[65%])
                // Tablet: 2.5 items (sm:basis-1/3)
                // Desktop: 3.5 items (lg:basis-[28%])
                className="pl-4 basis-[65%] sm:basis-1/3 lg:basis-[28%]"
              >
                <div className="group/card flex flex-col h-full">
                  
                  {/* Image Frame */}
                  <div className="relative aspect-4/5 w-full overflow-hidden rounded-[2.5rem] bg-[#F9F8F6] transition-all duration-700 group-hover/card:bg-[#FDF2F2]">
                    <Link href={`/product/${product.id}`} className="block h-full">
                      <Image
                        src={product.image || "/placeholder.png"}
                        alt={product.name}
                        fill
                        className="object-contain p-10 transition-transform duration-1000 cubic-bezier(0.2, 1, 0.3, 1) group-hover/card:scale-110"
                        sizes="(max-width: 768px) 65vw, 28vw"
                      />
                    </Link>
                    
                    {/* Minimal Top Left Tag */}
                    {product.isNew && (
                      <div className="absolute top-5 left-5">
                        <span className="text-[8px] font-black uppercase tracking-widest text-white bg-slate-900 px-2.5 py-1 rounded-full">
                          New
                        </span>
                      </div>
                    )}

                    {/* Floating Wishlist */}
                    <div className="absolute top-5 right-5 opacity-0 group-hover/card:opacity-100 transition-all duration-300">
                      <WishlistButtonWrapper productId={product.id} variant="minimal" />
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="mt-6 flex flex-col flex-1 px-1">
                    <div className="space-y-1 mb-4">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-black text-rose-400 tracking-[0.2em] uppercase">
                          {product.brand?.name}
                        </p>
                        <div className="flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-rose-300 text-rose-300" />
                          <span className="text-[10px] font-bold text-slate-300">{product.rating}</span>
                        </div>
                      </div>
                      <h3 className="text-sm font-medium text-slate-800 tracking-tight line-clamp-1 group-hover/card:text-rose-500 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-lg font-light text-slate-900">
                        ₹{product.price.toLocaleString()}
                      </p>
                    </div>

                    {/* Footer Action */}
                    <div className="mt-auto pt-2">
                      <AddToCartButtons productId={product.id} />
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  );
}