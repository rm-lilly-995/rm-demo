"use client";

import { useState, useTransition } from "react";
import { Heart, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/use-wishlist-store";
import { toggleWishlistAction } from "@/lib/actions/wishlist/wishlist";
import { toast } from "sonner";
import { LoginWarningDialog } from "../LoginWarningDialog/LoginWarningDialog";

interface AddToWishlistButtonProps {
  productId: string;
  variant?: "floating" | "full" | "minimal";
  className?: string;
}

export default function AddToWishlistButton({
  productId,
  variant = "floating",
  className,
}: AddToWishlistButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  
  const _hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const wishlistIds = useWishlistStore((state) => state.wishlistIds);
  const toggleLocal = useWishlistStore((state) => state.toggleLocal);

  const active = _hasHydrated ? wishlistIds.includes(productId) : false;

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // 1. Optimistic Update (Heart turns red immediately)
    toggleLocal(productId);

    startTransition(async () => {
      try {
        const result = await toggleWishlistAction(productId);

        if (result?.success) {
          if (!active) toast.success("Added to wishlist");
        } else if (result?.error === "UNAUTHORIZED") {
          // 2. ROLLBACK: Turn heart back to grey because user isn't logged in
          toggleLocal(productId); 
          // 3. Show the login modal
          setShowLoginAlert(true);
        } else {
          toggleLocal(productId); // Rollback on other errors
          toast.error(result?.error || "Failed to sync");
        }
      } catch (err: unknown) {
        toggleLocal(productId); // Rollback on crash
        toast.error("Connection error");
      }
    });
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleToggle}
        disabled={isPending}
        className={cn(
          "transition-all active:scale-95",
          variant === "minimal"
            ? "h-8 w-8 rounded-full border-0 bg-transparent p-0 shadow-none hover:bg-transparent"
            : "rounded-full border",
          variant === "floating"
            ? "h-10 w-10 shadow-sm"
            : variant === "full"
              ? "h-11 w-11"
              : "",
          variant === "minimal"
            ? ""
            : active
              ? "bg-pink-50 border-pink-200"
              : "bg-white border-zinc-100",
          className
        )}
      >
        {isPending ? (
          <Loader2 className={cn(variant === "minimal" ? "w-4 h-4" : "w-5 h-5", "animate-spin text-pink-500")} />
        ) : (
          <Heart 
            className={cn(
              variant === "floating" ? "w-5 h-5" : variant === "full" ? "w-4 h-4" : "w-5 h-5",
              "transition-colors duration-300", 
              active ? "fill-pink-600 text-pink-600" : "text-zinc-400"
            )} 
          />
        )}
      </Button>

      <LoginWarningDialog open={showLoginAlert} setOpen={setShowLoginAlert} />
    </>
  );
}