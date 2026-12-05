"use client";

import { useEffect, useRef } from "react";
import { useWishlistStore } from "@/store/use-wishlist-store";

export function WishlistStoreSync({ ids }: { ids: string[] }) {
  const setWishlist = useWishlistStore((state) => state.setWishlist);
  const lastSyncedIds = useRef<string[] | null>(null);

  useEffect(() => {
    const sameLength = lastSyncedIds.current?.length === ids.length;
    const sameIds =
      sameLength &&
      lastSyncedIds.current?.every((id, index) => id === ids[index]);

    if (!sameIds) {
      setWishlist(ids);
      lastSyncedIds.current = ids;
    }
  }, [ids, setWishlist]);

  return null;
}