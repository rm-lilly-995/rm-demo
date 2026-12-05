// lib/actions/admin/promotions/promotion-actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type PromotionType = "PERCENT" | "FIXED";

export interface PromotionInput {
  title: string;
  slug: string;
  bannerImage: string;
  minDiscount: number;
  discountType: PromotionType;
  categoryIds: string[];
  brandIds: string[];
  isActive: boolean;
}

export async function upsertPromotion(data: PromotionInput, id?: string) {
  try {

    const payload = {
      ...data,
      // Ensure minDiscount is always a number
      minDiscount: Number(data.minDiscount),
    };

    if (id) {
      await prisma.promotion.update({ 
        where: { id }, 
        data: payload 
      });
    } else {
      await prisma.promotion.create({ data: payload });
    }
    revalidatePath("/admin/promotions");
    return { success: true };
  } catch (error) {
    console.error("Promotion Error:", error);
    return { success: false, error: "Failed to save promotion" };
  }
}

export async function deletePromotion(id: string) {
  try {
    await prisma.promotion.delete({ where: { id } });
    revalidatePath("/admin/promotions");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Delete failed" };
  }
}