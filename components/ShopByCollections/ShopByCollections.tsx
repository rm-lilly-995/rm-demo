import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CollectionCard from "../CollectionCard/CollectionCard";

export default function ShopByCollections() {
  const concerns = [
    { name: "Acne", href: "/search?concern=acne" },
    { name: "Hair Fall", href: "/search?concern=hair-fall" },
  ];

  const skinTypes = [
    { name: "Oily", href: "/search?skin=oily" },
    { name: "Dry", href: "/search?skin=dry" },
  ];

  const hairTypes = [
    { name: "Curly", href: "/search?hair=curly" },
    { name: "Dry", href: "/search?hair=dry" },
    { name: "Frizzy", href: "/search?hair=frizzy" },
    { name: "Straight", href: "/search?hair=straight" },
  ];

  const budgets = [
    { name: "Under ₹259", href: "/search?budget=under-499" },
    { name: "₹499 - ₹999", href: "/search?budget=499-999" },
    { name: "₹999+", href: "/search?budget=999-plus" },
  ];

  const section = (title: string, items: { name: string; href: string }[]) => (
    <div>
      <h3 className="text-base font-medium mb-3">{title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((it, idx) => (
          <CollectionCard
            key={it.name}
            title={it.name}
            subtitle={it.href.replace("/search?", "")}
            href={it.href}
            accent={["bg-rose-400", "bg-amber-400", "bg-sky-400", "bg-emerald-400"][idx % 4]}
          />
        ))}
      </div>
    </div>
  );

  return (
    <section className="py-6 md:py-12 bg-white">
      <div className="lg:max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-light tracking-tight text-slate-900">
              Shop by <span className="font-serif">Collections</span>
            </h2>
            <div className="h-0.5 w-8 bg-rose-400 rounded-full" />
          </div>

          <Link
            href="/search"
            className="group flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
          >
            View All
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {section("Shop by Concern", concerns)}
          {section("Shop by Skin Type", skinTypes)}
          {section("Shop by Hair Type", hairTypes)}
          {section("Shop by Budget", budgets)}
        </div>
      </div>
    </section>
  );
}
