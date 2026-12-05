"use client";

import { Button } from "@/components/ui/button";
import { Ticket } from "lucide-react";

export default function TopOfferBanners() {
  return (
    <div className="py-4 md:py-20 bg-white">
      
      {/* Section 1: Coupon Style Banner */}
      <div className="grid-cols-2 gap-4 hidden md:grid container mx-auto px-4">
      <div className="relative w-full bg-gradient-to-r from-pink-400 to-pink-600 rounded-2xl overflow-hidden flex items-center justify-between p-4 md:p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full rotate-12">
            <Ticket className="w-8 h-8 text-yellow-300 fill-current" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black italic">GET EXTRA 15% OFF</h2>
            <p className="text-xs md:text-sm font-medium opacity-90">On Your 1st Purchase</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="bg-black/20 px-3 py-1 rounded-md border border-white/30 text-[10px] font-bold">
            USE CODE: <span className="text-yellow-300">NEW15</span>
          </div>
          <span className="text-[9px] opacity-70 italic uppercase">Up to $500</span>
        </div>
      </div>
      <div className="relative w-full bg-gradient-to-r from-pink-400 to-pink-600 rounded-2xl overflow-hidden flex items-center justify-between p-4 md:p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full rotate-12">
            <Ticket className="w-8 h-8 text-yellow-300 fill-current" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black italic">GET EXTRA 15% OFF</h2>
            <p className="text-xs md:text-sm font-medium opacity-90">On Your 1st Purchase</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="bg-black/20 px-3 py-1 rounded-md border border-white/30 text-[10px] font-bold">
            USE CODE: <span className="text-yellow-300">NEW15</span>
          </div>
          <span className="text-[9px] opacity-70 italic uppercase">Up to $500</span>
        </div>
      </div>
    </div>
      {/* Section 2: Large Hero Promotion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         <div className="relative h-64 rounded-3xl bg-[#E8F4F8] overflow-hidden flex items-center p-8 group">
            <div className="z-10 max-w-[50%]">
               <h3 className="text-gray-500 font-bold text-xs uppercase tracking-tighter">Winter-Ready</h3>
               <h2 className="text-3xl font-black text-[#1A4D66] mt-1 leading-tight">HAIRCARE</h2>
               <p className="text-sm font-bold text-[#1A4D66] mt-4">Up To 50% Off</p>
               <Button className="mt-4 bg-white text-pink-600 hover:bg-pink-600 hover:text-white rounded-full font-bold px-6 h-10 shadow-sm transition-all">
                 Shop Now →
               </Button>
            </div>
            {/* Background images or floating products would go here */}
            <div className="absolute right-4 bottom-0 w-1/2 h-full bg-[url('/hair-products.png')] bg-contain bg-no-repeat bg-bottom group-hover:scale-105 transition-transform duration-500" />
         </div>
      </div>

    </div>
  );
}