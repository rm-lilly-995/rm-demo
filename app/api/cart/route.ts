import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ items: [], count: 0, totalAmount: 0 });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: {
          brand: true,
        },
      },
      variant: true,
    },
  });

  const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalAmount = cartItems.reduce(
    (acc, item) => {
      const price = item.unitPrice ?? item.product.price;
      return acc + price * item.quantity;
    },
    0
  );

  return NextResponse.json({
    items: cartItems,
    count,
    totalAmount,
  });
}