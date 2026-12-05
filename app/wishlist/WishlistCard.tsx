"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2, Loader2, ShoppingBag, Star } from "lucide-react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useWishlistStore } from "@/store/use-wishlist-store";
import { toggleWishlistAction } from "@/lib/actions/wishlist/wishlist";
import { toast } from "sonner";
import AddToCartButton from "@/components/AddToCartButton/AddToCartButton";

interface WishlistCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    brand?: { name: string };
    rating:number;
  };
}

export function WishlistCard({ product }: WishlistCardProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const toggleLocal = useWishlistStore((state) => state.toggleLocal);

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // 1. Instant UI update (Optimistic)
    toggleLocal(product.id);

    startTransition(async () => {
      try {
        // 2. Database update using your Server Action
        const result = await toggleWishlistAction(product.id);
        if (result.action === "removed") {
          toast.success(`${product.name} removed`);
          router.refresh();
        } else if (result.action === "added") {
          router.refresh();
        }
      } catch (error: unknown) {
        // 3. Rollback on failure
        // Safe Error Handling
        const message = error instanceof Error ? error.message : "Error";
        toggleLocal(product.id); // Rollback
        toast.error(message);
      }
    });
  };

  return (
    <div className="group relative flex flex-col bg-white rounded-[2.5rem] p-4 border border-slate-100 hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] transition-all duration-500">
      {/* Product Image Area */}
      <Link href={`/product/${product.id}`} className="relative aspect-2/1 mb-6 bg-slate-50 rounded-[2rem] overflow-hidden block">
        <Image
          src={product.image || "/placeholder.png"}
          alt={product.name}
          fill
          className="object-contain p-8 group-hover:scale-110 transition-transform duration-1000 ease-out"
        />
        
        {/* Modern Remove Button Overlay */}
        <button
          onClick={handleRemove}
          disabled={isPending}
          className="absolute top-4 right-4 h-11 w-11 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-white transition-all shadow-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-5 h-5" />}
        </button>
      </Link>

      {/* Product Info */}
      <div className="flex flex-col flex-1 px-2 pb-2">
        <div className="mb-4">
          <p className="text-[10px] font-black uppercase text-indigo-500 tracking-[0.2em] mb-1">
            {product.brand?.name}
          </p>
          <h3 className="text-sm font-medium text-slate-800 uppercase tracking-tight line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-50">
          <span className="text-xl font-light tracking-tighter text-slate-900">
            ₹{product.price?.toLocaleString()}
          </span>

            <div className="flex items-center gap-1">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
            <span className="text-[9px] font-black text-slate-900">{product.rating}</span>
            </div>
          
          <div className="scale-90 origin-right flex gap-4">
            <AddToCartButton productId={product.id} />
            <button
                onClick={handleRemove}
                disabled={isPending}
                className="h-10 w-10 md:hidden  flex items-center justify-center border-pink-600 border transition-all shadow-sma"
                >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-5 h-5 text-pink-600" />}
                </button>
          </div>
        </div>
      </div>
    </div>
  );
}