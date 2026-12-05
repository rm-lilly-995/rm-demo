// app/api/admin/category-tree/route.ts
// Returns full category + recursive subcategory tree for the cascading picker in OfferForm.
// Shape: Category[] each with subCategories recursively nested.

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { CategoryTreeNode } from "@/types/offers";

// Recursive builder — Prisma doesn't support recursive includes natively,
// so we fetch all subcategories for a category flat, then build the tree in JS.
function buildTree(
  nodes: { id: string; name: string; slug: string | null; parentId: string | null; depth: number }[],
  parentId: string | null = null
): CategoryTreeNode[] {
  return nodes
    .filter(n => n.parentId === parentId)
    .map(n => ({
      ...n,
      children: buildTree(nodes, n.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { isActive: true, deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });

  // Fetch all subcategories across all categories in one query
  const allSubCategories = await prisma.subCategory.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true, parentId: true, categoryId: true, depth: true },
    orderBy: [{ depth: "asc" }, { name: "asc" }],
  });

  // Build the response: categories with their sub-trees
  const result = categories.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    subTree: buildTree(
      allSubCategories.filter(s => s.categoryId === cat.id),
      null
    ),
  }));

  return NextResponse.json(result);
}