"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

// ─── TYPES ─────────────────────────────────────────

export interface VariantInput {
  id?: string;
  label: string;
  value: number;
  unit: string;
  price: number;
  originalPrice: number;
  stockCount: number;
  isDefault: boolean;
  order: number;
}

export interface ProductInput {
  name: string;
  description?: string | null;
  price: number;
  originalPrice: number;
  discount: number;
  isDealOfTheDay: boolean;
  dealExpires?: string | Date | null;
  stockCount: number;
  rating?: number;
  images: string[];
  isNew: boolean;
  isTool: boolean;
  categoryId: string;
  subCategoryId: string;
  brandId: string;
  benefits?: string | null;
  ingredients?: string | null;
  howToUse?: string | null;
  variants?: VariantInput[];
}

export type ActionResponse = {
  success: boolean;
  error?: string;
};

// ─── HELPERS ───────────────────────────────────────

const calcDiscount = (original: number, selling: number) =>
  original > selling && original > 0
    ? Math.round(((original - selling) / original) * 100)
    : 0;

// 🔥 Normalize variants (CRITICAL)
function normalizeVariants(variants: VariantInput[] = []) {
  if (!variants.length) return [];

  const normalized = variants.map((v, i) => ({
    ...v,
    order: i,
    label: v.label || `${v.value}${v.unit}`,
    price: Number(v.price),
    originalPrice: Number(v.originalPrice),
    stockCount: Math.floor(Number(v.stockCount)),
    discount: calcDiscount(Number(v.originalPrice), Number(v.price)),
    isDefault: Boolean(v.isDefault),
  }));

  let found = false;

  normalized.forEach((v, i) => {
    if (v.isDefault && !found) {
      found = true;
    } else {
      v.isDefault = false;
    }
  });

  if (!found && normalized.length) {
    normalized[0].isDefault = true;
  }

  return normalized;
}

// ─── MAIN ACTION ───────────────────────────────────

export async function upsertProduct(
  data: ProductInput,
  id?: string
): Promise<ActionResponse> {
  try {
    const mainImage = data.images?.[0] || "";

    const payload: Prisma.ProductUpdateInput = {
      name: data.name,
      description: data.description || null,
      price: Number(data.price),
      originalPrice: Number(data.originalPrice),
      discount: Number(data.discount) || 0,
      stockCount: Math.floor(Number(data.stockCount)),
      category: { connect: { id: data.categoryId } },
      subCategory: data.subCategoryId
        ? { connect: { id: data.subCategoryId } }
        : { disconnect: true },
      brand: { connect: { id: data.brandId } },
      image: mainImage,
      images: data.images || [],
      isDealOfTheDay: Boolean(data.isDealOfTheDay),
      isNew: Boolean(data.isNew),
      isTool: Boolean(data.isTool),
      rating: data.rating ? Number(data.rating) : 0,
      howToUse: data.howToUse || null,
      benefits: data.benefits || null,
      ingredients: data.ingredients || null,
      dealExpires:
        data.isDealOfTheDay && data.dealExpires
          ? new Date(data.dealExpires)
          : null,
    };

    const normalizedVariants = normalizeVariants(data.variants);

    // ─── CREATE ─────────────────────────
    if (!id) {
      const product = await prisma.product.create({
        data: payload as Prisma.ProductCreateInput,
      });

      if (normalizedVariants.length) {
        await prisma.productVariant.createMany({
          data: normalizedVariants.map((v) => ({
            productId: product.id,
            ...v,
          })),
        });
      }

      revalidatePath("/super-admin/products");
      return { success: true };
    }

    // ─── UPDATE ─────────────────────────
    await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id },
        include: { variants: true },
      });

      if (!existing) throw new Error("Product not found");

      // Update product fields
      await tx.product.update({
        where: { id },
        data: payload,
      });

      const existingMap = new Map(
        existing.variants.map((v) => [v.id, v])
      );

      const incomingIds = normalizedVariants
        .filter((v) => v.id)
        .map((v) => v.id as string);

      // DELETE
      await tx.productVariant.deleteMany({
        where: {
          productId: id,
          ...(incomingIds.length
            ? { id: { notIn: incomingIds } }
            : {}),
        },
      });

      // UPDATE
      for (const v of normalizedVariants.filter((v) => v.id)) {
        const old = existingMap.get(v.id!);
        if (!old) continue;

        const changed =
          v.label !== old.label ||
          v.value !== old.value ||
          v.unit !== old.unit ||
          v.price !== old.price ||
          v.originalPrice !== old.originalPrice ||
          v.stockCount !== old.stockCount ||
          v.isDefault !== old.isDefault ||
          v.order !== old.order;

        if (changed) {
          await tx.productVariant.update({
            where: { id: v.id! },
            data: v,
          });
        }
      }

      // CREATE
      const newVariants = normalizedVariants.filter((v) => !v.id);

      if (newVariants.length) {
        await tx.productVariant.createMany({
          data: newVariants.map((v) => ({
            productId: id,
            ...v,
          })),
        });
      }
    });

    revalidatePath("/super-admin/products");
    return { success: true };
  } catch (error) {
    console.error("UPSERT ERROR:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed",
    };
  }
}

// ─── DELETE ─────────────────────────

export async function deleteProduct(id: string) {
  try {
    await prisma.product.delete({ where: { id } });
    revalidatePath("/super-admin/products");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete product" };
  }
}