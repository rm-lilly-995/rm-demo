// components/home/hero-slider.tsx
import * as React from "react";
import { prisma } from "@/lib/prisma";
import HeroCarouselClient from "./HeroCarouselClient";

export default async function HeroSliderServer() {
  const slides = await prisma.heroSlider.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  if (!slides || slides.length === 0) return null;

  // Prisma data flows directly into the Client component
  return (
    <section className="relative overflow-hidden">
      <HeroCarouselClient banners={slides} />
    </section>
  );
}