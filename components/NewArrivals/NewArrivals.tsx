"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

const NEW_PRODUCTS = [
  { id: 1, name: "Hot Shot Blush", brand: "MORPHE", img: "/morphe-blush.jpg" },
  { id: 2, name: "Gentle Facial Cleanser", brand: "sebamed", img: "/sebamed.jpg" },
  { id: 3, name: "Rice Toner", brand: "I'M FROM", img: "/toner.jpg" },
  // Add up to 10 products here...
];

export default function NewArrivals() {
  return (
    <section className="w-full bg-white py-8">
      {/* Header with Gradient Background */}
      <div className="mx-4 mb-6 p-6 rounded-t-3xl bg-gradient-to-b from-pink-50 to-white text-center">
        <h2 className="text-2xl font-black text-slate-800 flex items-center justify-center gap-2">
          New At <span className="italic text-pink-600 font-serif">Glowvia</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1 font-medium">
          Latest Beauty Arrivals Youll Want To Own
        </p>
      </div>

      {/* Scrollable Product Row */}
      <div className="flex overflow-x-auto gap-4 px-4 pb-6 no-scrollbar snap-x">
        {NEW_PRODUCTS.map((product) => (
          <div 
            key={product.id} 
            className="flex-shrink-0 w-[160px] md:w-[200px] snap-start group"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-pink-50/30 p-4 border border-transparent group-hover:border-pink-200 transition-all">
              {/* Brand Logo/Text */}
              <p className="text-[10px] font-black uppercase tracking-widest text-center mb-2">
                {product.brand}
              </p>
              
              <div className="relative w-full h-full">
                <Image
                  src={product.img}
                  alt={product.name}
                  fill
                  className="object-contain mix-blend-multiply"
                />
              </div>

              {/* Product Name Label Overlay */}
              <div className="absolute bottom-2 left-2 right-2 bg-white/80 backdrop-blur-sm py-1 rounded-md">
                 <p className="text-[10px] font-bold text-center text-gray-700 truncate px-1">
                   {product.name}
                 </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Centered View All Button */}
      <div className="px-4 mt-2">
        <Button 
          variant="outline" 
          className="w-full rounded-full border-pink-400 text-pink-600 font-bold hover:bg-pink-50 transition-colors py-6"
        >
          View All <ChevronRight className="ml-1 w-4 h-4" />
        </Button>
      </div>
    </section>
  );
}