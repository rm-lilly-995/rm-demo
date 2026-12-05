"use client";

import Image from "next/image";
import Link from "next/link"; // Added Link for routing
import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, Brand } from "@prisma/client";

// Shadcn UI Components
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import AddToCartButton from "@/components/AddToCartButton/AddToCartButton";

interface ProductWithBrand extends Omit<Product, "images"> {
  brand: Brand;
  images: string[] | unknown;
}

interface ProductGridProps {
  products: ProductWithBrand[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="py-32 flex flex-col items-center justify-center text-muted-foreground w-full col-span-full border-2 border-dashed rounded-3xl">
        <ShoppingBag className="w-12 h-12 mb-4 opacity-10" />
        <p className="text-xl font-semibold text-foreground">No products found</p>
        <p className="text-sm">Try adjusting your filters or sub-category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: ProductWithBrand }) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const getDisplayImage = (): string => {
    if (Array.isArray(product.images) && product.images.length > 0) return product.images[0];
    if (typeof product.images === "string" && product.images !== "") return product.images;
    return "/placeholder-product.png";
  };

  const discount = Number(product.originalPrice) > Number(product.price)
    ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
    : 0;

  return (
    /* Wrap the entire card in a Link to the product details page */
    <div className="block h-full">
      <Card className="group border-none shadow-none bg-transparent flex flex-col h-full overflow-hidden cursor-pointer py-2">
        {/* Image Container */}
        <Link href={`/product/${product.id}`}>
        <div className="relative aspect-3/4 overflow-hidden bg-[#F7F7F7] rounded-xl">
          <Image
            src={getDisplayImage()}
            alt={product.name}
            fill
            className="object-scale-down transition-transform duration-700 group-hover:scale-110"
          />
          
          <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
            {product.isNew && (
              <Badge className="bg-black text-white text-[8px] font-black px-2 py-1 rounded-full">NEW</Badge>
            )}
            {discount > 0 && (
              <Badge variant="destructive" className="text-[8px] font-black px-2 py-1 rounded-full">
                -{discount}%
              </Badge>
            )}
          </div>
        </div>

        <CardContent className="px-3 pb-0 flex flex-col grow">
          <p className="text-[10px] font-black text-(--gv-lacquer) uppercase tracking-wider">
            {product.brand.name}
          </p>
          <h3 className="text-xs leading-tight line-clamp-2 text-zinc-800">
            {product.name}
          </h3>
          
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-base text-[12px] font-black text-zinc-900 text-md">
              ₹{Number(product.price).toFixed(2)}
            </span>
            {discount > 0 && (
              <span className="text-xs text-zinc-400 line-through">
                ₹{Number(product.originalPrice).toFixed(2)}
              </span>
            )}
          </div>
        </CardContent>
        </Link>
        <div className="flex justify-between">
          <Button
              variant="ghost"
              size="icon"
              className="rounded-xl bg-white/80 backdrop-blur-md hover:bg-white z-10"
              onClick={(e) => {
                e.preventDefault(); // Prevent navigating to detail page
                setIsWishlisted(!isWishlisted);
              }}
            >
              <Heart 
                className={cn("w-5 h-5 transition-all", isWishlisted ? "fill-red-500 stroke-red-500 scale-110" : "text-zinc-600")} 
              />
            </Button>
      <AddToCartButton productId={product.id} />
      </div>
      </Card>
    
    </div>
  );
}