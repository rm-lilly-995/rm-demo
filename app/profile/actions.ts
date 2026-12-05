"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const image = formData.get("image") as string;

  try {
    // 1. Check if email is being changed and if it's already taken
    if (email !== session.user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return { success: false, error: "This email is already in use." };
      }
    }

    // 2. Update the user
    await prisma.user.update({
      where: { email: session.user.email },
      data: { 
            name, 
            email, 
            phone, 
            image,
            emailVerified: email !== session.user.email ? null : undefined 
        },
    });

    revalidatePath("/profile");
    revalidatePath("/account/profile");
    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to update profile." };
  }
}