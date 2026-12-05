"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  User, 
  Menu, 
  ShoppingBag, 
  Minus, 
  Plus, 
  Trash2, 
  ArrowRight, 
  ChevronRight,
  Heart,
  Package,
  Settings,
  User2,
  LocateIcon,
  X,
  Search,
  Sparkles, // Added missing import
} from "lucide-react";
import { Session } from "next-auth";

import { useCartStore } from "@/store/use-cart-store";
import { slugify } from "@/types/offers";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LogoutButton } from "./auth/logout-button";
import VerticalSearch from "./search/VerticalSearch";
import { removeItemFromCart, updateCartQuantity } from "@/lib/actions/addToCart/actions";
import dynamic from "next/dynamic";
import { Card } from "./ui/card";
import LiveSearch from "./Navigation/LiveSearch";
import { AnimatePresence, motion } from "framer-motion";

// --- FIXED TYPES & INTERFACES ---

interface SubCategory {
  id: string;
  name: string;
  slug?: string;
}

interface Category {
  id: string;
  name: string;
  slug?: string;
  subCategories?: SubCategory[];
}

interface Brand {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
}

// Fixed: Added the SearchProduct interface to resolve "Cannot find name 'SearchProduct'"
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
  trendingProducts: SearchProduct[]; // Fixed: Added trendingProducts to props
}

const WishlistIcon = dynamic(() => import("../components/Navigation/WishlistIcon/WishlistIcon"), { 
  ssr: false,
  loading: () => <Heart className="w-6 h-6 text-zinc-200" /> 
});

export default function NavbarClient({ 
  session, 
  categories, 
  brands, 
  trendingProducts = [] // Default to empty array to prevent map errors
}: NavbarClientProps) {
  const { items, count, totalAmount, refresh } = useCartStore();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleQuantityChange = async (itemId: string, delta: number) => {
    startTransition(async () => {
      await updateCartQuantity(itemId, delta);
      await refresh(); 
    });
  };

  const handleRemoveItem = async (itemId: string) => {
    startTransition(async () => {
      try {
        await removeItemFromCart(itemId);
        await refresh();
      } catch (error) {
        console.error("Failed to remove item", error);
      }
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        
        {/* --- MOBILE MENU SIDEBAR --- */}
        <div className="flex items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] p-0 sm:w-95 flex flex-col h-full bg-white">
              <div className="flex items-center justify-between border-b p-5 bg-zinc-50">
                <div className="flex gap-5">
                  <Link href="/account"><User className="h-6 w-6 text-zinc-600" /></Link>
                  <div className="relative">
                      <ShoppingBag className="h-6 w-6 text-zinc-600" />
                      {count > 0 && <span className="absolute -top-1 -right-1 bg-pink-600 text-[10px] text-white rounded-full h-4 w-4 flex items-center justify-center font-bold">{count}</span>}
                  </div>
                </div>
                <span className="text-xs font-bold text-pink-600 tracking-widest uppercase italic">Glowvia</span>
              </div>

              <Tabs defaultValue="categories" className="w-full flex-1 flex flex-col">
                <TabsList className="w-full justify-start rounded-none border-b bg-white h-14 p-0">
                  <TabsTrigger value="categories" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-xs font-bold uppercase tracking-widest">
                    Categories
                  </TabsTrigger>
                  <TabsTrigger value="brands" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-xs font-bold uppercase tracking-widest">
                    Brands
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="categories" className="m-0 bg-white flex-1 overflow-y-auto">
                  <Accordion type="single" collapsible className="w-full">
                    {categories?.map((cat, index) => (
                      <AccordionItem key={cat.id} value={`item-${index}`} className="border-b px-4">
                        <AccordionTrigger className="hover:no-underline py-4 text-zinc-800 font-semibold text-sm capitalize">
                          <span>{cat.name}</span>
                        </AccordionTrigger>
                        <AccordionContent className="bg-zinc-50 -mx-4 px-8 py-2">
                          <ul className="space-y-4 py-2">
                            {/* View All Collection */}
                            <li>
                              <SheetClose asChild>
                                <Link
                                  href={`/shop/${encodeURIComponent(slugify(cat.slug ?? cat.name ?? cat.id))}`}
                                  className="text-pink-600 font-bold hover:text-pink-700 transition-colors text-xs flex items-center justify-between hover:bg-pink-50 px-2 py-1.5 rounded"
                                >
                                  ✓ Complete {cat.name} Collection
                                  <ChevronRight className="h-3 w-3" />
                                </Link>
                              </SheetClose>
                            </li>
                            {/* Child categories */}
                            {cat.subCategories?.map((sub) => (
                              <li key={sub.id}>
                                <SheetClose asChild>
                                  <Link
                              href={`/shop/${encodeURIComponent(slugify(cat.slug ?? cat.name ?? cat.id))}/${encodeURIComponent(slugify(sub.slug ?? sub.name ?? sub.id))}`}
                              className="text-zinc-500 hover:text-pink-600 transition-colors text-sm flex items-center justify-between"
                            >
                              {sub.name}
                              <ChevronRight className="h-3 w-3 opacity-30" />
                            </Link>
                                </SheetClose>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </TabsContent>

                <TabsContent value="brands" className="m-0 bg-white flex-1 overflow-y-auto">
                  <div className="flex flex-col">
                    {brands?.map((brand) => (
                      <SheetClose key={brand.id} asChild>
                        <Link href={`/brands/${brand.slug}`} className="flex items-center justify-between px-6 py-4 border-b hover:bg-zinc-50 transition-colors group">
                          <div className="flex items-center gap-4">
                            {brand.logo ? (
                              <div className="relative h-10 w-10 rounded-full border bg-white p-1">
                                 <Image src={brand.logo} alt={brand.name} fill className="object-contain p-1" />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600 text-xs font-bold border border-pink-100">
                                {brand.name[0]}
                              </div>
                            )}
                            <span className="text-sm font-medium text-zinc-700 group-hover:text-pink-600 transition-colors">{brand.name}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-zinc-300" />
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
              <div className="p-4 border-t bg-zinc-50">
                  <SheetClose asChild>
                      <Link href="/shop" className="w-full flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-tighter text-zinc-500 py-2">
                          View All Collections <ArrowRight className="h-3 w-3" />
                      </Link>
                  </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
          <div className="md:hidden flex justify-end ml-2">
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)} className="text-slate-700 active:scale-95 transition-transform">
              <Search className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* --- SEARCH OVERLAY --- */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed inset-0 z-100 bg-white flex flex-col overflow-hidden"
            >
              <div className="flex items-center gap-2 p-4 border-b">
                <div className="flex-1">
                  <LiveSearch onResultClick={() => setIsOpen(false)} />
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className=" overflow-y-auto py-8 px-6 space-y-10">
                <section className="max-w-2xl mx-auto space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Browse Categories</p>
                  <div className="grid grid-cols-2 gap-3">
                    {categories.map((cat) => (
                      <Link 
                        href={`/category/${cat.id}`} 
                        key={cat.id}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-rose-50"
                      >
                        <span className="text-sm font-medium text-slate-700 group-hover:text-rose-600">{cat.name}</span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    ))}
                  </div>
                </section>

                <section className="max-w-2xl mx-auto space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Trending Now</p>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </div>

                  <div className="flex gap-4 overflow-x-auto pb-6 -mx-2 px-2 no-scrollbar">
                    {trendingProducts.map((product) => (
                      <Link 
                        href={`/product/${product.id}`} 
                        key={product.id}
                        onClick={() => setIsOpen(false)}
                        className="basis-[45%] shrink-0 group/trend"
                      >
                        <div className="space-y-3">
                          <div className="relative aspect-3/4 w-full bg-[#FBFBFA] rounded-2xl overflow-hidden border">
                            <Image 
                              src={product.image || "/placeholder.png"} 
                              alt={product.name}
                              fill
                              sizes="(max-width: 768px) 45vw, 200px"
                              className="object-contain p-4 group-hover/trend:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="px-1 space-y-0.5">
                            <h4 className="text-[11px] font-bold text-slate-800 line-clamp-1 uppercase">{product.name}</h4>
                            <p className="text-[10px] font-medium text-rose-500">₹{product.price.toLocaleString()}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- BRAND CENTER/LOGO --- */}
        <Link href="/" className="text-2xl font-black text-pink-600 tracking-tighter flex items-center gap-1">
          <span className="bg-pink-600 text-white px-1 rounded-sm">G</span>LOWVIA
        </Link>

        {/* --- DESKTOP SEARCH --- */}
        <div className="hidden md:flex flex-1 max-w-md mx-12">
          <div className="w-full relative group">
            <VerticalSearch />
          </div>
        </div>

        {/* --- ACTION ICONS --- */}
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative hover:bg-pink-50 hover:text-pink-600 transition-colors">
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
                  <span className="text-lg font-bold uppercase tracking-tight">Your Bag ({count})</span>
                </SheetTitle>
              </SheetHeader>

              {items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
                  <div className="h-24 w-24 bg-pink-50 rounded-full flex items-center justify-center">
                    <ShoppingBag className="h-12 w-12 text-pink-200" />
                  </div>
                  <p className="text-lg font-bold text-zinc-800 tracking-tight">Your bag is empty</p>
                  <SheetClose asChild>
                    <Button variant="outline" className="rounded-full px-8 h-12">Discover Products</Button>
                  </SheetClose>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto px-6 py-6">
                    <div className="space-y-8">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-4 group">
                          <div className="relative h-28 w-24 rounded-xl bg-zinc-50 overflow-hidden shrink-0 border">
                            <Image src={item.product.images?.[0] || "/placeholder.png"} alt={item.product.name} fill className="object-cover" />
                          </div>
                          <div className="flex flex-col justify-between flex-1 py-1">
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-zinc-800 uppercase line-clamp-2">{item.product.name}</h4>
                              {item.variantLabel && (
                                <p className="text-[9px] text-zinc-500 font-medium uppercase">{item.variantLabel}</p>
                              )}
                              <p className="text-sm text-pink-600 font-bold">₹{(item.unitPrice ?? item.product.price).toLocaleString('en-IN')}</p>
                            </div>
                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center border rounded-full px-1.5 py-1 gap-4 bg-white">
                                <button onClick={() => handleQuantityChange(item.id, -1)} disabled={isPending || item.quantity <= 1} className="h-7 w-7 flex items-center justify-center text-zinc-400"><Minus className="h-3 w-3" /></button>
                                <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                                <button onClick={() => handleQuantityChange(item.id, 1)} disabled={isPending} className="h-7 w-7 flex items-center justify-center text-zinc-400"><Plus className="h-3 w-3" /></button>
                              </div>
                              <button onClick={() => handleRemoveItem(item.id)} disabled={isPending} className="text-zinc-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-linear-to-t from-zinc-50 to-transparent border-t space-y-4 shadow-2xl">
                    <div className="space-y-3">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Subtotal</span>
                        <span className="text-zinc-900 font-black">₹{totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Shipping</span>
                        <span className="text-emerald-600 font-semibold">Free Shipping</span>
                      </div>
                      <div className="flex justify-between items-baseline pt-3 border-t border-zinc-200">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Total</span>
                        <span className="text-2xl font-black text-pink-600 tracking-tighter">₹{totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                    <Button className="w-full rounded-full h-12 bg-linear-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-[10px] font-black uppercase tracking-widest group shadow-lg transition-all duration-300">
                      Checkout <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-pink-50 hover:text-pink-600 transition-colors">
                <User className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col w-full">
              <SheetHeader className="p-6 border-b text-left">
                <SheetTitle className="text-lg font-black uppercase tracking-tight">Account</SheetTitle>
              </SheetHeader>
              <div className="flex-1 p-6">
                {session ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 border">
                      <div className="h-12 w-12 rounded-full bg-pink-600 flex items-center justify-center text-white text-lg font-black">{session.user?.name?.[0]}</div>
                      <div>
                        <p className="font-black text-zinc-900 text-sm leading-none">{session.user?.name}</p>
                        <p className="text-xs text-zinc-500 mt-1">{session.user?.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                       <SheetClose asChild><Link href="/wishlist"><Card className="p-4 hover:border-pink-200"><WishlistIcon linkable={false} /><p className="text-sm font-black mt-2">Wishlist</p></Card></Link></SheetClose>
                       <SheetClose asChild><Link href="/account/orders"><Card className="p-4 hover:border-pink-200"><Package /><p className="text-sm font-black mt-2">Orders</p></Card></Link></SheetClose>
                    </div>
                    <div className="pt-4 border-t"><LogoutButton /></div>
                  </div>
                ) : (
                  <div className="space-y-6 text-center pt-10">
                    <div className="h-20 w-20 bg-pink-50 rounded-full flex items-center justify-center mx-auto text-pink-600"><User className="h-10 w-10" /></div>
                    <h3 className="text-xl font-black uppercase tracking-tighter">Welcome Back</h3>
                    <Link href="/login" className="w-full block"><SheetClose asChild><Button className="w-full bg-pink-600 h-12 rounded-full font-black text-xs">Sign In</Button></SheetClose></Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}