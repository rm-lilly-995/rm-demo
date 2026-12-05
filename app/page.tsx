
import dynamic from "next/dynamic";

const CategoryBar = dynamic(() => import("@/components/categories/TopCategoryBar"), {
  loading: () => <div className="h-16 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
const HeroBanner = dynamic(() => import("@/components/Hero/hero-banner"), {
  loading: () => <div className="h-80 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
const OffersCarousel = dynamic(() => import("@/components/offers/offers/offers-carousel"), {
  loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
const DealOfTheDay = dynamic(() => import("@/components/DealOfTheDay/DealOfTheDay"), {
  loading: () => <div className="h-64 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
const NewArrivalProducts = dynamic(() => import("@/components/NewArrivals/NewArrivalProducts"), {
  loading: () => <div className="h-64 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
const BestSellers = dynamic(() => import("@/components/BestSellers/BestSellers"), {
  loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" />,
});
const BrandPromoSection = dynamic(() => import("@/components/BrandOfferBanner/BrandOfferBanner"), { loading: () => <div className="h-40 bg-zinc-100 animate-pulse rounded-2xl" /> });
const BrushesAndTools = dynamic(() => import("@/components/BrushesAndTools/ToolsSection"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
import { CategoryBarSkeleton } from "@/components/categories/category-bar-skeleton";
import { CouponBanner } from "@/components/CouponBanner/CouponBanner";
import DailyEssentials from "@/components/DailyEssentials/DailyEssentials";
const DailyMustHaves = dynamic(() => import("@/components/DailyMustHaves/daily-must-haves"), {
  loading: () => <div className="h-64 bg-zinc-100 animate-pulse rounded-2xl mx-4" />,
});
import BrandOfTheDay from "@/components/DealOfTheDay/BrandOfTheDay";
import HeroSliderServer from "@/components/Hero/hero-slider-server";
import HeroSlider from "@/components/Hero/HeroSlider";
import NewArrivals from "@/components/NewArrivals/NewArrivals";
import TopOfferBanners from "@/components/offers/TopOfferBanners";
import PopularThisSeason from "@/components/PopularThisSeason/PopularThisSeason";
const PromotionSections = dynamic(() => import("@/components/Promotions/offers/promotion-sections"), { loading: () => <div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" /> });
const CategoryOfferSections = dynamic(() => import("@/components/Promotions/CategoryOfferSections"), { loading: () => <div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" /> });
const MakeupOfferSection = dynamic(() => import("@/components/Promotions/MakeupOfferSection"), { loading: () => <div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" /> });
const ShopByBrands = dynamic(() => import("@/components/ShopByBrands/ShopByBrands"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
const ShopByCollections = dynamic(() => import("@/components/ShopByCollections/ShopByCollections"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
const ToolsSection = dynamic(() => import("@/components/ToolsSection/ToolsSection"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
const TopBrands = dynamic(() => import("@/components/TopBrands/TopBrands"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
const TopRatedSection = dynamic(() => import("@/components/TopRatedSection/TopRatedSection"), { loading: () => <div className="h-48 bg-zinc-100 animate-pulse rounded-2xl" /> });
// import TopHero from "@/components/Hero/TopHero";
import { Suspense } from "react";

export default function Home() {
  return (
    <>
      {/* <HeroSlider /> */}
      <HeroBanner />
      {/* <HeroSliderServer /> */}
      <Suspense fallback={<CategoryBarSkeleton />}>
        <CategoryBar />
      </Suspense>
      {/* <OffersCarousel /> */}
      {/* <DealOfTheDay /> */}
      {/* <BrandOfTheDay /> */}
      <NewArrivalProducts />

      {/* Added the Dynamic Promotion Banners here */}
      <Suspense fallback={<div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" />}>
        <PromotionSections />
      </Suspense>
      {/* <Suspense fallback={<div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" />}>
        <MakeupOfferSection />
      </Suspense> */}
      <Suspense fallback={<div className="h-64 bg-zinc-100 animate-pulse mx-4 rounded-2xl" />}>
        <CategoryOfferSections />
      </Suspense>
      {/* <BrandPromoSection /> */}
      <ShopByBrands />
      <BestSellers />
      {/* <TopOfferBanners /> */}
      {/* <NewArrivals /> */}
      <DailyMustHaves />
      <TopRatedSection />
      {/* <CouponBanner /> */}
      <TopBrands />
      {/* <PopularThisSeason /> */}
      {/* <ShopByCollections /> */}
      {/* <DailyEssentials /> */}
      <ToolsSection />
      <BrushesAndTools />
    </>
  );
}
