"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserRound,
  MapPinned,
  CreditCard,
  Package,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/profile", label: "Profile", icon: UserRound },
  { href: "/account/addresses", label: "Addresses", icon: MapPinned },
  { href: "/account/payment-methods", label: "Payments", icon: CreditCard },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/security", label: "Security", icon: ShieldCheck },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group flex min-w-max items-center gap-3 rounded-full border px-4 py-3 text-sm transition-all lg:min-w-0 lg:rounded-2xl",
              active
                ? "border-rose-200 bg-rose-50 text-rose-700 shadow-sm"
                : "border-zinc-100 bg-white text-zinc-600 hover:border-zinc-200 hover:bg-zinc-50"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full transition-colors lg:rounded-xl",
                active ? "bg-white text-rose-600" : "bg-zinc-50 text-zinc-500 group-hover:text-rose-600"
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="font-semibold whitespace-nowrap">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
