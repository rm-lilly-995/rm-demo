"use client";

import React from "react";
import { Package, ChevronRight, Clock, CheckCircle2, Truck, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Order } from "@/types/orders";

interface MyOrdersProps {
  orders: Order[];
}

export default function MyOrders({ orders }: MyOrdersProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed border-zinc-200 bg-white py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-zinc-50">
          <Package className="h-8 w-8 text-zinc-300" />
        </div>
        <h3 className="text-sm font-black uppercase tracking-widest text-zinc-900">No orders found</h3>
        <p className="mt-1 text-xs font-medium text-zinc-500">{"You haven't placed any orders yet."}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: order.currency || "INR",
  }).format(order.amount);

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Card className="group relative overflow-hidden rounded-[2rem] border-zinc-100 p-5 transition-all hover:border-pink-200 hover:shadow-xl hover:shadow-pink-500/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-400 transition-colors group-hover:bg-pink-50 group-hover:text-pink-600">
            <Package className="h-7 w-7" />
          </div>
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                ID: {order.razorpayOrderId.slice(-10)}
              </span>
              <StatusBadge status={order.status} />
            </div>
            <h4 className="text-base font-black italic tracking-tight text-zinc-900">
              Ordered on {formattedDate}
            </h4>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-50 pt-4 sm:border-none sm:pt-0 sm:justify-end gap-6">
          <div className="text-left sm:text-right">
            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total Amount</p>
            <p className="text-xl font-black tracking-tighter text-zinc-900">{formattedPrice}</p>
          </div>
          <button className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-white shadow-lg transition-all hover:bg-pink-600 active:scale-90">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const configs: Record<string, { color: string; icon: React.ElementType }> = {
    PENDING: { color: "bg-amber-50 text-amber-600 border-amber-100", icon: Clock },
    SUCCESS: { color: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: CheckCircle2 },
    SHIPPED: { color: "bg-blue-50 text-blue-600 border-blue-100", icon: Truck },
    FAILED: { color: "bg-rose-50 text-rose-600 border-rose-100", icon: AlertCircle },
  };

  const config = configs[status] || configs.PENDING;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${config.color}`}>
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}