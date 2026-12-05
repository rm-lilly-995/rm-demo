// components/Hero/hero-banner.tsx (Server Component)
import { prisma } from "@/lib/prisma";
import HeroCarousel from "./HeroCarousel";

interface BannerWithRedirection {
  id: string;
  title: string | null;
  image: string;
  isActive: boolean;
  order: number;
  link: string;
}

export default async function HeroBanner() {
  const banners = await prisma.heroSlider.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  if (!banners || banners.length === 0) return null;

  const bannersWithRedirection: BannerWithRedirection[] = banners.map((banner) => ({
    id: banner.id,
    title: banner.title,
    image: banner.image,
    isActive: banner.isActive,
    order: banner.order,
    link: banner.link ?? "/shop",
  }));

  return (
    <section className="w-full relative">
      <HeroCarousel banners={bannersWithRedirection} />
    </section>
  );
}