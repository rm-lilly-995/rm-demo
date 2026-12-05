// components/Hero/HeroCarousel.tsx
"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay"; // 
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from "@/components/ui/carousel";
import Image from "next/image";
import Link from "next/link";

interface Banner {
  id: string;
  image: string;
  link: string;
  title?: string | null;
}

export default function HeroCarousel({ banners }: { banners: Banner[] }) {
  // 1. Initialize the Autoplay plugin
  const plugin = React.useRef(
    Autoplay({ 
      delay: 4000,           // 4 seconds per slide
      stopOnInteraction: false, // Keep sliding even if user clicks
      playOnInit: true 
    })
  );

  return (
    <Carousel
      plugins={[plugin.current]}
      className="w-full"
      // 2. Optional: Pause when the user hovers to let them read the brand offer
      onMouseEnter={plugin.current.stop}
      onMouseLeave={plugin.current.reset}
      opts={{
        loop: true, // Seamless infinite loop
        align: "start",
      }}
    >
      <CarouselContent className="ml-0">
        {banners.map((banner) => (
          <CarouselItem key={banner.id} className="pl-0">
            <Link href={banner.link || "/shop"} className="block">
              <div className="relative aspect-square md:aspect-21/9 w-full overflow-hidden">
                <Image
                  src={banner.image}
                  alt={banner.title || "Brand Offer"}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover transition-transform duration-1000 hover:scale-105"
                />
                
                {/* Branding Gradient for better text readability */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                
              </div>
            </Link>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}