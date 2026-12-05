"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * TypeScript Interface for Brand Input
 */
export interface BrandInput {
  name: string;
  logo?: string | null;
  offerImage?: string | null;
  offerText?: string | null;
  offerColor?: string | null;
  isFeatured?: boolean;
  isPromoted?: boolean;
  promotionCategoryIds?: string[];
  promotionSubCategoryIds?: string[];
  categoryIds?: string[]; // Array of selected category IDs
}

/**
 * Reusable Admin Validation helper
 */
async function validateAdmin() {
  const session = await auth();
  const role = session?.user?.role;
  
  if (!session || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    throw new Error("Unauthorized: Admin access required.");
  }
}

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")           // Replace spaces with -
    .replace(/[^\w\-]+/g, "")       // Remove all non-word chars
    .replace(/\-\-+/g, "-")         // Replace multiple - with single -
    .replace(/^-+/, "")             // Trim - from start of text
    .replace(/-+$/, "");            // Trim - from end of text
};

/**
 * Upsert Brand (Create or Update)
 */
export async function upsertBrand(data: BrandInput, id?: string) {
  try {
    await validateAdmin();

    // 2. Generate the slug from name
    const slug = slugify(data.name);

    const payload = {
      name: data.name,
      slug: slug, // Saving the hyphenated string
      logo: data.logo || null,
      offerImage: data.offerImage || null,
      offerText: data.offerText || null,
      offerColor: data.offerColor || null,
      isFeatured: data.isFeatured ?? false,
      isPromoted: data.isPromoted ?? false,
      promotionCategoryIds: data.promotionCategoryIds ?? [],
      promotionSubCategoryIds: data.promotionSubCategoryIds ?? [],
    };

    let result;
    if (id) {
      result = await prisma.brand.update({
        where: { id },
        data: {
          ...payload,
          categories: {
            set: data.categoryIds?.map((catId) => ({ id: catId })) || [],
          },
        },
      });
    } else {
      result = await prisma.brand.create({
        data: {
          ...payload,
          categories: {
            connect: data.categoryIds?.map((catId) => ({ id: catId })) || [],
          },
        },
      });
    }

    revalidatePath("/dashboard/brands");
    return { success: true, data: result };
  } catch (error: unknown) {
    // Check for Prisma Unique Constraint (P2002) for Brand Name
    if (
      error && 
      typeof error === "object" && 
      "code" in error && 
      error.code === "P2002"
    ) {
      return { 
        success: false, 
        error: "A brand with this name already exists." 
      };
    }

    const errorMessage = error instanceof Error 
      ? error.message 
      : "An unexpected error occurred.";

    return { 
      success: false, 
      error: errorMessage 
    };
  }
}

/**
 * Hard Delete Brand
 */
export async function deleteBrand(id: string) {
  try {
    await validateAdmin();

    await prisma.brand.delete({ 
      where: { id } 
    });

    revalidatePath("/dashboard/brands");
    return { success: true };
  } catch (error) {
    console.error("[BRAND_DELETE_ERROR]:", error);
    return { success: false, error: "Failed to delete brand. It might be linked to products." };
  }
}