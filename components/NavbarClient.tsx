"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  Menu,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Heart,
  Package,
  Settings,
  User2,
  LocateIcon,
  X,
  Search,
  Sparkles,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
import { Session } from "next-auth";

import { useCartStore } from "@/store/use-cart-store";
import { Button } from "@/components/ui/button";
import { slugify } from "@/types/offers";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LogoutButton } from "./auth/logout-button";
import VerticalSearch from "./search/VerticalSearch";
import {
  removeItemFromCart,
  updateCartQuantity,
} from "@/lib/actions/addToCart/actions";
import dynamic from "next/dynamic";
import { Card } from "./ui/card";
import LiveSearch from "./Navigation/LiveSearch";
import { AnimatePresence, motion } from "framer-motion";
import CategoryTreeV2 from "./CategoryTreeV2";

// --- Types ---
interface Category {
  id: string;
  name: string;
  slug?: string | null;
  subCategories?: Category[]; // Root-level categories have subCategories
  children?: Category[]; // SubCategories have children for nesting
}

interface Brand {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
}

interface SearchProduct {
  id: string;
  name: string;
  price: number;
  image: string | null;
}

interface NavbarClientProps {
  session: Session | null;
  categories: Category[];
  brands: Brand[];
  trendingProducts: SearchProduct[];
}

const buildShopPath = (chain: string[]) => {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))
    .join("/");
  return `/shop/${segmentPath}`;
};

const getSegment = (node: Category) =>
  slugify(node.slug ?? node.name ?? node.id);

const WishlistIcon = dynamic(
  () => import("../components/Navigation/WishlistIcon/WishlistIcon"),
  {
    ssr: false,
    loading: () => <Heart className="w-6 h-6 text-zinc-200" />,
  },
);

export default function NavbarClient({
  session,
  categories,
  brands,
  trendingProducts,
}: NavbarClientProps) {
  const { items, count, totalAmount, refresh } = useCartStore();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const isAdmin = Boolean(
    session?.user?.role &&
    [
      "ADMIN",
      "SUPER_ADMIN",
      "admin",
      "super-admin",
      "SUPERADMIN",
      "SUPER_ADMIN",
    ].includes(session.user.role as string),
  );

  // localPendingId tracks which specific item is being updated to show local loaders
  const [localPendingId, setLocalPendingId] = useState<string | null>(null);

  const renderMobileCategory = (
    node: Category,
    chain: string[] = [],
    level = 0,
  ): React.ReactNode => {
    const currentChain = [...chain, getSegment(node)];
    // Use subCategories at the root and children on nested levels
    const nestedChildren = node.subCategories ?? node.children ?? [];
    const labelClass =
      level === 0
        ? "font-semibold text-zinc-800"
        : level === 1
          ? "text-slate-600"
          : "text-slate-500";

    // Leaf node: render as a simple link
    if (nestedChildren.length === 0) {
      return (
        <li key={node.id}>
          <SheetClose asChild>
            <Link
              href={buildShopPath(currentChain)}
              className={`block text-sm transition-colors hover:text-pink-600 ${labelClass}`}
            >
              {node.name}
            </Link>
          </SheetClose>
        </li>
      );
    }

    // Has children: render as accordion
    return (
      <li key={node.id}>
        <Accordion type="multiple" className="w-full">
          <AccordionItem value={node.id} className="border-b border-slate-200">
            <AccordionTrigger
              className={`flex items-center justify-between w-full text-left py-3 text-sm transition-colors hover:text-pink-600 ${labelClass}`}
              onClick={(event) =>
                scrollCategoryTriggerIntoView(event.currentTarget)
              }
            >
              <span>{node.name}</span>
            </AccordionTrigger>
            <AccordionContent className="bg-zinc-50 px-3 pb-3 pt-0">
              <ul className="space-y-2">
                {/* View All Collection */}
                <li>
                  <SheetClose asChild>
                    <Link
                      href={buildShopPath(currentChain)}
                      className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:bg-pink-100 block px-2 py-2 rounded transition-colors"
                    >
                      ✓ Complete {node.name} Collection
                    </Link>
                  </SheetClose>
                </li>
                {/* Nested child categories */}
                {nestedChildren.map((child) =>
                  renderMobileCategory(child, currentChain, level + 1),
                )}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </li>
    );
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleQuantityChange = async (itemId: string, delta: number) => {
    setLocalPendingId(itemId);
    startTransition(async () => {
      try {
        await updateCartQuantity(itemId, delta);
        await refresh();
      } catch (error) {
        console.error("Update failed", error);
      } finally {
        setLocalPendingId(null);
      }
    });
  };

  const scrollCategoryTriggerIntoView = (trigger: HTMLElement) => {
    requestAnimationFrame(() => {
      trigger.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const handleRemoveItem = async (itemId: string) => {
    setLocalPendingId(itemId);
    startTransition(async () => {
      try {
        await removeItemFromCart(itemId);
        await refresh();
      } catch (error) {
        console.error("Failed to remove item", error);
      } finally {
        setLocalPendingId(null);
      }
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* --- MOBILE MENU SIDEBAR --- */}
        {!isAdmin && (
          <Sheet>
            <div className="flex items-center">
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <div className="md:hidden flex justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(true)}
                  className="text-slate-700 active:scale-95 transition-transform"
                >
                  <Search className="w-6 h-6" />
                </Button>
              </div>
            </div>
            <SheetContent
              side="left"
              className="
    w-[320px]
    sm:w-90
    p-0
    flex
    flex-col
    h-full
    bg-white
    overflow-hidden
  "
            >
              <div className="flex items-center justify-between border-b p-5 bg-zinc-50">
                <div className="flex gap-5">
                  <Link href="/account">
                    <User className="h-6 w-6 text-zinc-600" />
                  </Link>
                  <div className="relative">
                    <ShoppingBag className="h-6 w-6 text-zinc-600" />
                    {count > 0 && (
                      <span className="absolute -top-1 -right-1 bg-pink-600 text-[10px] text-white rounded-full h-4 w-4 flex items-center justify-center font-bold">
                        {count}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-bold text-pink-600 tracking-widest uppercase italic">
                  Glowvia
                </span>
              </div>

              <Tabs
                defaultValue="categories"
                className="
    w-full
    flex-1
    flex
    flex-col
    overflow-hidden
  "
              >
                <TabsList className="w-full justify-start rounded-none border-b bg-white h-14 p-0">
                  <TabsTrigger
                    value="categories"
                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-xs font-bold uppercase tracking-widest"
                  >
                    Categories
                  </TabsTrigger>
                  <TabsTrigger
                    value="brands"
                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-xs font-bold uppercase tracking-widest"
                  >
                    Brands
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="categories"
                  className="m-0 bg-white flex-1 overflow-y-auto"
                >
                  <div className="p-4">
                    <nav aria-label="Mobile category tree">
                      <ul className="space-y-3">
                        {categories?.map((cat) => (
                          <li key={cat.id}>
                            <Accordion type="multiple" className="w-full">
                              <AccordionItem
                                value={cat.id}
                                className="border-b border-slate-200"
                              >
                                <AccordionTrigger
                                  className="flex items-center justify-between w-full text-left py-3 text-sm font-semibold text-zinc-800 transition-colors hover:text-pink-600"
                                  onClick={(event) =>
                                    scrollCategoryTriggerIntoView(
                                      event.currentTarget,
                                    )
                                  }
                                >
                                  <span>{cat.name}</span>
                                  {/* <ChevronRight className="h-4 w-4 text-slate-400 transition-transform duration-200 data-[state=open]:rotate-90" /> */}
                                </AccordionTrigger>
                                <AccordionContent className="bg-zinc-50 px-3 pb-3 pt-0">
                                  <ul className="space-y-2">
                                    <li>
                                      <SheetClose asChild>
                                        <Link
                                          href={buildShopPath([
                                            getSegment(cat),
                                          ])}
                                          className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:bg-pink-100 block px-2 py-2 rounded transition-colors"
                                        >
                                          ✓ Complete {cat.name} Collection
                                        </Link>
                                      </SheetClose>
                                    </li>
                                    {cat.subCategories?.map((subCat) =>
                                      renderMobileCategory(
                                        subCat,
                                        [getSegment(cat)],
                                        1,
                                      ),
                                    )}
                                  </ul>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                </TabsContent>

                <TabsContent
                  value="brands"
                  className="m-0 bg-white flex-1 overflow-y-auto"
                >
                  <div className="space-y-2">
                    {brands?.map((brand) => (
                      <SheetClose key={brand.id} asChild>
                        <Link
                          href={`/brands/${brand.slug}`}
                          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-4">
                            {brand.logo ? (
                              <div className="relative h-10 w-10 rounded-full border bg-white p-1">
                                <Image
                                  src={brand.logo}
                                  alt={brand.name}
                                  fill
                                  className="object-contain p-1"
                                />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600 text-xs font-bold border border-pink-100">
                                {brand.name[0]}
                              </div>
                            )}
                            <span className="text-sm font-medium text-zinc-700 group-hover:text-pink-600 transition-colors">
                              {brand.name}
                            </span>
                          </div>
                          {/* <ChevronRight className="h-4 w-4 text-slate-400" /> */}
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
              <div className="p-4 border-t bg-zinc-50">
                <SheetClose asChild>
                  <Link
                    href="/shop"
                    className="w-full flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-tighter text-zinc-500 py-2"
                  >
                    View All Collections <ArrowRight className="h-3 w-3" />
                  </Link>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        )}

        {/* --- SEARCH OVERLAY --- */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed inset-0 z-100 bg-white flex flex-col"
            >
              <div className="flex items-center gap-1 p-4 border-b bg-white">
                <div className="flex-1">
                  <LiveSearch onResultClick={() => setIsOpen(false)} />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="shrink-0"
                >
                  <X className="w-4 h-6 text-slate-500" />
                </Button>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white p-4 overflow-y-auto"
              >
                <section className="max-w-2xl mx-auto space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    Browse Categories
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pb-8">
                    <CategoryTreeV2
                      categories={categories}
                      onSelect={() => setIsOpen(false)}
                    />
                  </div>
                </section>
                <section className="max-w-2xl mx-auto space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      Trending Now
                    </p>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-6 -mx-2 px-2 no-scrollbar">
                    {trendingProducts.map((product) => (
                      <Link
                        href={`/product/${product.id}`}
                        key={product.id}
                        onClick={() => setIsOpen(false)}
                        className="basis-[40%] md:basis-[25%] shrink-0 group/trend"
                      >
                        <div className="space-y-3">
                          <div className="relative aspect-square w-full bg-[#FBFBFA] rounded-2xl overflow-hidden border">
                            <Image
                              src={product.image || "/placeholder.png"}
                              alt={product.name}
                              fill
                              sizes="200px"
                              className="object-contain p-2 group-hover/trend:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="px-1 space-y-0.5">
                            <h4 className="text-[11px] font-bold text-slate-800 line-clamp-1 uppercase">
                              {product.name}
                            </h4>
                            <p className="text-[10px] font-medium text-rose-500">
                              ₹{product.price.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Link
          href="/"
          className="text-2xl font-black text-pink-600 tracking-tighter flex items-center gap-1"
        >
          <span className="bg-pink-600 text-white px-1 rounded-sm">G</span>
          LOWVIA
        </Link>

        <div className="hidden md:flex flex-1 max-w-md mx-12">
          <VerticalSearch />
        </div>

        {/* Desktop: Nykaa-style mega menu */}
        {!isAdmin && (
          <div className="md:hidden hidden lg:flex flex-1 justify-center relative">
            <div className="relative">
              <button
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
                onFocus={() => setMegaOpen(true)}
                onBlur={() => setMegaOpen(false)}
                className="text-sm font-semibold text-zinc-700 hover:text-pink-600 transition-colors px-3 py-2"
              >
                Categories
              </button>

              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                    className="absolute left-1/2 top-full z-50 -translate-x-1/2 mt-3 w-auto min-w-180 max-w-300 rounded-2xl border bg-white shadow-lg p-6"
                  >
                    <div className="grid grid-cols-5 gap-6">
                      {/* Category columns (4 cols) wrapped in a scrollable sidebar */}
                      <div className="col-span-4">
                        <div className="max-h-105 overflow-y-auto pr-3">
                          <div className="grid grid-cols-4 gap-4">
                            {categories?.map((cat) => (
                              <div key={cat.id} className="min-w-40">
                                <h4 className="text-sm font-extrabold text-zinc-900 mb-2">
                                  <Link
                                    href={buildShopPath([getSegment(cat)])}
                                    className="hover:text-pink-600"
                                  >
                                    {cat.name}
                                  </Link>
                                </h4>
                                <ul className="space-y-2">
                                  {cat.subCategories?.slice(0, 8).map((sub) => (
                                    <li key={sub.id}>
                                      <Link
                                        href={buildShopPath([
                                          getSegment(cat),
                                          getSegment(sub),
                                        ])}
                                        className="text-sm text-zinc-600 hover:text-pink-600 transition-colors block whitespace-nowrap"
                                      >
                                        {sub.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right-side promo / trending */}
                      <aside className="col-span-1 border-l pl-4">
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-black uppercase tracking-widest text-zinc-400">
                            Trending
                          </h5>
                          <div className="grid grid-cols-1 gap-3">
                            {trendingProducts.slice(0, 4).map((p) => (
                              <Link
                                key={p.id}
                                href={`/product/${p.id}`}
                                className="flex items-center gap-3 hover:bg-zinc-50 rounded p-2"
                              >
                                <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-[#FBFBFA] border">
                                  <Image
                                    src={p.image || "/placeholder.png"}
                                    alt={p.name}
                                    fill
                                    className="object-contain p-1"
                                  />
                                </div>
                                <div className="flex-1">
                                  <p className="text-[12px] font-bold text-zinc-800 line-clamp-1">
                                    {p.name}
                                  </p>
                                  <p className="text-[11px] text-rose-600">
                                    ₹{p.price.toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </aside>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* CART SHEET */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-pink-50 hover:text-pink-600 transition-colors"
              >
                <ShoppingBag className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-600 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full shadow-lg border-2 border-white">
                    {count}
                  </span>
                )}
              </Button>
            </SheetTrigger>

            <SheetContent className="flex flex-col w-full sm:max-w-md p-0 overflow-hidden">
              <SheetHeader className="p-6 border-b bg-zinc-50/50">
                <SheetTitle className="flex items-center justify-between">
                  <span className="text-lg font-bold uppercase tracking-tight">
                    Your Bag ({count})
                  </span>
                  <SheetClose className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-pink-600 transition-colors">
                    Close
                  </SheetClose>
                </SheetTitle>
              </SheetHeader>

              {items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
                  <div className="h-24 w-24 bg-pink-50 rounded-full flex items-center justify-center">
                    <ShoppingBag className="h-12 w-12 text-pink-200" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-zinc-800 tracking-tight">
                      Your bag is empty
                    </p>
                    <p className="text-sm text-zinc-500 mt-1">
                      {"Looks like you haven't added anything yet."}
                    </p>
                  </div>
                  <SheetClose asChild>
                    <Button
                      variant="outline"
                      className="rounded-full px-8 h-12 border-zinc-200 hover:bg-pink-600 hover:text-white hover:border-pink-600 transition-all"
                    >
                      Discover Products
                    </Button>
                  </SheetClose>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto px-6 py-6">
                    <div className="space-y-8">
                      {items.map((item) => {
                        const isUpdating = localPendingId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`flex gap-4 group animate-in fade-in slide-in-from-right-4 duration-300 ${isUpdating ? "opacity-50" : ""}`}
                          >
                            <div className="relative h-28 w-24 rounded-xl bg-zinc-50 overflow-hidden shrink-0 border border-zinc-100 shadow-sm">
                              <Image
                                src={
                                  item.product.images?.[0] || "/placeholder.png"
                                }
                                alt={item.product.name}
                                fill
                                sizes="100px"
                                className="object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            </div>
                            <div className="flex flex-col justify-between flex-1 py-1">
                              <div className="space-y-1">
                                <h4 className="text-[10px] font-bold text-zinc-800 leading-tight line-clamp-2 uppercase tracking-wide">
                                  {item.product.name}
                                </h4>
                                {item.variantLabel && (
                                  <p className="text-[9px] text-zinc-500 font-medium uppercase tracking-tight">
                                    {item.variantLabel}
                                  </p>
                                )}
                                <p className="text-sm font-bold text-pink-600">
                                  ₹
                                  {(
                                    item.unitPrice ?? item.product.price
                                  ).toLocaleString("en-IN")}
                                </p>
                                {item.originalPrice &&
                                  (item.unitPrice ?? item.product.price) <
                                    item.originalPrice && (
                                    <p className="text-[9px] text-zinc-400 line-through">
                                      ₹
                                      {item.originalPrice.toLocaleString(
                                        "en-IN",
                                      )}
                                    </p>
                                  )}
                              </div>
                              <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center border border-zinc-200 rounded-full px-1.5 py-0.5 gap-2 bg-white shadow-sm">
                                    <button
                                      onClick={() =>
                                        handleQuantityChange(item.id, -1)
                                      }
                                      disabled={
                                        isPending ||
                                        isUpdating ||
                                        item.quantity <= 1
                                      }
                                      className="h-6 w-6 flex items-center justify-center text-zinc-400 hover:text-pink-600 transition-colors disabled:opacity-30"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="text-[10px] font-black w-5 text-center tabular-nums text-zinc-700">
                                      {isUpdating ? (
                                        <Loader2 className="h-3 w-3 animate-spin mx-auto" />
                                      ) : (
                                        item.quantity
                                      )}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleQuantityChange(item.id, 1)
                                      }
                                      disabled={isPending || isUpdating}
                                      className="h-6 w-6 flex items-center justify-center text-zinc-400 hover:text-pink-600 transition-colors disabled:opacity-30"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                  <p className="text-[10px] font-bold text-zinc-800 tabular-nums min-w-12.5 text-right">
                                    ₹
                                    {(
                                      (item.unitPrice ?? item.product.price) *
                                      item.quantity
                                    ).toLocaleString("en-IN")}
                                  </p>
                                </div>
                                <button
                                  onClick={() => handleRemoveItem(item.id)}
                                  disabled={isPending || isUpdating}
                                  className="h-7 w-7 flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all disabled:opacity-30 border border-transparent hover:border-red-200"
                                >
                                  {isUpdating ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-6 bg-linear-to-t from-zinc-50 to-transparent border-t space-y-4 shadow-2xl">
                    <div className="space-y-3">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Subtotal</span>
                        <span className="text-zinc-900 font-black">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Shipping</span>
                        <span className="text-emerald-600 font-semibold">
                          Free Shipping
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-3 border-t border-zinc-200">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">
                          Total
                        </span>
                        <span className="text-2xl font-black text-pink-600 tracking-tighter">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <SheetClose asChild>
                        <Button
                          variant="outline"
                          className="w-full rounded-full border-zinc-300 h-12 text-[10px] font-black uppercase tracking-widest hover:bg-pink-50 hover:text-pink-600 transition-all"
                          asChild
                        >
                          <Link href="/cart">View Full Cart</Link>
                        </Button>
                      </SheetClose>
                      <Button className="w-full rounded-full h-12 bg-linear-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-[10px] font-black uppercase tracking-widest group shadow-lg transition-all duration-300">
                        Checkout
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>

          {/* AUTH SECTION */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-pink-50 hover:text-pink-600 transition-colors"
              >
                <User className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col w-full">
              <SheetHeader className="p-6 border-b text-left">
                <SheetTitle className="text-lg font-black uppercase tracking-tight">
                  Account
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 p-6">
                {session ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 border">
                      <div className="h-12 w-12 rounded-full bg-pink-600 flex items-center justify-center text-white text-lg font-black shadow-inner">
                        {session.user?.name?.[0]}
                      </div>
                      <div>
                        <p className="font-black text-zinc-900 text-sm leading-none">
                          {session.user?.name}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {session.user?.email}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-1">
                        <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-400">
                          My Account
                        </h2>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <AccountCard
                          href="/wishlist"
                          title="Wishlist"
                          sub="Your favorites"
                          icon={<WishlistIcon linkable={false} />}
                        />
                        <AccountCard
                          href="/account/orders"
                          title="Orders"
                          sub="Track & manage"
                          icon={<Package />}
                        />
                        <AccountCard
                          href="/account/profile"
                          title="Profile"
                          sub="Manage profile"
                          icon={<User2 />}
                        />
                        <AccountCard
                          href="/account/addresses"
                          title="Addresses"
                          sub="Manage addresses"
                          icon={<LocateIcon />}
                        />
                        <AccountCard
                          href="/account/security"
                          title="Settings"
                          sub="Account settings"
                          icon={<Settings />}
                        />
                      </div>
                    </div>
                    <div className="pt-4 border-t">
                      <LogoutButton />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6 text-center pt-10">
                    <div className="h-20 w-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto">
                      <User className="h-10 w-10 text-zinc-200" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-black text-xl uppercase">
                        Join Glowvia
                      </h3>
                      <p className="text-zinc-500 text-sm px-6">
                        Sign in to sync your bag, wishlist and access your
                        orders.
                      </p>
                    </div>
                    <SheetClose asChild>
                      <Button
                        className="w-full h-14 rounded-full bg-zinc-900 uppercase font-black text-[10px] tracking-widest"
                        asChild
                      >
                        <Link href="/login">Sign In / Sign Up</Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
        {/* Mobile: horizontally scrollable category bar */}
        {!isAdmin && (
          <div className="md:hidden hidden border-t bg-white">
            <div className="container mx-auto px-4">
              <nav className="flex gap-3 overflow-x-auto no-scrollbar py-2">
                {categories?.flatMap(
                  (cat) =>
                    cat.subCategories?.map((subCat) => (
                      <Link
                        key={subCat.id}
                        href={buildShopPath([
                          getSegment(cat),
                          getSegment(subCat),
                        ])}
                        className="shrink-0 inline-flex items-center px-3 py-2 rounded-full text-xs font-bold text-zinc-700 bg-white border border-zinc-100 hover:bg-pink-50 transition-colors"
                      >
                        {subCat.name}
                      </Link>
                    )) || [],
                )}
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

// Sub-component for account cards to keep JSX clean
function AccountCard({
  href,
  title,
  sub,
  icon,
}: {
  href: string;
  title: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <SheetClose asChild>
      <Link href={href} className="block group">
        <Card className="relative overflow-hidden border-zinc-100 hover:border-pink-200 hover:shadow-md transition-all duration-300 rounded-2xl p-4">
          <div className="space-y-3 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
              {icon}
            </div>
            <div>
              <p className="text-sm font-black text-zinc-900 leading-none">
                {title}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1 font-medium">
                {sub}
              </p>
            </div>
          </div>
          <div className="absolute -right-2 -bottom-2 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
            <div className="scale-[2.5]">{icon}</div>
          </div>
        </Card>
      </Link>
    </SheetClose>
  );
}
