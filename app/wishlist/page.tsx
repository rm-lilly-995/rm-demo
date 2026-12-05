import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { WishlistCard } from "./WishlistCard";
import { WishlistStoreSync } from "./WishlistStoreSync";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const wishlistItems = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: { brand: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const products = wishlistItems.map((item) => item.product);
  const productIds = products.map((p) => p.id);

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 bg-white">
      {/* Keeps global heart icons (Navbar) in sync with DB */}
      <WishlistStoreSync ids={productIds} />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div className="space-y-4">
          <header className="flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center justify-center p-4 bg-rose-50 rounded-full mb-2">
                <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
            </div>
            <h1 className="text-4xl md:text-5xl font-light tracking-tight text-slate-800">
                Your <span className="font-medium">Beauty Edit</span>
            </h1>
            <p className="text-slate-500 font-serif italic text-lg max-w-md">
                A curated space for the products you love most.
            </p>
            </header>
          <p className="text-slate-400 font-medium tracking-widest uppercase text-[10px]">
             {products.length} Favorites
          </p>
        </div>
        
        <Link href="/" className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Continue Browsing
        </Link>
      </header>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product) => (
            <WishlistCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-40 bg-slate-50 rounded-[4rem] border border-slate-100 shadow-inner">
           <Heart className="w-12 h-12 text-slate-200 mx-auto mb-6" />
           <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] mb-8">
             Your collection is currently empty
           </p>
           <Link href="/" className="inline-block px-10 py-4 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 transition-colors shadow-xl">
             Start Exploring
           </Link>
        </div>
      )}
    </div>
  );
}