import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ── Types ─────────────────────────────────────────────
type SubCategoryNode = {
  id: string;
  name: string;
  slug: string | null;
  parentId: string | null;
  depth: number;
  children: SubCategoryNode[];
};

// Raw DB type (without children)
type SubCategoryRaw = {
  id: string;
  name: string;
  slug: string | null;
  parentId: string | null;
  depth: number;
};

// ── Tree Builder (NO ANY) ─────────────────────────────
function buildTree(subCategories: SubCategoryRaw[]): SubCategoryNode[] {
  const map = new Map<string, SubCategoryNode>();
  const roots: SubCategoryNode[] = [];

  // Step 1: Create map
  subCategories.forEach((sub) => {
    map.set(sub.id, { ...sub, children: [] });
  });

  // Step 2: Build tree
  subCategories.forEach((sub) => {
    const node = map.get(sub.id)!;

    if (sub.parentId) {
      const parent = map.get(sub.parentId);
      parent?.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

// ── API ─────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const brandId = searchParams.get("brandId");

    if (!brandId) {
      return NextResponse.json(
        { error: "brandId is required" },
        { status: 400 }
      );
    }

    const brand = await prisma.brand.findUnique({
      where: { id: brandId },
      include: {
        categories: {
          where: { isActive: true },
          include: {
            subCategories: {
              where: { isActive: true },
              orderBy: { order: "asc" },
              select: {
                id: true,
                name: true,
                slug: true,
                parentId: true,
                depth: true,
              },
            },
          },
        },
      },
    });

    if (!brand) {
      return NextResponse.json(
        { error: "Brand not found" },
        { status: 404 }
      );
    }

    const tree = brand.categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      subTree: buildTree(cat.subCategories),
    }));

    return NextResponse.json(tree);
  } catch (error) {
    console.error("BRAND_CATEGORY_TREE_ERROR", error);
    return NextResponse.json(
      { error: "Failed to fetch category tree" },
      { status: 500 }
    );
  }
}