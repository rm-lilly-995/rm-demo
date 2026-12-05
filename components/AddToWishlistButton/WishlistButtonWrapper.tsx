"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// This is where we safely disable SSR
const WishlistButton = dynamic(
  () => import("./AddToWishlistButton"), 
  { 
    ssr: false,
    loading: () => (
      <div className="h-10 w-10 rounded-full border border-zinc-100 flex items-center justify-center bg-white/50">
        <Loader2 className="w-4 h-4 animate-spin text-zinc-300" />
      </div>
    )
  }
);

interface WishlistButtonWrapperProps {
  productId: string;
  variant?: "floating" | "full" | "minimal";
  className?: string;
}

export function WishlistButtonWrapper(props: WishlistButtonWrapperProps) {
  return <WishlistButton {...props} />;
}