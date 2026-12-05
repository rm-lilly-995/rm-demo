"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselApi,
} from "@/components/ui/carousel";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { HeroSlider } from "@prisma/client";

// Normalize paths saved as "public/..." or "public\..."
function normalizeSrc(src: string | null | undefined): string {
  if (!src || src.trim() === "") return "/placeholder-hero.png";
  return src.replace(/^public[/\\]/, "/").replace(/\\/g, "/");
}

export default function HeroCarouselClient({
  banners,
}: {
  banners: HeroSlider[];
}) {
  const plugin = React.useRef(
    Autoplay({ delay: 4500, stopOnInteraction: true, playOnInit: true })
  );

  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  if (!banners.length) return null;

  return (
    <section className="w-full px-3 py-4 md:px-6 md:py-6">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{ align: "center", loop: true }}
        className="w-full"
      >
        <CarouselContent className="-ml-3 md:-ml-4">
          {banners.map((slide, index) => {
            const src = normalizeSrc(slide.image);
            const isActive = index === current;

            return (
              <CarouselItem
                key={slide.id}
                className="pl-3 md:pl-4 basis-[92%] md:basis-[80%] lg:basis-[65%]"
              >
                <Link
                  href={slide.link || "/"}
                  className="block group cursor-pointer"
                  tabIndex={isActive ? 0 : -1}
                >
                  {/* Card */}
                  <div
                    className="relative w-full overflow-hidden"
                    style={{
                      height: "clamp(220px, 42vw, 480px)",
                      borderRadius: "24px",
                      background: slide.bgColor?.startsWith("#")
                        ? `linear-gradient(135deg, ${slide.bgColor}cc 0%, ${slide.bgColor}44 60%, #fff0 100%)`
                        : "linear-gradient(135deg, #fde8f0 0%, #e8f5f0 100%)",
                    }}
                  >
                    {/* Soft blob bg for depth */}
                    <div
                      className="absolute -top-10 -right-10 w-72 h-72 rounded-full opacity-30 blur-3xl pointer-events-none"
                      style={{
                        background: slide.bgColor?.startsWith("#")
                          ? slide.bgColor
                          : "#f9a8d4",
                      }}
                    />

                    {/* Product Image — right side, slightly oversized for drama */}
                    <div className="absolute right-0 bottom-0 h-[110%] w-[55%] md:w-[50%]">
                      <Image
                        src={src}
                        alt={slide.title || "Product"}
                        fill
                        className="object-contain object-bottom drop-shadow-2xl transition-transform duration-700 group-hover:scale-105 group-hover:-translate-y-1"
                        priority={index === 0}
                        sizes="(max-width: 768px) 50vw, 35vw"
                      />
                    </div>

                    {/* Left content */}
                    <div className="absolute inset-0 flex flex-col justify-center pl-7 pr-[48%] md:pl-10 md:pr-[45%]">
                      <AnimatePresence mode="wait">
                        {isActive && (
                          <motion.div
                            key={slide.id}
                            initial={{ opacity: 0, x: -18 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="flex flex-col gap-2"
                          >
                            {/* Eyebrow label */}
                            <span
                              className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em]"
                              style={{
                                color: slide.bgColor?.startsWith("#")
                                  ? shiftColor(slide.bgColor, -60)
                                  : "#9d174d",
                              }}
                            >
                              New Collection
                            </span>

                            {/* Title */}
                            <h2
                              className="font-black leading-[1.1] tracking-tight"
                              style={{
                                fontSize: "clamp(1.3rem, 3.5vw, 2.6rem)",
                                color: "#1a1a2e",
                                fontStyle: "italic",
                                textTransform: "uppercase",
                              }}
                            >
                              {slide.title}
                            </h2>

                            {/* Subtitle */}
                            {slide.subtitle && (
                              <p
                                className="font-medium leading-snug opacity-70"
                                style={{
                                  fontSize: "clamp(0.7rem, 1.5vw, 0.95rem)",
                                  color: "#1a1a2e",
                                  maxWidth: "22ch",
                                }}
                              >
                                {slide.subtitle}
                              </p>
                            )}

                            {/* CTA */}
                            <div className="mt-3 md:mt-4">
                              <span
                                className="inline-flex items-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-[0.18em] px-4 py-2 md:px-5 md:py-2.5 rounded-full transition-all duration-300 group-hover:gap-3"
                                style={{
                                  background: "#1a1a2e",
                                  color: "#fff",
                                }}
                              >
                                Shop Now
                                <svg
                                  width="12"
                                  height="12"
                                  viewBox="0 0 12 12"
                                  fill="none"
                                >
                                  <path
                                    d="M2 6h8M6 2l4 4-4 4"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Scale-down overlay for inactive slides */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-white/30 rounded-3xl pointer-events-none transition-opacity duration-300" />
                    )}
                  </div>
                </Link>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-4">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => api?.scrollTo(i)}
              className="transition-all duration-300 rounded-full"
              style={{
                width: i === current ? "24px" : "7px",
                height: "7px",
                background: i === current ? "#1a1a2e" : "#d1d5db",
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </Carousel>
    </section>
  );
}

// Darkens a hex color by `amount` for eyebrow text
function shiftColor(hex: string, amount: number): string {
  try {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
    const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  } catch {
    return "#9d174d";
  }
}