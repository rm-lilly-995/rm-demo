import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: string[];
  brand?: { name: string };
}

interface CartItem {
  id: string;
  quantity: number;
  unitPrice?: number | null;
  originalPrice?: number | null;
  variantLabel?: string | null;
  variantId?: string | null;
  product: CartProduct;
}

interface CartStore {
  items: CartItem[];
  count: number;
  totalAmount: number;
  refresh: () => Promise<void>;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      count: 0,
      totalAmount: 0,
      refresh: async () => {
        try {
          const res = await fetch(`/api/cart?t=${Date.now()}`);
          if (!res.ok) throw new Error("Failed to fetch cart data");

          const data = await res.json();
          set({
            items: data.items ?? [],
            count: data.count ?? 0,
            totalAmount: data.totalAmount ?? 0,
          });
        } catch (error) {
          console.error("Cart Refresh Error:", error);
          set({ items: [], count: 0, totalAmount: 0 });
        }
      },
    }),
    {
      name: "glowvia-cart-storage",
      partialize: (state) => ({
        items: state.items,
        count: state.count,
        totalAmount: state.totalAmount,
      }),
    }
  )
);
