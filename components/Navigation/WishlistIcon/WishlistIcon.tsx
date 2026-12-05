"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/use-wishlist-store";
import { cn } from "@/lib/utils";

interface WishlistIconProps {
  href?: string;
  linkable?: boolean;
}

export default function WishlistIcon({ href = "/wishlist", linkable = true }: WishlistIconProps) {
  const wishlistIds = useWishlistStore((state) => state.wishlistIds);
  const hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const count = hasHydrated ? wishlistIds.length : 0;

  const content = (
    <>
      <Heart
        className={cn(
          "w-6 h-6 transition-all duration-300",
          count > 0 ? "text-pink-600 fill-pink-50" : "text-zinc-600 group-hover:text-zinc-900"
        )}
      />
      {count > 0 && (
        <span
          key={count}
          className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-pink-600 text-[9px] font-black text-white border-2 border-white animate-in zoom-in duration-300 shadow-sm"
        >
          {count}
        </span>
      )}
    </>
  );

  return linkable ? (
    <Link href={href} className="relative p-2 group transition-transform active:scale-90">
      {content}
    </Link>
  ) : (
    <span className="relative p-2 group transition-transform active:scale-90 block">
      {content}
    </span>
  );
}