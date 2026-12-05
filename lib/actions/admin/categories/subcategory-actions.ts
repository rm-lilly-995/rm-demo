"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getParentDepth(parentId: string | null): Promise<number> {
  if (!parentId) return 0;

  const parent = await prisma.subCategory.findUnique({
    where: { id: parentId },
    select: { depth: true },
  });

  return parent?.depth != null ? parent.depth + 1 : 0;
}

async function collectDescendantIds(id: string): Promise<string[]> {
  const ids: string[] = [id];
  let queue = [id];

  while (queue.length > 0) {
    const children = await prisma.subCategory.findMany({
      where: { parentId: { in: queue } },
      select: { id: true },
    });

    queue = children.map((child) => child.id);
    ids.push(...queue);
  }

  return ids;
}

export async function createSubCategory(name: string, categoryId: string, parentId?: string | null) {
  try {
    const depth = await getParentDepth(parentId ?? null);

    await prisma.subCategory.create({
      data: {
        name,
        categoryId,
        parentId: parentId ?? null,
        depth,
      },
    });

    revalidatePath("/dashboard/categories");
    return { success: true };
  } catch (error) {
    console.log(error);
    return { success: false, error: "Failed to create" };
  }
}

export async function deleteSubCategory(id: string) {
  try {
    const ids = await collectDescendantIds(id);

    await prisma.subCategory.deleteMany({
      where: { id: { in: ids } },
    });

    revalidatePath("/dashboard/categories");
    return { success: true };
  } catch (error) {
    console.log(error);
    return { success: false, error: "Failed to delete" };
  }
}