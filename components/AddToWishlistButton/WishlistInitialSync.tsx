"use client";

import { useEffect, useRef } from "react";
import { useWishlistStore } from "@/store/use-wishlist-store";

interface WishlistInitialSyncProps {
  serverIds: string[];
}

export function WishlistInitialSync({ serverIds }: WishlistInitialSyncProps) {
  const setWishlist = useWishlistStore((state) => state.setWishlist);
  const hasSynced = useRef(false);

  useEffect(() => {
    // Only sync if the server has data and we haven't synced this session yet
    // This prevents overwriting new client-side clicks with stale server data
    if (!hasSynced.current && serverIds.length > 0) {
      setWishlist(serverIds);
      hasSynced.current = true;
    }
  }, [serverIds, setWishlist]);

  return null;
}