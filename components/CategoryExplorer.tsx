"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { slugify } from "@/types/offers";

type SubCategory = {
  id: string;
  name: string;
  slug?: string | null;
  children?: SubCategory[];
};

interface CategoryExplorerProps {
  categoryName: string;
  categorySlug: string;
  subCategories: SubCategory[];
}

const buildShopLink = (chain: string[]) => {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))
    .join("/");
  return `/shop/${segmentPath}`;
};

export default function CategoryExplorer({ categoryName, categorySlug, subCategories }: CategoryExplorerProps) {
  const pathname = usePathname() ?? "";
  const pathSegments = pathname.split("/").filter(Boolean);
  const activeSlug = pathSegments[1] ?? "";

  return (
    <section className="">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="hidden">
          <h2 className="text-3xl font-black text-(--gv-ink)">Explore {categoryName}</h2>
          </div>
      </div>

      <div className="mt-8 overflow-x-auto pb-2">
        <div className="inline-flex min-w-max items-center gap-3">
          <Link
            href={buildShopLink([categorySlug])}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${activeSlug === categorySlug || activeSlug === "" ? "bg-(--gv-lacquer) text-(--gv-vellum) border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]" : "bg-white text-(--gv-ink) border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"}`}
          >
            All {categoryName}
          </Link>

          {subCategories.map((subCat) => {
            const slug = subCat.slug ?? subCat.name;
            const href = buildShopLink([categorySlug, slug]);
            const isActive = activeSlug === slugify(slug);

            return (
              <Link
                key={subCat.id}
                href={href}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-(--gv-lacquer) text-(--gv-vellum) border-(--gv-lacquer) shadow-[0_10px_30px_rgba(160,42,60,0.18)]" : "bg-white text-(--gv-ink) border-(--gv-charcoal) hover:bg-(--gv-lacquer-hover)/10 hover:text-(--gv-lacquer)"}`}
              >
                {subCat.name}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
