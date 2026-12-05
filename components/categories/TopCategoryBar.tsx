// components/home/category-bar.tsx
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

function sortCategoriesByLength(categories: Array<{
  id: string;
  name: string | null;
  bgColor?: string | null;
  textColor?: string | null;
  thumbnail?: string | null;
  isActive?: boolean | null;
  deletedAt?: Date | null;
}>) {
  return [...categories].sort((a, b) => {
    const aName = a.name?.trim() || "";
    const bName = b.name?.trim() || "";

    const lengthDiff = aName.length - bName.length;
    if (lengthDiff !== 0) return lengthDiff;

    return aName.localeCompare(bName);
  });
}

export default async function CategoryBar() {
  const categories = await prisma.category.findMany({
    where: { 
      isActive: true,
      deletedAt: null 
    },
  });

  const orderedCategories = sortCategoriesByLength(categories);

  if (orderedCategories.length === 0) return null;

  return (
    <section className="w-full bg-gradient-to-b from-white to-gray-50 py-6 border-b border-gray-100 overflow-hidden shadow-sm">
      {/* Scrollbar-hide logic using a standard style tag (build-safe) */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slide { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        .animate-slide { animation: slide 20s linear infinite; }
      `}</style>

      <div className="max-w-7xl mx-auto flex overflow-x-auto px-4 gap-2 md:gap-6 hide-scrollbar scroll-smooth">
        {orderedCategories.map((cat) => (
          <Link 
            href={`/category/${cat.id}`} 
            key={cat.id} 
            className="flex flex-col items-center shrink-0 cursor-pointer group w-20 md:w-28 transition-transform duration-300 hover:scale-110"
          >
            {/* Modern card design with gradient border */}
            <div 
              className="relative w-16 h-16 md:w-24 md:h-20 rounded-lg overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1 border border-gray-100 group-hover:border-gray-200 bg-gradient-to-br from-gray-50 to-white"
              style={{ background: `linear-gradient(135deg, ${cat.bgColor || '#f3f4f6'} 0%, ${cat.bgColor || '#f3f4f6'}20 100%)` }}
            >
              <Image
                src={cat.thumbnail || "/images/placeholder.png"} 
                alt={cat.name || "Category"}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-125"
                sizes="(max-width: 768px) 80px, 96px"
              />
            </div>

            <span 
              className="text-xs font-semibold mt-3 text-center leading-tight transition-all duration-300 group-hover:text-pink-600 truncate max-w-[80px] md:max-w-[100px]"
              style={{ color: cat.textColor || '#374151' }}
            >
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}