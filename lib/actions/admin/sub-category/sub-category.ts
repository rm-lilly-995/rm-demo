"use client" // This must be a Server Action file
"use server"

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createSubCategory(name: string, categoryId: string) {
  if (!name || !categoryId) throw new Error("Missing fields");
  
  await prisma.subCategory.create({
    data: { name, categoryId }
  });
  
  revalidatePath("/admin/categories");
}

export async function deleteSubCategory(id: string) {
  await prisma.subCategory.delete({
    where: { id }
  });
  
  revalidatePath("/admin/categories");
}