"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * TypeScript Interface for Category Input
 */
export interface CategoryInput {
  name: string;
  type?: string | null;        // Added "TOOL", "ESSENTIAL", etc.
  description?: string | null; // Added
  bgColor: string;
  textColor: string;
  thumbnail?: string | null;
  isActive?: boolean;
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

/**
 * Upsert Category (Create or Update)
 */
export async function upsertCategory(data: CategoryInput, id?: string) {
  try {
    await validateAdmin();

    const payload = {
      name: data.name,
      bgColor: data.bgColor,
      textColor: data.textColor,
      thumbnail: data.thumbnail || null,
      isActive: data.isActive ?? true,
    };

    let result;
    if (id) {
      result = await prisma.category.update({
        where: { id },
        data: payload,
      });
    } else {
      result = await prisma.category.create({
        data: payload,
      });
    }

    revalidatePath("/dashboard/categories");
    return { success: true, data: result };
  } catch (error: unknown) {
   // 2. Check if it's a Prisma error (P2002 is Unique Constraint)
    if (
      error && 
      typeof error === "object" && 
      "code" in error && 
      error.code === "P2002"
    ) {
      return { 
        success: false, 
        error: "A category with this name already exists." 
      };
    }

    // 3. Handle standard Error objects or strings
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
 * Toggles the isActive boolean without deleting the record
 */
export async function toggleCategoryStatus(id: string, currentStatus: boolean) {
  try {
    await validateAdmin();
    
    await prisma.category.update({
      where: { id },
      data: { isActive: !currentStatus }
    });
    
    revalidatePath("/dashboard/categories");
    return { success: true };
  } catch (error) {
    console.error("[CATEGORY_TOGGLE_ERROR]:", error);
    return { success: false, error: "Failed to update status." };
  }
}

/**
 * Soft Delete (Sets deletedAt timestamp to hide from UI)
 */
export async function softDeleteCategory(id: string) {
  try {
    await validateAdmin();

    await prisma.category.update({
      where: { id },
      data: { 
        deletedAt: new Date(),
        isActive: false 
      }
    });

    revalidatePath("/dashboard/categories");
    return { success: true };
  } catch (error) {
    console.error("[CATEGORY_SOFT_DELETE_ERROR]:", error);
    return { success: false, error: "Failed to delete category." };
  }
}

/**
 * Hard Delete (Permanently removes from DB)
 */
export async function hardDeleteCategory(id: string) {
  try {
    await validateAdmin();

    await prisma.category.delete({ 
      where: { id } 
    });

    revalidatePath("/dashboard/categories");
    return { success: true };
  } catch (error) {
    console.error("[CATEGORY_HARD_DELETE_ERROR]:", error);
    return { success: false, error: "Failed to permanently delete category." };
  }
}