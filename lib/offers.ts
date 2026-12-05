import { prisma } from "@/lib/prisma";
import { calculateDiscount, OfferWithRelations } from "@/types/offers";
import { Prisma } from "@prisma/client";

/**
 * ── Recursive descendant collector ─────────────────────────────────────────
 * Optimization: Added a simple cache to avoid N+1 queries during loops
 */
const descendantCache = new Map<string, string[]>();

export async function getAllDescendantIds(subCategoryId: string): Promise<string[]> {
  if (descendantCache.has(subCategoryId)) {
    return descendantCache.get(subCategoryId)!;
  }

  const ids: string[] = [subCategoryId];
  const queue = [subCategoryId];

  while (queue.length > 0) {
    const parentId = queue.shift()!;
    const children = await prisma.subCategory.findMany({
      where: { parentId },
      select: { id: true },
    });
    for (const child of children) {
      ids.push(child.id);
      queue.push(child.id);
    }
  }

  descendantCache.set(subCategoryId, ids);
  return ids;
}

export async function getSubCategoryAncestorIds(subCategoryId: string): Promise<string[]> {
  const ids: string[] = [];
  let currentId: string | null = subCategoryId;
  const visited = new Set<string>();

  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    ids.push(currentId);

    const current: { parentId: string | null } | null = await prisma.subCategory.findUnique({
      where: { id: currentId },
      select: { parentId: true },
    });

    currentId = current?.parentId ?? null;
  }

  return ids;
}

export async function getAllCategorySubCategoryIds(categoryId: string): Promise<string[]> {
  const rootCategories = await prisma.subCategory.findMany({
    where: { categoryId, parentId: null },
    select: { id: true },
  });

  const ids = new Set<string>();

  for (const root of rootCategories) {
    const descendantIds = await getAllDescendantIds(root.id);
    descendantIds.forEach((descendantId) => ids.add(descendantId));
  }

  return Array.from(ids);
}

/**
 * ── Build product WHERE clause from offer targeting ────────────────────────
 */
async function buildProductWhere(offer: OfferWithRelations): Promise<Prisma.ProductWhereInput> {
  const where: Prisma.ProductWhereInput = { deletedAt: null };

  if (offer.brandId) where.brandId = offer.brandId;

  if (offer.subCategoryId) {
    if (offer.includeDescendants) {
      const ids = await getAllDescendantIds(offer.subCategoryId);
      where.subCategoryId = { in: ids };
    } else {
      where.subCategoryId = offer.subCategoryId;
    }
  } else if (offer.categoryId) {
    where.categoryId = offer.categoryId;
  }

  return where;
}

/**
 * ── Get products for an offer's landing page ───────────────────────────────
 */
export async function getProductsForOffer(offerId: string) {
  const offer = await prisma.offer.findUnique({
    where: { id: offerId, deletedAt: null },
    include: {
      brand: { select: { id: true, name: true, logo: true } },
      category: { select: { id: true, name: true } },
      subCategory: { select: { id: true, name: true, depth: true } },
    },
  });

  if (!offer) return [];

  // Type assertion to bridge Prisma return and your custom interface
  const where = await buildProductWhere(offer as unknown as OfferWithRelations);

  return prisma.product.findMany({
    where,
    include: { brand: true, category: true, subCategory: true },
    orderBy: [{ isDealOfTheDay: "desc" }, { salesCount: "desc" }],
  });
}

/**
 * ── Check whether a specific product matches an offer's targeting ──────────
 */
export async function isProductTargeted(
  product: { brandId: string | null; categoryId: string | null; subCategoryId: string | null },
  offer: OfferWithRelations
): Promise<boolean> {
  // Brand mismatch
  if (offer.brandId && offer.brandId !== product.brandId) return false;

  // SubCategory targeting
  if (offer.subCategoryId) {
    if (!product.subCategoryId) return false;
    if (offer.includeDescendants) {
      const ids = await getAllDescendantIds(offer.subCategoryId);
      if (!ids.includes(product.subCategoryId)) return false;
    } else {
      if (offer.subCategoryId !== product.subCategoryId) return false;
    }
    return true; // Match found
  } 
  
  // Fallback to Category targeting only if subCategoryId isn't set on offer
  if (offer.categoryId) {
    if (offer.categoryId !== product.categoryId) return false;
  }

  return true;
}

/**
 * ── Find all active offers applicable to a single product ─────────────────
 */
export async function getOffersForProduct(product: {
  price: number;
  brandId: string | null;
  categoryId: string | null;
  subCategoryId: string | null;
}): Promise<OfferWithRelations[]> {
  const now = new Date();

  // Clear cache at the start of a multi-offer check to ensure fresh data per request
  descendantCache.clear();

  const candidates = await prisma.offer.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      startsAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
    },
    include: {
      brand: { select: { id: true, name: true, logo: true } },
      category: { select: { id: true, name: true } },
      subCategory: { select: { id: true, name: true, depth: true } },
    },
  }) as unknown as OfferWithRelations[];

  const applicable: OfferWithRelations[] = [];
  for (const offer of candidates) {
    if (await isProductTargeted(product, offer)) {
      applicable.push(offer);
    }
  }

  return applicable.sort((a, b) => {
    const savA = calculateDiscount(product.price, a).saving;
    const savB = calculateDiscount(product.price, b).saving;
    return savB - savA;
  });
}

/**
 * ── Get the single best offer for a product ────────────────────────────────
 */
export async function getBestOfferForProduct(product: {
  price: number;
  brandId: string | null;
  categoryId: string | null;
  subCategoryId: string | null;
}) {
  const offers = await getOffersForProduct(product);
  if (offers.length === 0) return null;

  const best = offers[0];
  const result = calculateDiscount(product.price, best);
  return { offer: best, ...result };
}