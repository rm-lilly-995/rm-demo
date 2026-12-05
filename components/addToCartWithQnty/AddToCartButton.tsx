"use client";

import { useState, useTransition } from "react";
import { ShoppingBag, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/use-cart-store";
import { addToCart } from "@/lib/actions/addToCart/actions";
import { LoginWarningDialog } from "../LoginWarningDialog/LoginWarningDialog";

interface AddToCartButtonsProps {
  productId: string;
  className?: string;
}

export function AddToCartButtons({ productId, className }: AddToCartButtonsProps) {
  const [isPending, startTransition] = useTransition();
  const [isSuccess, setIsSuccess] = useState(false);
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  
  const { refresh } = useCartStore();

  const handleAddToCart = () => {
    startTransition(async () => {
      try {
        // Pass quantity (defaulting to 1 here) as an argument 
        // to avoid multiple network requests
        const result = await addToCart(productId, 1);

        if (result?.success) {
          await refresh();
          setIsSuccess(true);
          setTimeout(() => setIsSuccess(false), 2000);
        } else if (result?.error === "UNAUTHORIZED") {
          // Open the login warning modal
          setShowLoginAlert(true);
        }
      } catch (error) {
        console.error("Failed to add to cart:", error);
      }
    });
  };

  return (
    <>
      <div className={cn("flex items-center gap-3 w-full", className)}>
        <Button
          onClick={handleAddToCart}
          disabled={isPending || isSuccess}
          className={cn(
            "flex-1 h-12 cursor-pointer rounded-full text-[12px] font-bold uppercase tracking-widest transition-all duration-500",
            isSuccess 
              ? "bg-emerald-500 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-100 scale-[0.98]" 
              : "bg-zinc-900 hover:bg-black text-white shadow-xl shadow-zinc-100 active:scale-95"
          )}
        >
          <div className="flex items-center justify-center gap-2">
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing</span>
              </>
            ) : isSuccess ? (
              <>
                <Check className="w-4 h-4 animate-in zoom-in duration-300" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Add to cart</span>
              </>
            )}
          </div>
        </Button>
      </div>

      {/* Login Warning Popup */}
      <LoginWarningDialog open={showLoginAlert} setOpen={setShowLoginAlert} />
    </>
  );
}