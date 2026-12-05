import Link from "next/link";
import { ArrowRight, LayoutDashboard, Package, ShoppingCart, Sparkles, Users } from "lucide-react";

const quickLinks = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Products", href: "/super-admin/products", icon: Package },
  { title: "Orders", href: "/super-admin/orders", icon: ShoppingCart },
  { title: "Customers", href: "/profile", icon: Users },
];

export function DashboardShell() {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-500">Admin workspace</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-pink-200 hover:bg-pink-50 hover:text-pink-700"
                >
                  <Icon className="h-4 w-4" />
                  {item.title}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
