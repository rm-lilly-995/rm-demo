import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

export default async function TopBrands() {
  // Fetch 10 brands that have an offer set
  const brands = await prisma.brand.findMany({
    where: { NOT: { offerText: null } },
    take: 10
  });

  const formatPath = (path: string | null) => {
  if (!path) return "/placeholder-logo.png";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  return `/${path}`; // Adds the missing /
};

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="lg:max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              Top Brands <span className="font-serif">Offers</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>
          
          <Link 
            href="/shop" 
            className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
          >
            Explore more
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>


      <div className="flex overflow-x-auto gap-4 px-4 pb-4 no-scrollbar">
        {brands.map((brand) => (
          <Link
          key={brand.id}
          href={`/brand/${brand.slug}${brand.offerText && `?offer=${brand.offerText}`}`}
          className="group relative flex flex-col items-center"
        >
          <div 
            key={brand.id}
            className="shrink-0 w-60 relative rounded-2xl overflow-hidden shadow-sm group cursor-pointer bg-linear-to-t from-black/40 via-black/40 via-40% to-transparent">
            {/* Background Offer Image */}
            <div className="relative h-40 w-full bg-pink-100">
              {brand.offerImage && brand.offerImage.trim() !== "" ? (
                <Image 
                    src={formatPath(brand.offerImage)}
                    alt={brand.name} 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-500" 
                    sizes="(max-width: 768px) 240px, 300px"
                />
                ) : (
                <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                    <span className="text-slate-400 text-xs text-center px-4">Image coming soon...</span>
                </div>
                )}
              {/* Dark Overlay for Text Readability */}
              <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
            </div>

            {/* Brand Content */}
            <div className="absolute bottom-3 left-3 flex items-center gap-3">
              <div className="flex items-center rounded-lg w-auto h-10 bg-white p-1 border border-white/20 shadow-lg">
                 <Image 
                   src={formatPath(brand.logo)}
                   alt={brand.name} 
                   width={40} height={40} 
                   className="p-1 object-scale-down" 
                 />
              </div>
              <div>
                <p className="text-white text-[10px] font-bold uppercase tracking-widest leading-none">
                  {brand.name}
                </p>
                <p className="text-white text-sm font-black mt-0.5">
                  {brand.offerText}
                </p>
              </div>
            </div>
          </div>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}