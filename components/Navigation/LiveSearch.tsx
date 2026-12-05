"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, ArrowRight, SearchX } from "lucide-react";
import { searchSuggestions } from "@/lib/actions/search/search";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchSuggestionPayload } from "@/types/search";
import { Button } from "../ui/button";

interface LiveSearchProps {
  onResultClick?: () => void;
}

export default function LiveSearch({ onResultClick }: LiveSearchProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestionPayload>({
    brands: [],
    categories: [],
    products: [],
  });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchSuggestions(query.trim());
        setSuggestions(data);
      } catch (error) {
        console.error(error);
        setSuggestions({ brands: [], categories: [], products: [] });
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [query, open]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFullSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    setSuggestions({ brands: [], categories: [], products: [] });
    setQuery("");
    setOpen(false);
    if (onResultClick) onResultClick();
  };

  const hasQuery = query.trim().length > 0;

  return (
    <div className="relative w-full max-w-md" ref={containerRef}>
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-pink-600 transition-colors" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Enter" && handleFullSearch()}
          placeholder="Search beauty, skincare..."
          className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-pink-600/20 transition-all text-sm outline-none"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-pink-600" />}
      </div>

      {/* --- DROPDOWN LOGIC --- */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
          {(suggestions.brands.length > 0 || suggestions.categories.length > 0) && (
            <div className="border-b border-slate-100 p-4">
              {suggestions.brands.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-3">Brands</p>
                  <div className="grid grid-cols-2 gap-3">
                    {suggestions.brands.map((brand) => (
                      <Link
                        key={brand.id}
                        href={`/brands/${brand.slug ?? brand.id}`}
                        onClick={() => {
                          setOpen(false);
                          setQuery("");
                          if (onResultClick) onResultClick();
                        }}
                        className="rounded-2xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 hover:border-pink-300 hover:bg-pink-50 transition-colors"
                      >
                        {brand.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {suggestions.categories.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-3">Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/shop/${category.slug ?? category.id}`}
                        onClick={() => {
                          setOpen(false);
                          setQuery("");
                          if (onResultClick) onResultClick();
                        }}
                        className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700 hover:bg-pink-50 hover:border-pink-300 transition-colors"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {suggestions.products.length > 0 ? (
            <>
              <div className="max-h-[300px] overflow-y-auto">
                {suggestions.products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                      if (onResultClick) onResultClick();
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors border-b last:border-none group"
                  >
                    <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <Image src={product.image} alt={product.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate group-hover:text-pink-600">{product.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">{product.brand?.name || "Glowvia"}</p>
                    </div>
                    <p className="text-sm font-black text-slate-900">₹{product.price}</p>
                  </Link>
                ))}
              </div>
              {hasQuery && (
                <button
                  onClick={handleFullSearch}
                  className="w-full p-3 bg-pink-50 text-[11px] font-black text-pink-600 uppercase tracking-widest hover:bg-pink-100 transition-colors flex items-center justify-center gap-2"
                >
                  View All Results <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </>
          ) : !loading && (
            <div className="p-8 text-center">
              <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <SearchX className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-600">{`No products found for "${query}"`}</p>
              <Button 
                variant="link" 
                onClick={handleFullSearch}
                className="text-pink-600 text-xs font-bold uppercase mt-2"
              >
                Try full search anyway
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}