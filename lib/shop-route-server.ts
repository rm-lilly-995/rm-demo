import { prisma } from "@/lib/prisma";
import { routeSegmentCandidates } from "@/lib/shop-route-normalize";

type RouteMatchCondition = {
  slug?: string;
  name?: { equals: string; mode: "insensitive" };
};

function buildRouteMatchConditions(segment: string): RouteMatchCondition[] {
  const { normalized, raw, withSpaces } = routeSegmentCandidates(segment);

  return [
    { slug: normalized },
    { slug: raw },
    { slug: withSpaces },
    { name: { equals: raw, mode: "insensitive" } },
    { name: { equals: withSpaces, mode: "insensitive" } },
  ];
}

export async function findCategoryByRouteSegment(segment: string) {
  return prisma.category.findFirst({
    where: {
      OR: buildRouteMatchConditions(segment),
    },
  });
}

export async function findBrandByRouteSegment(segment: string) {
  return prisma.brand.findFirst({
    where: {
      OR: buildRouteMatchConditions(segment),
    },
  });
}

export async function findSubCategoryByRouteSegment(
  categoryId: string,
  segment: string,
  parentId: string | null
) {
  return prisma.subCategory.findFirst({
    where: {
      categoryId,
      parentId,
      OR: buildRouteMatchConditions(segment),
    },
  });
}

export async function findChildCategoryByRouteSegment(
  categoryId: string,
  parentId: string,
  segment: string
) {
  return prisma.subCategory.findFirst({
    where: {
      categoryId,
      parentId,
      OR: buildRouteMatchConditions(segment),
    },
  });
}

export async function getSubCategoryPathSegments(subCategoryId: string) {
  const segments: string[] = [];
  const visited = new Set<string>();

  let current = await prisma.subCategory.findUnique({
    where: { id: subCategoryId },
    select: { id: true, name: true, slug: true, parentId: true },
  });

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    segments.unshift(current.slug ?? current.name);
    if (!current.parentId) break;
    current = await prisma.subCategory.findUnique({
      where: { id: current.parentId },
      select: { id: true, name: true, slug: true, parentId: true },
    });
  }

  return segments;
}
