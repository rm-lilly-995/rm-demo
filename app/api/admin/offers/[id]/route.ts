  // app/api/admin/offers/[id]/route.ts
  import { prisma } from "@/lib/prisma";
  import { NextRequest, NextResponse } from "next/server";
  import { slugify } from "@/types/offers";
import { auth } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";

type Params = { params: Promise<{ id: string }> };

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || "";
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || "hp_categories";
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

function getStoragePathFromUrl(url: string | null | undefined) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const pathname = decodeURIComponent(parsed.pathname);
    const prefix = "/storage/v1/object/public/";
    const prefixIndex = pathname.indexOf(prefix);

    if (prefixIndex === -1) return null;

    const afterPrefix = pathname.slice(prefixIndex + prefix.length);
    const parts = afterPrefix.split("/").filter(Boolean);

    if (!parts.length || parts[0] !== SUPABASE_BUCKET) return null;
    return parts.slice(1).join("/");
  } catch {
    return null;
  }
}

async function deleteOfferImage(url: string | null | undefined) {
  if (!url || !supabase) return;

  const storagePath = getStoragePathFromUrl(url);
  if (!storagePath) return;

  const { error } = await supabase.storage.from(SUPABASE_BUCKET).remove([storagePath]);
  if (error) {
    console.error("[OFFER_IMAGE_DELETE_ERROR]", error);
  }
}

export async function GET(_req: NextRequest, { params }: Params) {
   const session = await auth();
  if (!session || session.user.role === "USER")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const offer = await prisma.offer.findUnique({
    where: { id, deletedAt: null },
    include: {
      brand:       { select: { id: true, name: true, logo: true } },
      category:    { select: { id: true, name: true } },
      subCategory: { select: { id: true, name: true, depth: true, parentId: true } },
    },
  });
  if (!offer) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(offer);
}

export async function PATCH(req: NextRequest, { params }: Params) {
   const session = await auth();
  if (!session || session.user.role === "USER")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const existing = await prisma.offer.findUnique({ where: { id, deletedAt: null } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // ── Pull only the raw scalar/FK fields from the body ─────────────────
    // NEVER pass `data: body` directly — the client sends relation objects
    // (brand, category, subCategory), plus read-only fields (id, createdAt,
    // updatedAt) that Prisma will reject with a P2009 / unknown field error.
    const {
      title,
      description,
      slug: rawSlug,
      discountType,
      discountValue,
      discountValueB,
      maxDiscount,
      minOrderValue,
      minQuantity,
      brandId,
      categoryId,
      subCategoryId,
      includeDescendants,
      startsAt,
      expiresAt,
      status,
      bannerImage,
      mobileBannerImage,
      badgeText,
      badgeColor,
      displayOnHome,
      displayOrder,
    } = await req.json();

    // ── Slug: re-slugify and check uniqueness ─────────────────────────────
    let slug: string | undefined;
    if (rawSlug !== undefined) {
      slug = slugify(rawSlug);
      if (slug !== existing.slug) {
        const conflict = await prisma.offer.findFirst({
          where: { slug, id: { not: id }, deletedAt: null },
        });
        if (conflict)
          return NextResponse.json(
            { error: `Slug "${slug}" is already taken by another offer` },
            { status: 409 }
          );
      }
    }

    // ── Helper: coerce a value to float or null ───────────────────────────
    const float = (v: unknown) =>
      v !== undefined && v !== null && v !== "" ? parseFloat(String(v)) : null;
    const int = (v: unknown) =>
      v !== undefined && v !== null && v !== "" ? parseInt(String(v), 10) : null;
    const fk = (v: unknown) =>
      v !== undefined ? (v === "" || v === null ? null : String(v)) : undefined;

    // ── Build a clean Prisma data object ──────────────────────────────────
    const data: Record<string, unknown> = {};

    if (title          !== undefined) data.title          = String(title).trim();
    if (description    !== undefined) data.description    = description ? String(description).trim() : null;
    if (slug           !== undefined) data.slug           = slug;
    if (discountType   !== undefined) data.discountType   = discountType;
    if (discountValue  !== undefined) data.discountValue  = parseFloat(String(discountValue));
    if (discountValueB !== undefined) data.discountValueB = float(discountValueB);
    if (maxDiscount    !== undefined) data.maxDiscount    = float(maxDiscount);
    if (minOrderValue  !== undefined) data.minOrderValue  = float(minOrderValue);
    if (minQuantity    !== undefined) data.minQuantity    = int(minQuantity);
    if (displayOrder   !== undefined) data.displayOrder   = int(displayOrder) ?? 0;

    // FK fields — empty string becomes null (clearing the relation)
    if (brandId        !== undefined) data.brandId        = fk(brandId);
    if (categoryId     !== undefined) data.categoryId     = fk(categoryId);
    if (subCategoryId  !== undefined) data.subCategoryId  = fk(subCategoryId);

    if (includeDescendants !== undefined) data.includeDescendants = Boolean(includeDescendants);

    // Dates — empty string becomes null
    if (startsAt  !== undefined) data.startsAt  = startsAt  ? new Date(startsAt)  : existing.startsAt;
    if (expiresAt !== undefined) data.expiresAt = expiresAt ? new Date(expiresAt) : null;

    if (status            !== undefined) data.status            = status;
    if (bannerImage       !== undefined) data.bannerImage       = bannerImage       || null;
    if (mobileBannerImage !== undefined) data.mobileBannerImage = mobileBannerImage || null;
    if (badgeText         !== undefined) data.badgeText         = badgeText         || null;
    if (badgeColor        !== undefined) data.badgeColor        = badgeColor        || "#E11D48";
    if (displayOnHome     !== undefined) data.displayOnHome     = Boolean(displayOnHome);

    // Guard: discountValue must be positive
    if (data.discountValue !== undefined && (data.discountValue as number) <= 0) {
      return NextResponse.json({ error: "Discount value must be greater than 0" }, { status: 400 });
    }

    const updated = await prisma.offer.update({
      where: { id },
      data,
      include: {
        brand:       { select: { id: true, name: true, logo: true } },
        category:    { select: { id: true, name: true } },
        subCategory: { select: { id: true, name: true, depth: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[OFFER_PATCH]", err);
    // Surface the Prisma error message in development so it's easier to debug
    const message =
      process.env.NODE_ENV === "development" && err instanceof Error
        ? err.message
        : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
   const session = await auth();
  if (!session || session.user.role === "USER")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const existing = await prisma.offer.findUnique({
      where: { id, deletedAt: null },
      select: { bannerImage: true, mobileBannerImage: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await Promise.all([
      deleteOfferImage(existing.bannerImage),
      deleteOfferImage(existing.mobileBannerImage),
    ]);

    await prisma.offer.update({
      where: { id },
      data: { deletedAt: new Date(), status: "EXPIRED" },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[OFFER_DELETE]", err);
    return NextResponse.json({ error: "Failed to delete offer" }, { status: 500 });
  }
}