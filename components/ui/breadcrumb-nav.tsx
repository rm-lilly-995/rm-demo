// components/ui/breadcrumb-nav.tsx
"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

export function BreadcrumbNav({ items }: { items: BreadcrumbItem[] }) {
    return (
    <nav className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-8">
      <Link href="/" className="hover:text-zinc-900 transition-colors">
        <Home className="w-3 h-3" />
      </Link>
      
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-3 h-3 text-zinc-300" />
          {item.active || !item.href ? (
            <span className="font-black text-zinc-900 tracking-[0.1em]">
              {item.label}
            </span>
          ) : (
            <Link 
              href={item.href} 
              className="hover:text-zinc-900 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}