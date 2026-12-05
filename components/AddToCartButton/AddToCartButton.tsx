"use client";

import { useState, useTransition } from "react";
import { useCartStore } from "@/store/use-cart-store";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/actions/addToCart/actions";
import { Loader2, Plus, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LoginWarningDialog } from "../LoginWarningDialog/LoginWarningDialog"; // Import our new component

export default function AddToCartButton({ productId }: { productId: string }) {
  const [isPending, startTransition] = useTransition();
  const [isSuccess, setIsSuccess] = useState(false);
  const [showLoginAlert, setShowLoginAlert] = useState(false); // New state
  
  const { items, refresh } = useCartStore();
  const isAlreadyInCart = items.some((item) => item.product.id === productId);

  const handleAdd = async () => {
    startTransition(async () => {
      try {
        const result = await addToCart(productId);

        if (result?.success) {
          await refresh(); 
          setIsSuccess(true);
          setTimeout(() => setIsSuccess(false), 2000);
        } else if (result?.error === "UNAUTHORIZED") {
          // Open the login popup instead of a toast
          setShowLoginAlert(true);
        }
      } catch (error) {
        console.error("Cart action failed:", error);
      }
    });
  };

  // if (isAlreadyInCart) {
  //   return (
  //     <Button asChild variant="outline" className="flex-1 h-10 rounded-full border-white text-white">
  //       <Link href="/cart" className="flex items-center justify-between w-full px-4">
  //         <span className="text-[9px] uppercase tracking-[0.2em] font-bold">View in Bag</span>
  //         <ArrowRight className="w-2 h-2" />
  //       </Link>
  //     </Button>
  //   );
  // }

  return (
    <>
      <Button 
        onClick={handleAdd} 
        disabled={isPending || isSuccess}
        className={cn(
          "flex-1 h-10 rounded-full transition-all duration-700 border-none",
          isSuccess ? "bg-emerald-600 text-white" : "var(--gv-lacquer-hover) text-white hover:bg-zinc-800" 
        )} style={{ color: '#fff' }} 
      >
        <div className="flex items-center justify-center gap-3">
          {isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : isSuccess ? (
            <span className="text-[9px] uppercase tracking-[0.3em] font-bold" style={{ color: '#fff' }}>Confirmed</span>
          ) : (
            <div className="flex items-center gap-2">
              <Plus className="w-3 h-3" />
              <span className="text-[9px] uppercase tracking-[0.3em] font-bold" style={{ color: '#fff' }}>Add</span>
            </div>
          )}
        </div>
      </Button>

      {/* The Warning Popup */}
      <LoginWarningDialog open={showLoginAlert} setOpen={setShowLoginAlert} />
    </>
  );
}