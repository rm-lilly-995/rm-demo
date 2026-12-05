"use client";

import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { SubCategory } from "@prisma/client";

interface SubCategoryBarProps {
  subCategories: SubCategory[];
  activeSubId?: string;
}

export default function SubCategoryBar({ subCategories, activeSubId }: SubCategoryBarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleFilter = (id?: string) => {
    const params = new URLSearchParams();
    if (id) params.set("sub", id);
    // { scroll: false } maintains the user's vertical position
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="sticky top-0 z-20 bg-white border-b shadow-sm">
      <div className="flex items-center gap-3 overflow-x-auto px-4 py-4 no-scrollbar">
        <button
          onClick={() => handleFilter()}
          className={cn(
            "px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold border transition-all",
            !activeSubId
              ? "bg-(--gv-lacquer) text-(--gv-vellum) border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
              : "bg-white text-(--gv-ink) border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
          )}
        >
          All
        </button>

        {subCategories.map((sub) => (
          <button
            key={sub.id}
            onClick={() => handleFilter(sub.id)}
            className={cn(
              "px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold border transition-all",
              activeSubId === sub.id
                ? "bg-(--gv-lacquer) text-(--gv-vellum) border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]"
                : "bg-white text-(--gv-ink) border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"
            )}
          >
            {sub.name}
          </button>
        ))}
      </div>
    </div>
  );
}