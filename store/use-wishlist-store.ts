import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistStore {
  wishlistIds: string[];
  _hasHydrated: boolean; // Add this
  setHasHydrated: (state: boolean) => void; // Add this
  toggleLocal: (productId: string) => void;
  setWishlist: (ids: string[]) => void;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      wishlistIds: [],
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setWishlist: (ids) => set({ wishlistIds: ids }),
      toggleLocal: (productId) => {
        const current = get().wishlistIds;
        const exists = current.includes(productId);
        set({
          wishlistIds: exists 
            ? current.filter(id => id !== productId) 
            : [...current, productId]
        });
      },
      isInWishlist: (productId) => get().wishlistIds.includes(productId),
    }),
    { 
      name: "glowvia-wishlist-storage",
      // This function runs automatically once storage is loaded
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);