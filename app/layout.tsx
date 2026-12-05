import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/lib/auth";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "GlowVia — Luxury Beauty Marketplace",
  description: "GlowVia is the luxury beauty platform for premium skincare, makeup, and fragrance experiences.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const session = await auth();

  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${fraunces.variable} ${inter.variable} antialiased`}
      >
        <SessionProvider>
        <div className="flex min-h-screen flex-col">
          {session && (session.user?.role === "SUPER_ADMIN" || session.user?.role === "ADMIN") ?"": (
          <Navbar />)}
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        </SessionProvider>
      </body>
    </html>
  );
}
