// components/home/hero-slider.tsx
import * as React from "react";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { HeroMotionWrapper } from "./hero-motion-wrapper"; // Separate client component for motion

export default async function HeroSlider() {
  // Fetch only active slides from the database
  const slides = await prisma.heroSlider.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  if (slides.length === 0) return null;

  return (
    <div className="w-full bg-white py-6 overflow-hidden lg:p-5">
      <Carousel
        opts={{
          align: "center",
          loop: true,
        }}
        className="w-full relative"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {slides.map((slide) => (
            <CarouselItem 
              key={slide.id} 
              className="pl-2 md:pl-4 basis-[85%] md:basis-[70%] lg:basis-1/3"
            >
              <div className="relative h-100 md:h-125 w-full rounded-3xl overflow-hidden shadow-lg group">
                
                {/* Background Color/Gradient Layer */}
                <div 
                   className={`absolute inset-0 opacity-20 ${slide.bgColor.startsWith('bg-') ? slide.bgColor : ''}`}
                   style={{ backgroundColor: !slide.bgColor.startsWith('bg-') ? slide.bgColor : undefined }}
                />

                {/* Hero Image */}
                <Image
                  src={slide.image} // This points to /admin/hero/filename.jpg
                  alt={slide.title || "Hero slide"}
                  fill
                  className="object-cover z-0 transition-transform duration-700 group-hover:scale-105"
                  priority
                />
                
                {/* Text Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent flex flex-col justify-center px-8 md:px-16 text-white">
                  <HeroMotionWrapper>
                    <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none drop-shadow-lg">
                      {slide.title}
                    </h2>
                    {slide.subtitle && (
                      <p className="text-lg md:text-xl font-medium opacity-90 mt-2 drop-shadow-md">
                        {slide.subtitle}
                      </p>
                    )}
                  </HeroMotionWrapper>
                </div>

                {/* Dynamic Floating Badge */}
                {/* {slide.title && slide.title.includes("%") && (
                  <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden md:flex h-32 w-32 items-center justify-center rounded-full bg-pink-600/90 backdrop-blur-md text-white border-4 border-white/20 rotate-12 shadow-2xl">
                    <div className="text-center">
                      <span className="text-4xl font-black leading-none">
                        {slide.title.match(/\d+%/)?.[0] || "Sale"}
                      </span>
                      <p className="text-[10px] font-bold uppercase">Off</p>
                    </div>
                  </div>
                )} */}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation Arrows */}
        <div className="absolute top-1/2 -translate-y-1/2 left-4 md:left-12 z-20">
          <CarouselPrevious className="h-12 w-12 border-none bg-white/50 backdrop-blur hover:bg-white text-black transition-all" />
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 right-4 md:right-12 z-20">
          <CarouselNext className="h-12 w-12 border-none bg-white/50 backdrop-blur hover:bg-white text-black transition-all" />
        </div>
      </Carousel>
    </div>
  );
}