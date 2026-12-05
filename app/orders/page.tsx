
import { redirect } from "next/navigation";
import MyOrders from "./MyOrders";
import { Order } from "@/types//orders";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function OrdersPage() {
  const session = await auth();

  // 1. Safety Check: If no session, go to login
  if (!session?.user?.email) {
    redirect("/api/auth/signin");
  }

  // 2. Fetch User along with their orders
  const userWithOrders = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  // 3. Type-safe extraction (avoiding 'any')
  // We cast the orders to our Order interface
  const orders: Order[] = (userWithOrders?.orders as Order[]) ?? [];

  return (
    <div className="min-h-screen bg-zinc-50/50 pb-20 pt-10">
      <main className="mx-auto max-w-2xl px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-zinc-900">
            My Orders
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            Track your purchases and status
          </p>
        </div>

        {/* 4. Pass the strictly typed orders to the client component */}
        <MyOrders orders={orders} />
      </main>
    </div>
  );
}