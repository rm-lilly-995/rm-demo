// lib/menu-config.ts
import { LayoutDashboard, Users, Settings, Database, Shield, SquareChartGantt, BadgeCheckIcon } from "lucide-react";

export const MENU_ITEMS = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["USER", "ADMIN", "SUPER_ADMIN"],
  },
  {
    title: "Categories Management",
    href: "/super-admin/categories",
    icon: Database,
    roles: ["SUPER_ADMIN"],
  },
  
  {
    title: "Brands Management",
    href: "/super-admin/brands",
    icon: Users,
    roles: ["SUPER_ADMIN"],
  },
  
  {
    title: "Top Hero Section",
    href: "/admin/hero",
    icon: Shield,
    roles: ["ADMIN"],
  },
  {
    title: "Top Hero Section",
    href: "/admin/hero",
    icon: Shield,
    roles: ["SUPER_ADMIN"],
  },
  {
    title: "Manage Products",
    href: "/super-admin/products",
    icon: SquareChartGantt,
    roles: ["ADMIN","SUPER_ADMIN"],
  },
  {
    title: "Manage Orders",
    href: "/admin/orders",
    icon: SquareChartGantt,
    roles: ["ADMIN"],
  },
  {
    title: "Manage Orders",
    href: "/super-admin/orders",
    icon: SquareChartGantt,
    roles: ["SUPER_ADMIN"],
  },
  {
    title: "Offers Products",
    href: "/super-admin/offers",
    icon: BadgeCheckIcon,
    roles: ["ADMIN","SUPER_ADMIN"],
  },

];