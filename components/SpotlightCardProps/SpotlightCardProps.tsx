import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

interface SpotlightCardProps {
  brand: string;
  title: string;
  offer: string;
  image: string;
}

export function SpotlightCard({ brand, title, offer, image }: SpotlightCardProps) {
  return (
    <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden group shadow-md hover:shadow-xl transition-shadow cursor-pointer">
      {/* Background Image */}
      <Image
        src={image}
        alt={title}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      
      {/* Dark Gradient Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-center p-6 text-white space-y-1">
        <span className="text-xs font-bold uppercase tracking-widest opacity-80">
          {brand}
        </span>
        <h3 className="text-2xl md:text-3xl font-black leading-tight italic max-w-[60%]">
          {title}
        </h3>
        <p className="text-sm font-bold text-yellow-300 mt-2">
          {offer}
        </p>
        
        <Button size="sm" className="mt-4 w-fit bg-white text-pink-600 hover:bg-pink-50 rounded-full font-bold px-6 py-5 shadow-lg group">
          Shop Now
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}