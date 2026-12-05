"use client";

import Image from "next/image";

const CATEGORIES = [
  { id: 1, name: "New!", img: "/images/top-categories/new.png" },
  { id: 2, name: "Haircare", img: "/images/top-categories/new.png" },
  { id: 3, name: "Makeup", img: "/images/top-categories/new.png" },
  { id: 4, name: "Skincare", img: "/images/top-categories/new.png" },
  { id: 5, name: "Wellness", img: "/images/top-categories/new.png" },
  { id: 6, name: "Bath & Body", img: "/images/top-categories/new.png" },
  { id: 7, name: "Fragrance", img: "/images/top-categories/new.png" },
];

export default function CategoryBar() {
  return (
    <div className="w-full bg-white py-4">
      {/* Scrollable Container */}
      <div className="flex overflow-x-auto scrollbar-hide px-4 gap-6 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="flex flex-col items-center flex-shrink-0 cursor-pointer group">
            <div className="relative w-16 h-12 md:w-20 md:h-16 rounded-xl overflow-hidden border border-gray-100 shadow-sm group-hover:border-pink-300 transition-all">
              <Image
                src={cat.img}
                alt={cat.name}
                fill
                className="object-cover"
              />
            </div>
            <span className="text-[11px] md:text-xs font-medium mt-2 text-gray-600 group-hover:text-pink-600 transition-colors">
              {cat.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}