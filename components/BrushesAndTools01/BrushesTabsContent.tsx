"use client";
import { useState } from "react";
import Image from "next/image";

export default function BrushesTabsContent({ categories }: { categories: any[] }) {
  const [activeTab, setActiveTab] = useState(categories[0]?.id);
  const activeCategory = categories.find((c) => c.id === activeTab);

  return (
    <div className="px-4">
      {/* Pill Tabs Grid */}
      <div className="grid grid-cols-2 gap-2 mb-10 max-w-md mx-auto">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`py-2 px-4 rounded-full text-xs font-bold transition-all ${
              activeTab === cat.id
                ? "bg-pink-500 text-white shadow-lg shadow-pink-200"
                : "bg-pink-50 text-slate-600"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Category Description */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-slate-800">{activeCategory?.name}</h3>
        <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto">
          {activeCategory?.description}
        </p>
      </div>

      {/* Brand Cards Grid */}
      <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar snap-x">
        {activeCategory?.brands.map((brand: any) => (
          <div 
            key={brand.id}
            className="flex-shrink-0 w-[180px] bg-white border border-slate-100 rounded-3xl p-6 shadow-sm snap-start"
          >
            <div className="relative w-20 h-20 mx-auto mb-4 rounded-full bg-pink-50 flex items-center justify-center overflow-hidden">
               <Image 
                 src={brand.logo || "/placeholder.png"} 
                 alt={brand.name} 
                 width={60} height={60}
                 className="object-contain"
               />
            </div>
            <h4 className="text-sm font-bold text-slate-800 mb-2">{brand.name}</h4>
            <span className="inline-block bg-pink-50 text-pink-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase">
              {activeCategory.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}