"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth"; // Path to your Auth.js config
import { Prisma } from "@prisma/client";

export async function submitReview(formData?: FormData | Record<string, unknown>) {
  // Accept both browser FormData (when posting via form action) and plain objects
  // (when calling the server action directly from client code).
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  // Normalize inputs
  let productId: string | undefined;
  let rating = 5;
  let comment: string | undefined;
  let imageUrls: string[] = [];

  function toStringValue(v: unknown): string | undefined {
    if (v === undefined || v === null) return undefined;
    if (typeof v === "string") return v;
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    return undefined;
  }

  function isFormDataLike(x: unknown): x is FormData {
    return typeof x === "object" && x !== null && typeof (x as { get?: unknown }).get === "function";
  }

  if (isFormDataLike(formData)) {
    const fd = formData as FormData;
    productId = toStringValue(fd.get("productId")) || undefined;
    rating = parseInt(String(fd.get("rating") ?? "5"));
    comment = toStringValue(fd.get("comment")) || undefined;
    try {
      imageUrls = fd.getAll("imageUrls").map((v) => String(v)).filter(Boolean);
    } catch {
      imageUrls = [];
    }
  } else if (typeof formData === "object" && formData !== null) {
    const obj = formData as Record<string, unknown>;
    productId = toStringValue(obj.productId) || toStringValue(obj.product) || toStringValue(obj.id);
    rating = toStringValue(obj.rating) ? parseInt(toStringValue(obj.rating) as string) : 5;
    comment = toStringValue(obj.comment) || toStringValue(obj.text) || toStringValue(obj.body);

    const iv = obj.imageUrls;
    if (Array.isArray(iv)) {
      imageUrls = iv.map((v) => String(v)).filter(Boolean);
    } else if (typeof iv === "string") {
      imageUrls = iv.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      imageUrls = [];
    }
  }

  const session = await auth();

  // 1. Check if user is logged in
  if (!session?.user?.id) {
    return { error: "You must be logged in to post a review." };
  }

  if (!productId) {
    return { error: "Missing product identifier." };
  }

  if (!comment) {
    return { error: "Review comment is required." };
  }

  const purchasedOrderItem = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        userId: session.user.id,
        status: "SUCCESS",
      },
    },
  });

  if (!purchasedOrderItem) {
    return { error: "Only customers who purchased this product may leave a review." };
  }

  try {
    await prisma.review.create({
      data: {
        productId,
        userId: session.user.id, // Linked via OAuth2 Session
        rating,
        comment,
        imageUrls,
      },
    });

    revalidatePath(`/product/${productId}`);
    return { success: true };
  } catch (error) {
  console.error(error);

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return {
      error: `${error.code}: ${error.message}`,
    };
  }

  if (error instanceof Error) {
    return {
      error: error.message,
    };
  }

  return {
    error: "Unknown error",
  };
}
}