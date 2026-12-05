// components/app-sidebar.tsx
import { auth } from "@/lib/auth";
import { MENU_ITEMS } from "@/lib/menu-config";
import { prisma } from "@/lib/prisma";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { User } from "lucide-react";
import { LogoutButton } from "./auth/logout-button";
import { Button } from "./ui/button";

function sortCategoriesForSidebar<T extends { name: string | null }>(categories: T[]) {
  const priorityOrder = ["hair", "skin", "makeup", "accessories", "appliances"];

  return [...categories].sort((a, b) => {
    const aName = (a.name?.trim() || "").toLowerCase();
    const bName = (b.name?.trim() || "").toLowerCase();

    const aPriority = priorityOrder.indexOf(aName);
    const bPriority = priorityOrder.indexOf(bName);

    if (aPriority !== -1 && bPriority !== -1) {
      return aPriority - bPriority;
    }

    if (aPriority !== -1) return -1;
    if (bPriority !== -1) return 1;

    const lengthDiff = aName.length - bName.length;
    if (lengthDiff !== 0) return lengthDiff;

    return aName.localeCompare(bName);
  });
}

export async function AppSidebar() {
  const session = await auth();
  const userRole = session?.user?.role || "USER";

  // Filter menu items based on the user's role
  const filteredMenu = MENU_ITEMS.filter((item) => 
    item.roles.includes(userRole)
  );

  // Fetch brands and categories
  let brands: { id: string; name: string; slug: string | null }[] = [];
  let categories: { id: string; name: string; slug: string | null }[] = [];
  try {
    [brands, categories] = await Promise.all([
      prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
      prisma.category.findMany({ where: { isActive: true }, select: { id: true, name: true, slug: true } }),
    ]);
  } catch (error) {
    console.error("Failed to fetch brands/categories:", error);
  }

  const orderedCategories = sortCategoriesForSidebar(categories);

  return (
    <> 
    <Sidebar>
      <SidebarContent>
        {/* User Info Section */}
        <SidebarGroup>
          <SidebarGroupContent>
              <div className="py-4 border-b-2 mb-2">
                {session ? ( <div className="flex items-center gap-4">
                    <div className="flex gap-3 ml-2">
                      <User className="h-5 w-5 text-gray-600 cursor-pointer" />
                      {session.user?.name}
                    </div>{" "}
                    <div className="text-right">
                      <p
                        className={`text-[10px] font-bold uppercase ${
                        session.user?.role?.toString().toUpperCase() === "SUPER_ADMIN"
                            ? "text-red-500"
                          : "text-slate-700"
                        }`}
                      >
                        {session.user?.role}
                      </p>
                    </div>
                  </div>
                ) : (
                  <Link href="/login">
                    <Button
                      size="sm"
                      className="text-white hover:bg-purple-700"
                    >
                      Sign In
                    </Button>
                  </Link>
                )}
              </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Main Menu Items */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMenu.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.href}>
                      <item.icon className="w-4 h-4" />
                      <span className="font-semibold">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Brands Section - Scrollable */}
        {brands.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="font-bold text-slate-900 text-sm">Brands</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="max-h-48 overflow-y-auto pr-2">
                {brands.map((brand) => (
                  <SidebarMenuItem key={brand.id}>
                    <SidebarMenuButton asChild>
                      <Link href={`/brands/${brand.slug}`}>
                        <span className="text-slate-700 font-medium">{brand.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Categories Section - Scrollable */}
        {orderedCategories.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="font-bold text-slate-900 text-sm">Categories</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="max-h-48 overflow-y-auto pr-2">
                {orderedCategories.map((category) => (
                  <SidebarMenuItem key={category.id}>
                    <SidebarMenuButton asChild>
                      <Link href={`/shop/${category.slug}`}>
                        <span className="text-slate-700 font-medium">{category.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

        <SidebarFooter>
          <div className="font-extrabold flex justify-center p-4">
          <LogoutButton />
          </div>
        </SidebarFooter>
    </Sidebar>
    </>
  );
}