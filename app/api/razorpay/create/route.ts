import Razorpay from "razorpay";

import type { Orders } from "razorpay/dist/types/orders";

import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID ?? "",
  key_secret: process.env.RAZORPAY_KEY_SECRET ?? "",
});

export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          error: "UNAUTHORIZED",
        },
        {
          status: 401,
        }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: {
        userId: session.user.id,
      },

      include: {
        product: true,
        variant: true,
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        {
          error: "EMPTY_CART",
        },
        {
          status: 400,
        }
      );
    }

    const amount = cartItems.reduce((acc, item) => {
      const price =
        item.unitPrice ?? item.product.price;

      return (
        acc + Number(price) * item.quantity
      );
    }, 0);

    if (amount <= 0) {
      return NextResponse.json(
        {
          error: "INVALID_AMOUNT",
        },
        {
          status: 400,
        }
      );
    }

    const receipt = `receipt_${Date.now()}`;

    const razorpayOrder =
      await new Promise<Orders.RazorpayOrder>(
        (resolve, reject) => {
          razorpay.orders.create(
            {
              amount: Math.round(amount * 100),

              currency: "INR",

              receipt,
            },

            (error, order) => {
              if (error || !order) {
                reject(
                  error ??
                    new Error(
                      "Failed to create Razorpay order"
                    )
                );

                return;
              }

              resolve(order);
            }
          );
        }
      );

    const order = await prisma.order.create({
      data: {
        userId: session.user.id,

        amount,

        currency: "INR",

        razorpayOrderId: razorpayOrder.id,

        status: "PENDING",
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? undefined,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice ?? item.product.price),
            originalPrice: Number(item.originalPrice ?? item.product.originalPrice),
            variantLabel: item.variantLabel ?? item.variant?.label ?? undefined,
          })),
        },
      },
    });

    return NextResponse.json({
      success: true,

      key:
        process.env
          .NEXT_PUBLIC_RAZORPAY_KEY_ID,

      orderId: razorpayOrder.id,

      amount: razorpayOrder.amount,

      currency: razorpayOrder.currency,

      internalOrderId: order.id,
    });
  } catch (error) {
    console.error(
      "RAZORPAY_CREATE_ERROR",
      error
    );

    return NextResponse.json(
      {
        error: "ORDER_CREATION_FAILED",
      },
      {
        status: 500,
      }
    );
  }
}