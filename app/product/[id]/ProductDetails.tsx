"use client";

import { useState, useEffect, useRef, useMemo, useTransition, useCallback } from "react";
import { ProductMediaPreview } from "@/components/ProductMediaPreview";
import {
  Heart,
  Share2,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, Brand, Category, ProductVariant } from "@prisma/client";

// Shadcn UI Components
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { AddToCartButtons } from "@/components/addToCartWithQnty/AddToCartButtons";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { useWishlistStore } from "@/store/use-wishlist-store";
import { toggleWishlistAction } from "@/lib/actions/wishlist/wishlist";
import { toast } from "sonner";
import { LoginWarningDialog } from "@/components/LoginWarningDialog/LoginWarningDialog";

function DescriptionWithSeeMore({ html, fallback }: { html?: string | null; fallback?: string }) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useCallback(() => setExpanded(v => !v), []);

  if (!html) return <p className="text-sm text-zinc-600">{fallback}</p>;

  return (
    <div>
      {expanded ? (
        <RichTextContent html={html} />
      ) : (
        <div>
          <div className="line-clamp-3">
            <RichTextContent html={html} />
          </div>
          <Button variant="link" size="sm" onClick={toggle} className="px-0 mt-2 text-pink-500 hover:text-pink-600">
            See more
          </Button>
        </div>
      )}
      {expanded && (
        <Button variant="link" size="sm" onClick={toggle} className="px-0 mt-2 text-pink-500 hover:text-pink-600">
          See less
        </Button>
      )}
    </div>
  );
}

interface ReviewStats {
  average: number;
  total: number;
}

interface ProductWithRelations extends Omit<Product, "images"> {
  brand: Brand;
  category?: Category | null;
  images: string[] | unknown;
  variants: ProductVariant[];
}

export default function ProductDetails({
  product,
  reviewStats,
}: {
  product: ProductWithRelations;
  reviewStats?: ReviewStats;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  const hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const wishlistIds = useWishlistStore((state) => state.wishlistIds);
  const toggleLocal = useWishlistStore((state) => state.toggleLocal);
  const isWishlisted = hasHydrated ? wishlistIds.includes(product.id) : false;

  const handleWishlistToggle = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    toggleLocal(product.id);

    startTransition(async () => {
      try {
        const result = await toggleWishlistAction(product.id);

        if (result?.action === "added") {
          toast.success("Added to wishlist");
        } else if (result?.action === "removed") {
          toast.success("Removed from wishlist");
        } else if (result?.error === "UNAUTHORIZED") {
          toggleLocal(product.id);
          setShowLoginAlert(true);
        }
      } catch {
        toggleLocal(product.id);
        toast.error("Connection error");
      }
    });
  }, [product.id, startTransition, toggleLocal]);
  
  // 1. Variant State Management
  // Initialize with the default variant or the first available one
  const defaultVariant = useMemo(() => 
    product.variants.find(v => v.isDefault) || product.variants[0], 
  [product.variants]);
  
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(defaultVariant || null);

  const handleShare = useCallback(async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: product.name,
      text: `Check out this product: ${product.name}`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        window.alert("Product link copied to clipboard");
      } else {
        window.prompt("Copy this link", shareUrl);
      }
    } catch (error) {
      console.error("Share failed", error);
    }
  }, [product.name]);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!api) return;
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  // Scroll detection for sticky bar
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  // 2. Dynamic Data Calculations
  const images = Array.isArray(product.images) ? (product.images as string[]) : ["/placeholder.png"];
  
  // Prices update based on the selected variant
  const displayPrice = selectedVariant ? Number(selectedVariant.price) : Number(product.price);
  const displayOriginalPrice = selectedVariant ? Number(selectedVariant.originalPrice) : Number(product.originalPrice);
  const discountPercent = displayOriginalPrice > displayPrice 
    ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100) 
    : 0;
  const savings = displayOriginalPrice > displayPrice ? displayOriginalPrice - displayPrice : 0;

  return (
    <div className="relative min-h-screen bg-(--gv-vellum) pb-16 selection:bg-(--gv-lacquer)/10">
      <div className="max-w-350 mx-auto px-4 lg:px-8 pt-8 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-24">
          
          {/* LEFT: IMAGES */}
          <div className="space-y-6">
            <div className="relative group">
              <Carousel setApi={setApi} className="w-full">
                <CarouselContent>
                  {images.map((img, idx) => (
                    <CarouselItem key={idx}>
                      <div className="relative aspect-3/3 rounded-[2rem] overflow-hidden bg-(--gv-vellum) border border-(--gv-border)">
                        <ProductMediaPreview
                          url={img}
                          alt={product.name}
                          priority={idx === 0}
                          autoPlay={current === idx}
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="rounded-full border border-(--gv-border) bg-(--gv-vellum) shadow-[0_18px_45px_rgba(43,20,32,0.14)]"
                    onClick={() => api?.scrollPrev()}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="rounded-full border border-(--gv-border) bg-(--gv-vellum) shadow-[0_18px_45px_rgba(43,20,32,0.14)]"
                    onClick={() => api?.scrollNext()}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </Carousel>
              <div className="flex justify-center gap-2 mt-6">
                {images.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      current === idx ? "w-8 bg-(--gv-ink)" : "w-2 bg-(--gv-border)"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: CONTENT */}
          <div className="flex flex-col space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-(--gv-lacquer)">
                    {product.brand.name}
                  </span>
                  <h2 className="text-sm lg:text-5xl font-normal tracking-wide mt-2 text-(--gv-ink) leading-tight">
                    {product.name}
                  </h2>
                  {reviewStats ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-(--gv-muted)">
                      <div className="inline-flex items-center gap-1 rounded-full bg-(--gv-vellum) px-3 py-1">
                        <span className="font-semibold text-(--gv-ink)">{reviewStats.average.toFixed(1)}</span>
                        <span className="text-(--gv-muted)">/ 5</span>
                      </div>
                      <div className="inline-flex items-center gap-1 text-(--gv-lacquer)">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={cn(
                              star <= Math.round(reviewStats.average)
                                ? "fill-current text-(--gv-lacquer)"
                                : "text-(--gv-border)"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-xs uppercase tracking-[0.25em] text-(--gv-muted)">
                        {reviewStats.total} review{reviewStats.total !== 1 ? "s" : ""}
                      </span>
                    </div>
                  ) : null}
                </div>
                <div className="flex gap-2">
                   <Button
                     variant="outline"
                     size="icon"
                     className="rounded-full border-(--gv-border) text-(--gv-ink)"
                     onClick={handleShare}
                   >
                     <Share2 className="w-4 h-4" />
                   </Button>
                   <Button 
                    variant="outline" 
                    size="icon" 
                    disabled={isPending}
                    className={cn(
                      "rounded-full transition-all border-(--gv-border) text-(--gv-ink)",
                      isWishlisted && "bg-(--gv-lacquer-hover)/15 border-(--gv-lacquer) text-(--gv-lacquer)"
                    )}
                    onClick={handleWishlistToggle}
                   >
                    <Heart className={cn("w-4 h-4 transition-colors", isWishlisted && "fill-current")}/>
                   </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
                <div className="flex items-baseline text-(--gv-ink)">
                  <IndianRupee className="h-5 w-5" />
                  <span className="text-2xl sm:text-2xl font-extrabold tracking-tighter ml-1">{displayPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-3">
                  {displayOriginalPrice > displayPrice && (
                    <span className="text-sm text-(--gv-muted) line-through decoration-(--gv-border)">
                      ₹{displayOriginalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <Badge className="bg-(--gv-lacquer) text-(--gv-vellum) border-none px-3 py-1">
                      {discountPercent}% OFF
                    </Badge>
                  )}
                  {savings > 0 && <span className="text-sm text-(--gv-success) font-semibold">You save ₹{savings.toLocaleString('en-IN')}</span>}
                </div>
                <div className="text-[11px] text-(--gv-muted) mt-1">Inclusive of all taxes</div>
              </div>
            </div>

            {/* 3. VARIANT SELECTION SECTION */}
            {product.variants && product.variants.length > 0 && (
              <div className="">
                <div className="flex justify-between items-center">
                  {selectedVariant?.stockCount === 0 && (
                    <span className="text-[10px] font-bold text-(--gv-danger) uppercase">Out of Stock</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.sort((a, b) => a.order - b.order).map((variant) => {
                    const isActive = selectedVariant?.id === variant.id;
                    const isOutOfStock = variant.stockCount <= 0;
                    const isLowStock = !isOutOfStock && variant.stockCount > 0 && variant.stockCount <= 5;
                    
                    return (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        aria-pressed={isActive}
                        title={isOutOfStock ? "Out of stock" : `${variant.stockCount} in stock`}
                        disabled={isOutOfStock}
                        className={cn(
                            "group relative px-2 py-1.5 rounded-xl transition-all duration-200 min-w-14 flex flex-col items-center text-xs gap-0.5",
                            isActive 
                              ? "bg-linear-to-b from-(--gv-lacquer-hover)/10 to-(--gv-vellum) border border-(--gv-lacquer) text-(--gv-lacquer) shadow-[0_15px_40px_rgba(160,42,60,0.12)] ring-1 ring-(--gv-lacquer)/15" 
                              : "bg-(--gv-vellum) text-(--gv-charcoal) hover:bg-(--gv-vellum)/90",
                            isOutOfStock && "opacity-60 cursor-not-allowed grayscale-[0.35]"
                          )}
                      >
                          <span className="text-xs font-semibold leading-none">{variant.label}</span>
                          <span className="text-[10px] opacity-60 mt-1">₹{variant.price}</span>
                          {isLowStock && <span className="text-[10px] text-(--gv-danger) mt-1">Only {variant.stockCount} left</span>}
                          {isActive && (
                            <div className="absolute -top-2 -right-2 h-4 w-4 bg-(--gv-lacquer) rounded-full border-2 border-(--gv-vellum) flex items-center justify-center text-(--gv-vellum) text-[10px] font-bold">✓</div>
                          )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MAIN ACTION SECTION (Sentinel) */}
            <div ref={sentinelRef} className="space-y-6 pt-4">
              <AddToCartButtons 
                productId={product.id} 
                variantId={selectedVariant?.id} 
                selectedPrice={displayPrice}
                disabled={selectedVariant ? selectedVariant.stockCount === 0 : false}
              />
              
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center p-3 rounded-xl bg-(--gv-vellum) border border-(--gv-border)">
                  <Truck className="w-4 h-4 mb-1 text-(--gv-muted)" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-(--gv-ink)">Free Shipping</span>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-(--gv-vellum) border border-(--gv-border)">
                  <RotateCcw className="w-4 h-4 mb-1 text-(--gv-muted)" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-(--gv-ink)">7 Day Return</span>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-(--gv-vellum) border border-(--gv-border)">
                  <ShieldCheck className="w-4 h-4 mb-1 text-(--gv-muted)" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-(--gv-ink)">100% Genuine</span>
                </div>
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <DescriptionWithSeeMore html={product.description} fallback="No description available." />
            </div>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="spec" className="border-(--gv-border)">
                <AccordionTrigger className="text-[11px] font-bold uppercase tracking-widest text-(--gv-ink)">How to Use</AccordionTrigger>
                <AccordionContent>
                  <RichTextContent
                    html={product.howToUse}
                    fallback="Apply as directed for best results."
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="benefits" className="border-(--gv-border)">
                <AccordionTrigger className="text-[11px] font-bold uppercase tracking-widest text-(--gv-ink)">Key Benefits</AccordionTrigger>
                <AccordionContent>
                  <RichTextContent html={product.benefits} />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ingredients" className="border-(--gv-border)">
                <AccordionTrigger className="text-[11px] font-bold uppercase tracking-widest text-(--gv-ink)">Ingredients</AccordionTrigger>
                <AccordionContent>
                  <RichTextContent html={product.ingredients} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* STICKY BOTTOM BAR */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-100 bg-(--gv-vellum)/95 backdrop-blur-xl border-t border-(--gv-border) p-4 transition-all duration-500",
          showSticky ? "translate-y-0 shadow-[0_-10px_40px_rgba(43,20,32,0.14)]" : "translate-y-full opacity-0"
        )}
      >
        <div className="max-w-350 mx-auto flex items-center justify-between gap-4 px-4 md:px-8">
          <div className="hidden sm:flex items-center gap-3">
            <div className="relative h-12 w-10 rounded-lg overflow-hidden border border-(--gv-border)">
              <ProductMediaPreview url={images[0]} alt={product.name} />
            </div>
            <div>
              <p className="text-sm font-bold truncate max-w-50 text-(--gv-ink)">
                {product.name} {selectedVariant && <span className="text-(--gv-muted)">({selectedVariant.label})</span>}
              </p>
              <div className="flex items-center font-bold text-(--gv-lacquer)">
                <IndianRupee className="h-3 w-3" />
                <span className="text-sm">{displayPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 max-w-100 ml-auto">
            <AddToCartButtons 
              productId={product.id} 
              variantId={selectedVariant?.id}
              selectedPrice={displayPrice}
              className="h-12" 
              disabled={selectedVariant ? selectedVariant.stockCount === 0 : false}
            />
          </div>
        </div>
      </div>

      <LoginWarningDialog open={showLoginAlert} setOpen={setShowLoginAlert} />
    </div>
  );
}