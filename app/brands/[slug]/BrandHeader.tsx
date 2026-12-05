"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { BrandPageData } from "@/app/brand/[slug]/types";

export default function BrandHeader({ brand }: { brand: BrandPageData }) {
  return (
    <div className="relative h-[65vh] w-full bg-zinc-900 overflow-hidden">
      <Image 
        src={brand.offerImage || "/hero-placeholder.jpg"} 
        alt={brand.name} 
        fill 
        priority 
        className="object-cover opacity-60 scale-105 hover:scale-100 transition-transform duration-3000 ease-out"
      />
      
      <div className="absolute inset-0 bg-linear-to-t from-zinc-950/80 via-transparent to-zinc-950/20" />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        <Badge className="bg-white text-zinc-900 hover:bg-zinc-100 rounded-none px-6 py-1.5 text-[10px] tracking-[0.4em] uppercase mb-8 shadow-2xl border-none">
          Exclusive Brand Room
        </Badge>
        
        <h1 className="text-6xl md:text-8xl font-serif italic text-white tracking-tighter mb-6 drop-shadow-lg">
          {brand.name}
        </h1>
        
        <p className="text-white/80 text-[11px] md:text-xs tracking-[0.3em] uppercase max-w-xl font-medium">
          {brand.offerText || "Premium Dermatological Solutions"}
        </p>
        
        <div className="mt-14 bg-white/5 backdrop-blur-xl border border-white/10 p-8 px-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <p className="text-[10px] uppercase tracking-[0.5em] text-white/50 mb-2 font-bold">Offer of the Week</p>
          <p className="text-xl text-white font-light tracking-widest">GIFT WITH PURCHASE</p>
          <div className="h-px w-8 bg-pink-500 mx-auto my-4" />
          <p className="text-[9px] text-white/40 uppercase tracking-[0.2em]">Orders above ₹2,999</p>
        </div>
      </div>
    </div>
  );
}