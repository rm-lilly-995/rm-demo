"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export interface HeroInput {
  title: string;
  subtitle?: string | null;
  image: string;
  bgColor: string;
  isActive?: boolean;
  link?: string | null;
}

async function validateAdmin() {
  const session = await auth();
  const role = session?.user?.role;
  if (!session || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    throw new Error("Unauthorized: Admin access required.");
  }
}

export async function upsertHero(data: HeroInput, id?: string) {
  try {
    await validateAdmin();
    const payload = {
      ...data,
      link: data.link || null,
    };

    if (id) {
      await prisma.heroSlider.update({ where: { id }, data: payload });
    } else {
      await prisma.heroSlider.create({ data: payload });
    }

    revalidatePath("/dashboard/hero");
    return { success: true };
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

export async function deleteHero(id: string) {
  try {
    await validateAdmin();
    await prisma.heroSlider.delete({ where: { id } });
    revalidatePath("/dashboard/hero");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to delete slider" };
  }
}