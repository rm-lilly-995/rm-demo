// types/offers.ts

// ── Enums (mirror Prisma) ──────────────────────────────────────────────────
export type OfferDiscountType = "PERCENT" | "FIXED" | "PERCENT_FIXED";
export type OfferStatus = "ACTIVE" | "SCHEDULED" | "EXPIRED" | "DRAFT";

// ── Category tree node (used in cascading picker) ─────────────────────────
export interface CategoryTreeNode {
  id: string;
  name: string;
  slug: string | null;
  depth: number;
  parentId: string | null;
  children: CategoryTreeNode[];
}

export type OfferMode = "create" | "edit";

export interface Brand {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Offer {
  id: string;
  title: string;
  discountValue: number;
  brand?: Brand | null;
}

export interface OfferFormData {
  id?: string;
  title?: string;
  discountValue?: number;
  brandId?: string;
  categoryId?: string;
}

export interface OfferFormState {
  title: string;
  description: string;
  slug: string;
  discountType: OfferDiscountType;
  discountValue: string;      // String for HTML input
  discountValueB: string;     // String for HTML input
  maxDiscount: string;        // String for HTML input
  minOrderValue: string;      // String for HTML input
  minQuantity: string;        // String for HTML input
  brandId: string;
  categoryId: string;
  subCategoryId: string;
  includeDescendants: boolean;
  startsAt: string;
  expiresAt: string;
  status: OfferStatus;
  bannerImage: string;
  mobileBannerImage: string;
  badgeText: string;
  badgeColor: string;
  displayOnHome: boolean;
  displayOrder: string;       // String for HTML input
}

// ── Full offer with relations ──────────────────────────────────────────────
export interface OfferWithRelations {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  discountType: OfferDiscountType;
  discountValue: number;
  discountValueB: number | null;   // second value for PERCENT_FIXED
  maxDiscount: number | null;
  minOrderValue: number | null;
  minQuantity: number | null;
  brandId: string | null;
  categoryId: string | null;
  subCategoryId: string | null;
  includeDescendants: boolean;
  startsAt: Date | string;
  expiresAt: Date | string | null;
  status: OfferStatus;
  bannerImage: string | null;
  mobileBannerImage: string | null;
  badgeText: string | null;
  badgeColor: string;
  displayOnHome: boolean;
  displayOrder: number;
  usageCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  brand?: { id: string; name: string; logo: string | null } | null;
  category?: { id: string; name: string } | null;
  subCategory?: { id: string; name: string; depth: number } | null;
}

// ── Discount label helpers ─────────────────────────────────────────────────

/** Short badge label: "20% OFF", "₹200 OFF", "20% + ₹100 OFF" */
export function getDiscountLabel(
  offer: Pick<OfferWithRelations, "discountType" | "discountValue" | "discountValueB" | "maxDiscount">
): string {
  switch (offer.discountType) {
    case "PERCENT": {
      const cap = offer.maxDiscount ? ` (max ₹${offer.maxDiscount})` : "";
      return `${offer.discountValue}% OFF${cap}`;
    }
    case "FIXED":
      return `₹${offer.discountValue} OFF`;
    case "PERCENT_FIXED":
      return `${offer.discountValue}% + ₹${offer.discountValueB ?? 0} OFF`;
  }
}

/** Longer customer-facing label: "20% off + extra ₹100 off on min ₹699" */
export function getFullDiscountLabel(
  offer: Pick<OfferWithRelations, "discountType" | "discountValue" | "discountValueB" | "maxDiscount" | "minOrderValue">
): string {
  const base = getDiscountLabel(offer);
  const min = offer.minOrderValue ? ` on min. ₹${offer.minOrderValue}` : "";
  return `${base}${min}`;
}

// ── Offer validity ─────────────────────────────────────────────────────────
export function isOfferValid(
  offer: Pick<OfferWithRelations, "status" | "startsAt" | "expiresAt">
): boolean {
  if (offer.status !== "ACTIVE") return false;
  const now = Date.now();
  if (new Date(offer.startsAt).getTime() > now) return false;
  if (offer.expiresAt && new Date(offer.expiresAt).getTime() < now) return false;
  return true;
}

// ── Slug generator ─────────────────────────────────────────────────────────
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Discount calculation ───────────────────────────────────────────────────
export interface AppliedDiscount {
  discountedPrice: number;
  saving: number;
  label: string;
  meetsMinOrder: boolean;
}

/**
 * Calculate the actual saving for a product given an offer.
 * Does NOT check targeting — call isTargetMatch first.
 * cartValue is the total cart or product price used to check minOrderValue.
 */
export function calculateDiscount(
  originalPrice: number,
  offer: Pick<OfferWithRelations, "discountType" | "discountValue" | "discountValueB" | "maxDiscount" | "minOrderValue">,
  cartValue?: number
): AppliedDiscount {
  const checkValue = cartValue ?? originalPrice;
  const meetsMinOrder = !offer.minOrderValue || checkValue >= offer.minOrderValue;

  if (!meetsMinOrder) {
    return {
      discountedPrice: originalPrice,
      saving: 0,
      label: getDiscountLabel(offer),
      meetsMinOrder: false,
    };
  }

  let saving = 0;

  if (offer.discountType === "PERCENT") {
    saving = (originalPrice * offer.discountValue) / 100;
    if (offer.maxDiscount) saving = Math.min(saving, offer.maxDiscount);
  } else if (offer.discountType === "FIXED") {
    saving = offer.discountValue;
  } else if (offer.discountType === "PERCENT_FIXED") {
    const percentSaving = (originalPrice * offer.discountValue) / 100;
    const capApplied = offer.maxDiscount ? Math.min(percentSaving, offer.maxDiscount) : percentSaving;
    saving = capApplied + (offer.discountValueB ?? 0);
  }

  saving = Math.min(saving, originalPrice); // can't discount below 0
  const discountedPrice = parseFloat((originalPrice - saving).toFixed(2));

  return {
    discountedPrice,
    saving: parseFloat(saving.toFixed(2)),
    label: getDiscountLabel(offer),
    meetsMinOrder: true,
  };
}