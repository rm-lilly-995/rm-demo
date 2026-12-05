import Link from "next/link";
import { Menu, ShoppingBag, User } from "lucide-react";
import { useSession, signOut } from "next-auth/react"; // 1. Added these

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import VerticalSearch from "./search/VerticalSearch";
import { LogoutButton } from "./auth/logout-button";
import { auth } from "@/lib/auth";
// import { useState } from "react";
// import { LogoutButton } from "./auth/LogoutButton";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

const categories = [
  { name: "Makeup", sub: ["Lipstick", "Foundation", "Mascara"] },
  { name: "Skin", sub: ["Cleansers", "Moisturizers", "Serums"] },
  { name: "Bath & Body", sub: ["Body Wash", "Lotions"] },
  { name: "Fragrance", sub: ["Perfume", "Deodorant"] },
  { name: "Appliances", sub: ["Hair Dryers", "Straighteners"] },
];

const rightSideMenu = [
  { name: "Profile"},
  { name: "Orders"},
  { name: "Addresses"},
  { name: "Wishlist"},
  { name: "Appliances", sub: ["Hair Dryers", "Straighteners"] },
];

export default async function Navbar() {
  // 2. Replaced 'await auth()' with the hook
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Mobile Nav */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>

          <SheetContent side="left" className="w-[85%] p-0 sm:w-[350px]">
            <div className="flex items-center justify-between border-b p-4 bg-white">
              <div className="flex gap-4">
                <User className="h-6 w-6 text-gray-500" />
                <ShoppingBag className="h-6 w-6 text-gray-500" />
              </div>
              <SheetHeader className="hidden">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
            </div>

            <Tabs defaultValue="categories" className="w-full">
              <TabsList className="w-full justify-start rounded-none border-b bg-white h-12 p-0">
                <TabsTrigger
                  value="categories"
                  className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-sm font-bold uppercase tracking-wide"
                >
                  Categories
                </TabsTrigger>
                <TabsTrigger
                  value="brands"
                  className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-pink-600 data-[state=active]:text-pink-600 text-sm font-bold uppercase tracking-wide"
                >
                  Brands
                </TabsTrigger>
              </TabsList>

              <TabsContent value="categories" className="m-0 bg-white">
                <Accordion type="single" collapsible className="w-full">
                  {categories.map((cat, index) => (
                    <AccordionItem
                      key={index}
                      value={`item-${index}`}
                      className="border-b px-4"
                    >
                      <AccordionTrigger className="hover:no-underline py-4 text-gray-700 font-medium text-sm">
                        <span>{cat.name}</span>
                      </AccordionTrigger>
                      <AccordionContent className="bg-gray-50 -mx-4 px-8 py-2">
                        <ul className="space-y-4 py-2">
                          {cat.sub.map((subItem) => (
                            <li
                              key={subItem}
                              className="text-gray-600 hover:text-pink-600 cursor-pointer text-sm"
                            >
                              {subItem}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </TabsContent>
            </Tabs>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <Link href="/" className="text-xl font-bold">
          Glowvia
        </Link>

        <div className="p-4 hidden md:flex justify-center items-center w-full m-auto">
          <VerticalSearch />
        </div>
        {/* Desktop Nav */}
        {/* <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition"
            >
              {item.label}
            </Link>
          ))}
        </nav> */}

        {/* User Actions Section */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            {/* Using the new Clean Component */}
            <ShoppingBag className="h-5 w-5 text-gray-600 cursor-pointer" />
            <div className="flex">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="">
                    <User className="h-5 w-5 text-gray-600 cursor-pointer" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="right" className="w-[85%] p-0 sm:w-[350px]">
                  <div className="flex items-center justify-between border-b p-4 bg-white">
                    <div className="flex gap-4">
                      <div className="">
                        {session ? (
                          <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                              {/* <p className="text-xs font-bold leading-tight">
                                {session.user?.name}
                              </p> */}
                              {/* <p
                                className={`text-[10px] font-bold uppercase ${
                                  session.user?.role === "super-admin"
                                    ? "text-red-500"
                                    : "text-pink-600"
                                }`}
                              >
                                {session.user?.role}
                              </p> */}
                            </div>
                            {/* Using the new Clean Component */}
                            <div className="flex gap-3 ml-2">
                              <User className="h-5 w-5 text-gray-600 cursor-pointer" />
                              {session.user?.name}
                            </div>{" "}
                            |
                            <LogoutButton />
                          </div>
                        ) : (
                          <Link href="/login">
                            <SheetClose asChild>
                            <Button
                              size="sm"
                              className="text-white hover:bg-purple-700"
                              >
                              Sign In
                            </Button>
                            </SheetClose>
                          </Link>
                        )}
                      </div>
                      {/* <ShoppingBag className="h-6 w-6 text-gray-500" /> */}
                    </div>
                    <SheetHeader className="hidden">
                      <SheetTitle>Menu</SheetTitle>
                    </SheetHeader>
                  </div>

                  <Tabs defaultValue="categories" className="w-full">
                    <TabsContent value="categories" className="m-0 bg-white">
                      <Accordion type="single" collapsible className="w-full">
                        {rightSideMenu.map((item, index) => (
                          <AccordionItem
                            key={index}
                            value={`item-${index}`}
                            className="border-b px-4"
                          >
                            <AccordionTrigger className="hover:no-underline py-4 text-gray-700 font-medium text-sm">
                              <span>{item.name}</span>
                            </AccordionTrigger>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </TabsContent>
                  </Tabs>

                  <SheetFooter>
                    <div className="p-4 bg-black/10 rounded-2xl shadow-md">
                      {session ? (
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            {/* <p className="text-xs font-bold leading-tight">
                              {session.user?.name}
                            </p> */}
                            {/* <p
                              className={`text-[10px] font-bold uppercase ${
                                session.user?.role === "super-admin"
                                  ? "text-red-500"
                                  : "text-pink-600"
                              }`}
                            >
                              {session.user?.role}
                            </p> */}
                          </div>
                          {/* Using the new Clean Component */}
                          <div className="flex gap-3 ml-2">
                            <User className="h-5 w-5 text-gray-600 cursor-pointer" />
                            {session.user?.name}
                          </div>{" "}
                          |
                          <LogoutButton />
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
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
      <div className="p-4 bg-gray-50/50 md:hidden">
        <VerticalSearch />
      </div>
    </header>
  );
}
