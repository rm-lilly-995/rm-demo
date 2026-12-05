"use server"
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
 // Check your path: was @/lib/prisma
import { revalidatePath } from "next/cache";

// 1. Helper: Only returns string or null
async function getUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function addToCart(productId: string, quantity: number = 1, variantId?: string) {
  const userId = await getUserId();

  if (!userId) {
    return { success: false, error: "UNAUTHORIZED" };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true },
  });

  if (!product) {
    return { success: false, error: "PRODUCT_NOT_FOUND" };
  }

  const selectedVariant = variantId
    ? product.variants.find((variant) => variant.id === variantId)
    : undefined;

  const unitPrice = selectedVariant ? selectedVariant.price : product.price;
  const originalPrice = selectedVariant ? selectedVariant.originalPrice : product.originalPrice;
  const variantLabel = selectedVariant ? selectedVariant.label : undefined;

  const cartKey = `${userId}:${productId}:${variantId ?? "default"}`;

  try {
    await prisma.cartItem.upsert({
      where: { cartKey },
      update: {
        quantity: { increment: quantity },
        unitPrice,
        originalPrice,
        variantLabel,
      },
      create: {
        userId,
        productId,
        variantId: variantId ?? null,
        quantity,
        unitPrice,
        originalPrice,
        variantLabel,
        cartKey,
      },
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Cart upsert error:", error);
    return { success: false, error: "DATABASE_ERROR" };
  }
}

export async function updateCartQuantity(itemId: string, delta: number) {
  const userId = await getUserId();
  if (!userId) return { success: false, error: "UNAUTHORIZED" };

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
  });

  if (!item || item.userId !== userId) return { success: false, error: "ITEM_NOT_FOUND" };

  if (item.quantity + delta <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: { increment: delta } },
    });
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function removeItemFromCart(itemId: string) {
  const userId = await getUserId();
  if (!userId) return { success: false, error: "UNAUTHORIZED" };

  try {
    await prisma.cartItem.deleteMany({
      where: {
        id: itemId,
        userId,
      },
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.log('e',error);
    return { success: false, error: "DELETE_FAILED" };
  }
}