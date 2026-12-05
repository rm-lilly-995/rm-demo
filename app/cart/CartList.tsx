"use client";

import { useTransition, useState } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  Trash2,
  Plus,
  Minus,
  Loader2,
  ShoppingBag,
} from "lucide-react";

import {
  removeItemFromCart,
  updateCartQuantity,
} from "@/lib/actions/addToCart/actions";

import { useCartStore } from "@/store/use-cart-store";

import { useRouter } from "next/navigation";

import {
  Brand,
  CartItem,
  Product,
} from "@prisma/client";

import { Button } from "@/components/ui/button";

import { Separator } from "@/components/ui/separator";

declare global {
  interface Window {
    Razorpay: new (
      options: RazorpayOptions
    ) => RazorpayInstance;
  }
}

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error: {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;

    metadata: {
      order_id: string;
      payment_id: string;
    };
  };
}

interface RazorpayOptions {
  key: string;

  amount: number;

  currency: string;

  name: string;

  description: string;

  order_id: string;

  handler: (
    response: RazorpaySuccessResponse
  ) => Promise<void>;

  theme: {
    color: string;
  };
}

interface RazorpayInstance {
  open: () => void;

  on: (
    event: string,
    callback: (
      response: RazorpayFailedResponse
    ) => void
  ) => void;
}

async function loadRazorpayScript() {
  if (typeof window === "undefined") return;

  if (window.Razorpay) return;

  return new Promise<void>(
    (resolve, reject) => {
      const script =
        document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      script.onload = () => resolve();

      script.onerror = () =>
        reject(
          new Error(
            "Failed to load Razorpay SDK"
          )
        );

      document.body.appendChild(script);
    }
  );
}

interface CartItemWithProduct
  extends CartItem {
  product: Product & {
    brand: Brand;
  };
}

export default function CartList({
  initialItems,
}: {
  initialItems: CartItemWithProduct[];
}) {
  const [isPending, startTransition] =
    useTransition();

  const [activeId, setActiveId] =
    useState<string | null>(null);

  const [checkoutLoading, setCheckoutLoading] =
    useState(false);

  const refreshStore = useCartStore(
    (state) => state.refresh
  );

  const router = useRouter();

  const total = initialItems.reduce(
    (acc, item) => {
      const price =
        item.unitPrice ?? item.product.price;

      return acc + price * item.quantity;
    },
    0
  );

  const handleAction = (
    itemId: string,
    action: () => Promise<void>
  ) => {
    setActiveId(itemId);

    startTransition(async () => {
      try {
        await action();

        await refreshStore();

        router.refresh();
      } catch (error) {
        console.error(error);
      } finally {
        setActiveId(null);
      }
    });
  };

  const handleCheckout = async () => {
    try {
      setCheckoutLoading(true);

      await loadRazorpayScript();

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay SDK failed to load"
        );
      }

      const createRes = await fetch(
        "/api/razorpay/create",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      const data = await createRes.json();

      if (!createRes.ok) {
        throw new Error(
          data.error ||
            "Failed to create payment order"
        );
      }

      const options: RazorpayOptions = {
        key: data.key,

        amount: Number(data.amount),

        currency: data.currency,

        name: "Glowvia",

        description:
          "Complete your order payment",

        order_id: data.orderId,

        handler: async (
          response: RazorpaySuccessResponse
        ) => {
          const verifyRes = await fetch(
            "/api/razorpay/verify",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_signature:
                  response.razorpay_signature,
              }),
            }
          );

          const verifyData =
            await verifyRes.json();

          if (!verifyRes.ok) {
            window.alert(
              verifyData.error ||
                "Payment verification failed."
            );

            return;
          }

          await refreshStore();

          router.push("/orders");
        },

        theme: {
          color: "#ec4899",
        },
      };

      const rzp =
        new window.Razorpay(options);

      rzp.on(
        "payment.failed",
        (
          response: RazorpayFailedResponse
        ) => {
          console.error(
            "Razorpay payment failed",
            response
          );

          window.alert(
            response.error.description ||
              "Payment failed"
          );
        }
      );

      rzp.open();
    } catch (error) {
      console.error(error);

      window.alert(
        error instanceof Error
          ? error.message
          : "Checkout failed."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (initialItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40 animate-in fade-in duration-700">
        <ShoppingBag className="w-5 h-5 text-zinc-300 mb-4 stroke-[1.5]" />

        <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400">
          Your bag is empty
        </p>

        <Link
          href="/"
          className="mt-6 text-[10px] uppercase tracking-widest border-b border-zinc-200 pb-1 hover:border-zinc-900 transition-colors"
        >
          Shop New Arrivals
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
      <div className="lg:col-span-7 space-y-12">
        {initialItems.map((item) => {
          const isUpdating =
            isPending &&
            activeId === item.id;

          const img = Array.isArray(
            item.product.images
          )
            ? item.product.images[0]
            : "/placeholder.png";

          return (
            <div
              key={item.id}
              className="flex gap-8 group"
            >
              <div className="relative h-24 w-20 flex-none bg-zinc-50 overflow-hidden">
                <Link
                  href={`/product/${item.product.id}`}
                >
                  <Image
                    src={img}
                    alt={item.product.name}
                    fill
                    className="object-cover grayscale-[0.5] hover:grayscale-0 transition-all duration-700"
                  />
                </Link>
              </div>

              <div className="flex flex-1 flex-col justify-between py-1">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-400 font-bold">
                      {item.product.brand.name}
                    </span>

                    <Link
                      href={`/product/${item.product.id}`}
                    >
                      <h2 className="text-[11px] uppercase tracking-[0.15em] font-medium text-zinc-800 line-clamp-1">
                        {item.product.name}
                      </h2>
                    </Link>

                    <p className="text-[10px] text-zinc-400 tabular-nums">
                      UNIT / ₹
                      {(
                        item.unitPrice ??
                        item.product.price
                      ).toLocaleString("en-IN")}
                    </p>

                    {item.variantLabel ? (
                      <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                        {item.variantLabel}
                      </p>
                    ) : null}
                  </div>

                  <p className="text-[11px] font-bold text-zinc-900 tabular-nums">
                    ₹
                    {(
                      (item.unitPrice ??
                        item.product.price) *
                      item.quantity
                    ).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center border border-zinc-100 rounded-sm">
                    <button
                      onClick={() =>
                        handleAction(
                          item.id,
                          async () => {
                            await updateCartQuantity(
                              item.id,
                              -1
                            );
                          }
                        )
                      }
                      disabled={
                        item.quantity <= 1 ||
                        isPending
                      }
                      className="p-1 px-2 text-zinc-400 hover:text-zinc-900 disabled:opacity-20"
                    >
                      <Minus className="h-3 w-3" />
                    </button>

                    <span className="w-6 text-center text-[10px] font-bold tabular-nums text-zinc-600">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        handleAction(
                          item.id,
                          async () => {
                            await updateCartQuantity(
                              item.id,
                              1
                            );
                          }
                        )
                      }
                      disabled={isPending}
                      className="p-1 px-2 text-zinc-400 hover:text-zinc-900 disabled:opacity-20"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      handleAction(
                        item.id,
                        async () => {
                          await removeItemFromCart(
                            item.id
                          );
                        }
                      )
                    }
                    disabled={isPending}
                    className="text-zinc-300 hover:text-zinc-900 transition-colors"
                  >
                    {isUpdating ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3 stroke-[1.5]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-5">
        <div className="sticky top-32 space-y-8 lg:pl-12 lg:border-l border-zinc-100">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-zinc-900">
            Summary
          </p>

          <div className="space-y-4">
            <div className="flex justify-between text-[11px] uppercase tracking-widest text-zinc-500">
              <span>Subtotal</span>

              <span className="text-zinc-900 tabular-nums">
                ₹
                {total.toLocaleString(
                  "en-IN"
                )}
              </span>
            </div>

            <div className="flex justify-between text-[11px] uppercase tracking-widest text-zinc-500">
              <span>Shipping</span>

              <span className="text-zinc-400 font-medium">
                Standard / Free
              </span>
            </div>

            <Separator className="bg-zinc-100 mt-8!" />

            <div className="flex justify-between items-baseline pt-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-900 font-bold">
                Total
              </span>

              <span className="text-2xl font-light tracking-tighter text-zinc-900 tabular-nums">
                ₹
                {total.toLocaleString(
                  "en-IN"
                )}
              </span>
            </div>
          </div>

          <Button
            onClick={handleCheckout}
            disabled={
              checkoutLoading ||
              total <= 0
            }
            className="w-full bg-zinc-900 text-white py-7 rounded-none text-[10px] uppercase tracking-[0.25em] hover:bg-zinc-800 transition-all shadow-none h-auto"
          >
            {checkoutLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing
              </span>
            ) : (
              "Checkout"
            )}
          </Button>

          <p className="text-[9px] text-center text-zinc-400 uppercase tracking-widest leading-loose pt-4">
            Secure Transaction • Worldwide
            Delivery
          </p>
        </div>
      </div>
    </div>
  );
}