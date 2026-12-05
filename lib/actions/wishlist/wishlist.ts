"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function toggleWishlistAction(productId: string) {
  const session = await auth();
  
  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHORIZED" };
  }

  const userId = session.user.id;

  try {
    // Check for existing record using the unique constraint defined in your schema
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: { userId, productId }
      }
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      revalidatePath("/wishlist");
      return { action: "removed" };
    } else {
      await prisma.wishlist.create({
        data: { userId, productId }
      });
      revalidatePath("/wishlist");
      return { action: "added" };
    }
  } catch (error: unknown) {
    console.error("Wishlist Error:", error);
    throw new Error("Could not update wishlist. Try again later.");
  }
}