"use client";
import { useState } from "react";
import Image from "next/image";
import type { Brand, Category, Product } from "@prisma/client";

type ToolProduct = Product & { brand: Brand | null };
type ToolCategory = Category & { products: ToolProduct[] };

interface ToolsContentProps {
  initialData: ToolCategory[];
}

export default function ToolsContent({ initialData }: ToolsContentProps) {
  const [activeTab, setActiveTab] = useState(initialData[0]?.id ?? "");
  const activeCategory = initialData.find((cat) => cat.id === activeTab) ?? initialData[0];
  const featuredBanners = initialData.slice(0, 3);

  if (initialData.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {featuredBanners.length > 0 && (
        <div className="grid gap-4 px-4 md:grid-cols-3">
          {featuredBanners.map((cat) => {
            const isActive = activeCategory?.id === cat.id;
            const bannerImage = cat.thumbnail || cat.products[0]?.image || "/placeholder.png";

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`group overflow-hidden rounded-4xl border text-left transition-all ${
                  isActive
                    ? "border-rose-400 bg-rose-50 shadow-sm"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <div className="relative aspect-4/3 overflow-hidden">
                  <Image
                    src={bannerImage}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">
                    Tools & Machinery
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">
                    {cat.name}
                  </h3>
                  {cat.description ? (
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {cat.description}
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex overflow-x-auto gap-3 px-4 mb-6 no-scrollbar">
        {initialData.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveTab(cat.id)}
            className={`shrink-0 rounded-full border px-5 py-2 text-xs font-bold transition-all ${
              activeTab === cat.id
                ? "bg-black text-white border-black"
                : "bg-gray-50 text-gray-500 border-gray-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex overflow-x-auto gap-4 px-4 pb-4 no-scrollbar snap-x">
        {activeCategory?.products.map((product) => (
          <div key={product.id} className="w-37.5 shrink-0 snap-start">
            <div className="relative aspect-square bg-slate-50 rounded-2xl p-4 mb-2">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2"
              />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
              {product.brand?.name ?? "Tool store"}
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