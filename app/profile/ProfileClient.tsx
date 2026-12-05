"use client";

import React from "react";
import Link from "next/link";
import { Package, Heart, Settings, CreditCard, MapPin, LogOut, ChevronRight, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EditProfileModal } from "./EditProfileModal";

interface ProfileClientProps {
  user: { name: string; email: string; image?: string | null; role: string };
  stats: { orders: number; wishlist: number; reviews: number; cart: number };
}

export default function ProfileClient({ user, stats }: ProfileClientProps) {
  return (
    <>
    <div className="min-h-screen bg-zinc-50/50 pb-20">
      <div className="h-40 w-full bg-linear-to-r from-pink-500 to-rose-400" />

      <main className="max-w-2xl mx-auto px-4 -mt-16">
        {/* Profile Header */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 mb-6">
          <div className="flex flex-col items-center text-center">
            <div className="h-28 w-28 rounded-full border-4 border-white bg-zinc-100 shadow-xl overflow-hidden flex items-center justify-center">
              {user.image ? (
                <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-4xl font-black text-zinc-300">{user.name[0]}</span>
              )}
            </div>
            <div className="p-4">
            <EditProfileModal user={user} variant="card" />
            </div>

            <div className="mt-4">
              <h1 className="text-2xl font-black tracking-tight text-zinc-900 uppercase italic">
                {user.name}
              </h1>
              <p className="text-sm text-zinc-500 font-medium">{user.email}</p>
            </div>

            <div className="flex gap-2 mt-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-[10px] font-black text-white uppercase tracking-widest">
                {user.role}
              </span>
              {user.role !== "USER" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[10px] font-black text-amber-700 uppercase tracking-widest">
                  <ShieldCheck className="h-3 w-3" /> Admin Access
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Dynamic Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-8">
            <StatCard label="Orders" value={stats.orders} icon={<Package className="h-3 w-3" />} href="/account/orders"/>
            <StatCard label="Wishlist" value={stats.wishlist} icon={<Heart className="h-3 w-3" />}  href="/wishlist"/>
            <StatCard label="Reviews" value={stats.reviews} icon={<Star className="h-3 w-3" />}  href="/account/profile"/>
        </div>

        {/* Settings Grid */}
        <div className="space-y-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">Manage Account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ProfileMenuCard href="/account/orders" icon={<Package />} label="My Orders" sub={`${stats.orders} items placed`} />
            <ProfileMenuCard href="/wishlist" icon={<Heart />} label="Wishlist" sub={`${stats.wishlist} saved items`} />
            <ProfileMenuCard href="/account/addresses" icon={<MapPin />} label="Addresses" sub="Shipping info" />
            <ProfileMenuCard href="/account/security" icon={<Settings />} label="Settings" sub="Privacy & Profile" />
          </div>

          <Button variant="outline" className="w-full h-14 rounded-2xl border-zinc-200 text-zinc-400 font-bold hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all gap-2 mt-4">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </main>
    </div>
    <EditProfileModal user={user} />
    </>
  );
}

// --- Internal Helpers ---
function StatCard({ label, value, icon, href }: { label: string; value: number; icon: React.ReactNode; href:string }) {
  return (
    <Link href={href}>
    <div className="bg-white p-4 rounded-2xl border border-zinc-100 text-center shadow-sm relative overflow-hidden group">
      <div className="relative z-10">
        <p className="text-2xl font-black text-zinc-900">{value}</p>
        <p className="text-[10px] font-bold text-zinc-400 uppercase flex items-center justify-center gap-1">
          {label}
        </p>
      </div>
      </div>
      </Link>
  );
}

function ProfileMenuCard({ href, icon, label, sub }: { href: string; icon: React.ReactNode; label: string; sub: string }) {
    return (
      <Link href={href} className="group">
        <Card className="p-4 rounded-2xl border-zinc-100 hover:border-pink-200 hover:shadow-md transition-all duration-300 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-zinc-50 text-zinc-400 group-hover:bg-pink-50 group-hover:text-pink-600 flex items-center justify-center transition-colors">
              {icon}
            </div>
            <div>
              <p className="text-sm font-black text-zinc-900 italic">{label}</p>
              <p className="text-[10px] text-zinc-500 font-medium">{sub}</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-zinc-300 group-hover:text-pink-600 group-hover:translate-x-1 transition-all" />
        </Card>
      </Link>
    );
}