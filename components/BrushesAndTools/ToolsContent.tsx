"use client";
import { useState } from "react";
import Image from "next/image";

export default function ToolsContent({ initialData }: { initialData: any[] }) {
  const [activeTab, setActiveTab] = useState(initialData[0]?.id);

  const activeCategory = initialData.find((cat) => cat.id === activeTab);

  return (
    <div>
      {/* Scrollable Tabs */}
      <div className="flex overflow-x-auto gap-3 px-4 mb-6 no-scrollbar">
        {initialData.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`flex-shrink-0 px-5 py-2 rounded-full text-xs font-bold border transition-all ${
              activeTab === cat.id
                ? "bg-black text-white border-black"
                : "bg-gray-50 text-gray-500 border-gray-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Horizontal Product Scroll */}
      <div className="flex overflow-x-auto gap-4 px-4 pb-4 no-scrollbar snap-x">
        {activeCategory?.products.map((product:any) => (
          <div key={product.id} className="w-[150px] flex-shrink-0 snap-start">
            <div className="relative aspect-square bg-slate-50 rounded-2xl p-4 mb-2">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2"
              />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
              {product.brand.name}
            </p>
            <h3 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-tight">
              {product.name}
            </h3>
            <p className="text-sm font-black mt-1">₹{product.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
}