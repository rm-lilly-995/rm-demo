import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

type DailyCategory = {
  id: string;
  name: string;
  bgColor: string | null;
  textColor: string | null;
  thumbnail: string | null;
};

export default async function DailyEssentials() {
  // Fetching 12 essentials (6 columns x 2 rows)
  const categories: DailyCategory[] = await prisma.category.findMany({
    take: 12,
  });

  const formatPath = (path: string | null) => {
    if (!path) return "/placeholder-logo.png";
    if (path.startsWith("http") || path.startsWith("/")) return path;
    return `/${path}`;
  };

  const getColorValue = (color: string | null | undefined) => color ?? undefined;

  return (
    <section className="py-4 md:py-20 bg-white">
      <h2 className="text-xl font-bold text-slate-900 px-4 mb-5">
        Need Help Choosing? Start Here!
      </h2>

      {/* Horizontal Scroll Container */}
      <div className="flex overflow-x-auto gap-4 px-4 pb-6 no-scrollbar snap-x">
        <div className="grid grid-rows-2 grid-flow-col gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              style={{ backgroundColor: getColorValue(cat.bgColor) }}
              className="relative w-[140px] h-[140px] rounded-3xl p-4 flex flex-col justify-between snap-start overflow-hidden group cursor-pointer"
            >
              {/* Category Name */}
              <h3 
                style={{ color: getColorValue(cat.textColor) }}
                className="text-xs font-bold leading-tight z-10 w-2/3"
              >
                {cat.name}
              </h3>

              {/* Action Icon */}
              <div 
                style={{ borderColor: getColorValue(cat.textColor) }}
                className="w-6 h-6 rounded-full border flex items-center justify-center z-10"
              >
                <ArrowRight size={12} style={{ color: getColorValue(cat.textColor) }} />
              </div>

              {/* Product Image (Positioned Bottom Right) */}
              <div className="absolute -bottom-2 -right-2 w-24 h-24 transition-transform group-hover:scale-110">
                <Image
                  src={formatPath(cat.thumbnail)}
                  alt={cat.name}
                  fill
                  className="object-contain object-bottom-right mix-blend-darken"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}