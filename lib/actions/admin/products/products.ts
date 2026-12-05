"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ProductState = {
  error?: string | null;
  success?: string | null;
} | null;

export async function upsertProduct(
  prevState: ProductState, // Matches 'null' initial state
  formData: FormData
): Promise<ProductState> {
  const id = formData.get("id") as string;
  
  // Extracting data manually or via Zod
  const data = {
    name: formData.get("name") as string,
    price: parseFloat(formData.get("price") as string),
    originalPrice: parseFloat(formData.get("originalPrice") as string),
    categoryId: formData.get("categoryId") as string,
    brandId: formData.get("brandId") as string,
    image: formData.get("image") as string,
    // HTML checkboxes send "on" if checked, or nothing if unchecked
    isTool: formData.get("isTool") === "on",
    isDealOfTheDay: formData.get("isDealOfTheDay") === "on",
  };

  try {
    if (id) {
      await prisma.product.update({ where: { id }, data });
    } else {
      await prisma.product.create({ data });
    }
  } catch (err) {
    console.log(err)
    return { error: "Failed to save product to database." };
  }

  revalidatePath("/super-admin/products");
  redirect("/super-admin/products");
}

export async function deleteProduct(id: string) {
    try {
        await prisma.product.delete({ where: { id } });
        revalidatePath("/super-admin/products");
        return { success: true };
    } catch (e) {
      console.log(e);
    return { error: "Failed to delete product." };
  }
}