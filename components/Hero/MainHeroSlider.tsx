"use client";

import { motion } from "framer-motion"; // Add this line
import * as React from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const HERO_OFFERS = [
  {
    id: 1,
    title: "UP TO 20% OFF",
    subtitle: "On Luxury Skincare",
    img: "/images/brand-offers/mac/mac.png", // Pink themed image
    color: "bg-pink-600",
  },
  {
    id: 2,
    title: "BUY 1 GET 1",
    subtitle: "New Year Makeup Sale",
    img: "/images/MainHerorSlider/01.png",
    color: "bg-purple-600",
  },
  {
    id: 3,
    title: "BUY 1 GET 1",
    subtitle: "New Year Makeup Sale",
    img: "/images/MainHerorSlider/02.png",
    color: "bg-purple-600",
  },
  // {
  //   id: 3,
  //   title: "FREE SHIPPING",
  //   subtitle: "On all orders above $50",
  //   img: "/offer3.jpg",
  //   color: "bg-blue-600",
  // },
];

export default function HeroSlider() {
  return (
    <div className="w-full bg-white py-6 overflow-hidden">
      <Carousel
        opts={{
          align: "center", // Keeps the active image in the middle
          loop: true,
        }}
        className="w-full relative"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {HERO_OFFERS.map((offer) => (
            <CarouselItem 
              key={offer.id} 
              className="pl-2 md:pl-4 basis-[85%] md:basis-[75%] lg:basis-[70%]"
            >
              <div className="relative h-[400px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-lg group">
                {/* Background Image */}
                <Image
                  src={offer.img}
                  alt={offer.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  priority
                />
                
                {/* Text Overlay (Nykaa Style) */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent flex flex-col justify-center px-8 md:px-16 text-white">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* <h3 className="text-xl font-bold uppercase tracking-widest text-pink-300">
                      Limited Time
                    </h3> */}
                    {/* <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none">
                      {offer.title}
                    </h2>
                    <p className="text-lg md:text-xl font-medium opacity-90">
                      {offer.subtitle}
                    </p> */}
                    {/* <Button className="mt-4 bg-white text-black hover:bg-pink-600 hover:text-white rounded-full px-8 py-6 text-lg font-bold">
                      Shop Now
                    </Button> */}
                  </motion.div>
                </div>

                {/* The "20%" floating badge on the right side */}
                <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden md:flex h-32 w-32 items-center justify-center rounded-full bg-pink-600/90 backdrop-blur-md text-white border-4 border-white/20 rotate-12">
                   <div className="text-center">
                     <span className="text-4xl font-black leading-none">20%</span>
                     <p className="text-[10px] font-bold uppercase">Off</p>
                   </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation Arrows - Styled for Beauty Store */}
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