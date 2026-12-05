"use client";

import { useState, useTransition, useMemo } from "react";
import { Minus, Plus, ShoppingBag, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/use-cart-store";
import { addToCart } from "@/lib/actions/addToCart/actions";
import { LoginWarningDialog } from "../LoginWarningDialog/LoginWarningDialog";

interface AddToCartButtonsProps {
  productId: string;
  variantId?: string;
  selectedPrice?: number;
  className?: string;
  disabled?: boolean;
}

export function AddToCartButtons({ productId, className, variantId, selectedPrice, disabled }: AddToCartButtonsProps) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [isSuccess, setIsSuccess] = useState(false);
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  
  const { refresh } = useCartStore();

  const totalAmount = useMemo(
    () => (selectedPrice ? selectedPrice * quantity : undefined),
    [quantity, selectedPrice]
  );

  const handleAddToCart = () => {
    startTransition(async () => {
      try {
        const result = await addToCart(productId, quantity, variantId);

        if (result?.success) {
          await refresh();
          setIsSuccess(true);
          setTimeout(() => setIsSuccess(false), 2000);
          setQuantity(1);
        } else if (result?.error === "UNAUTHORIZED") {
          setShowLoginAlert(true);
        }
      } catch (error) {
        console.error("Failed to add to cart:", error);
      }
    });
  };

  const label = useMemo(() => {
    if (isPending) return "Processing";
    if (isSuccess) return "Added to Bag";
    if (totalAmount) return `Add ${quantity} • ₹${totalAmount.toLocaleString("en-IN")}`;
    return quantity > 1 ? `Add ${quantity} to cart` : "Add to cart";
  }, [isPending, isSuccess, quantity, totalAmount]);

  return (
    <>
      <div className={cn("flex items-center gap-3 w-full", className)}>
        {/* Enhanced Quantity Selector */}
        <div className="flex items-center rounded-2xl border p-2 shadow-md hover:shadow-xl h-14 transition-all duration-300 backdrop-blur-sm" style={{ backgroundColor: "var(--gv-vellum)", borderColor: "var(--gv-border)" }}>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg h-10 w-10 transition-all duration-200 font-semibold text-sm"
            style={{ color: "var(--gv-muted)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "var(--gv-lacquer)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "var(--gv-muted)";
            }}
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={isPending || isSuccess}
          >
            <Minus className="w-5 h-5" />
          </Button>
          
          <span className="w-12 text-center font-bold text-base tabular-nums rounded-lg py-2 px-2 mx-1 border" style={{ color: "var(--gv-ink)", backgroundColor: "var(--gv-vellum)", borderColor: "var(--gv-border)" }}>
            {quantity}
          </span>
          
          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg h-10 w-10 transition-all duration-200 font-semibold text-sm"
            style={{ color: "var(--gv-muted)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "var(--gv-lacquer)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "var(--gv-muted)";
            }}
            onClick={() => setQuantity(quantity + 1)}
            disabled={isPending || isSuccess}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Main Add Button */}
        <Button
          onClick={handleAddToCart}
          disabled={isPending || isSuccess || disabled}
          className="flex-1 h-14 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all duration-500 relative overflow-hidden active:scale-95"
          style={{
            color: "var(--gv-vellum)",
            ...(isSuccess ? {
              backgroundColor: "var(--gv-success)",
              borderColor: "var(--gv-success)",
              boxShadow: "0 10px 15px -3px rgba(95, 115, 88, 0.3)"
            } : {
              backgroundColor: "var(--gv-lacquer)",
              borderColor: "var(--gv-lacquer)",
              boxShadow: "0 10px 15px -3px rgba(160, 42, 60, 0.3)"
            })
          }}
          onMouseEnter={(e) => {
            if (!(isPending || isSuccess || disabled)) {
              e.currentTarget.style.backgroundColor = isSuccess ? "var(--gv-success)" : "var(--gv-lacquer-hover)";
              e.currentTarget.style.boxShadow = isSuccess ? "0 20px 25px -5px rgba(95, 115, 88, 0.4)" : "0 20px 25px -5px rgba(160, 42, 60, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isSuccess ? "var(--gv-success)" : "var(--gv-lacquer)";
            e.currentTarget.style.boxShadow = isSuccess ? "0 10px 15px -3px rgba(95, 115, 88, 0.3)" : "0 10px 15px -3px rgba(160, 42, 60, 0.3)";
          }}
        >
          <div className="flex items-center justify-center gap-2.5" style={{ color: '#fff' }}>
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#fff' }} />
                <span className="tracking-wide font-semibold" style={{ color: '#fff' }}>{label}</span>
              </>
            ) : isSuccess ? (
              <>
                <Check className="w-5 h-5 animate-in zoom-in duration-300" style={{ color: '#fff' }} />
                <span className="tracking-wide font-semibold" style={{ color: '#fff' }}>{label}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-5 h-5" style={{ color: '#fff' }} />
                <span className="tracking-wide font-semibold" style={{ color: '#fff' }}>{label}</span>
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