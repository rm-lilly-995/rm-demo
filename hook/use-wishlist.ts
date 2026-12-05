// hook/use-wishlist.ts
"use client";
import { useWishlistStore } from "@/store/use-wishlist-store";

export function useWishlist() {
  const wishlistIds = useWishlistStore((state) => state.wishlistIds);
  const toggleLocal = useWishlistStore((state) => state.toggleLocal);

  return {
    wishlistIds,
    count: wishlistIds.length,
    isInWishlist: (id: string) => wishlistIds.includes(id),
    toggleLocal,
  };
}