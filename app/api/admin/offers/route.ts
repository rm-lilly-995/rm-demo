import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { slugify } from "@/types/offers";
import { auth } from "@/lib/auth";// Import Prisma types
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role === "USER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  // 1. Explicitly type the 'where' object
  const where: Prisma.OfferWhereInput = {
    deletedAt: null,
  };

  // 2. Safely add the status (casting it to the correct Enum type)
  if (status) {
    where.status = status as Prisma.EnumOfferStatusFilter;
  }

  // 3. Add search logic
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { slug: { contains: search, mode: "insensitive" } },
    ];
  }

  try {
    const [offers, total] = await Promise.all([
      prisma.offer.findMany({
        where,
        include: {
          brand: { select: { id: true, name: true, logo: true } },
          category: { select: { id: true, name: true } },
          subCategory: { select: { id: true, name: true, depth: true, parentId: true } },
        },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.offer.count({ where }),
    ]);

    return NextResponse.json({ offers, total, page, limit });
  } catch (err) {
    console.error("[OFFERS_GET]", err);
    return NextResponse.json({ error: "Failed to fetch offers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role === "USER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title, description, slug: rawSlug,
      discountType, discountValue, discountValueB,
      maxDiscount, minOrderValue, minQuantity,
      brandId, categoryId, subCategoryId, includeDescendants,
      startsAt, expiresAt, status,
      bannerImage, mobileBannerImage, badgeText, badgeColor,
      displayOnHome, displayOrder,
    } = body;

    // -- Validate --
    if (!title?.trim())
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    
    // Convert inputs to numbers safely
    const dVal = parseFloat(discountValue);
    const dValB = discountValueB ? parseFloat(discountValueB) : null;

    if (isNaN(dVal) || dVal <= 0)
      return NextResponse.json({ error: "Discount value must be > 0" }, { status: 400 });
    if (discountType === "PERCENT" && dVal > 100)
      return NextResponse.json({ error: "Percent cannot exceed 100" }, { status: 400 });
    if (discountType === "PERCENT_FIXED" && (!dValB || dValB <= 0))
      return NextResponse.json({ error: "Second discount value required for PERCENT + FIXED type" }, { status: 400 });

    const slug = rawSlug?.trim() ? slugify(rawSlug) : slugify(title);
    
    // Check slug uniqueness
    const existing = await prisma.offer.findUnique({ where: { slug } });
    if (existing)
      return NextResponse.json({ error: `Slug "${slug}" already taken` }, { status: 409 });

    const offer = await prisma.offer.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        slug,
        discountType,
        discountValue: dVal,
        discountValueB: dValB??0,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        minOrderValue: minOrderValue ? parseFloat(minOrderValue) : null,
        minQuantity: minQuantity ? parseInt(minQuantity) : null,
        brandId: brandId || null,
        categoryId: categoryId || null,
        subCategoryId: subCategoryId || null,
        includeDescendants: includeDescendants ?? true,
        startsAt: startsAt ? new Date(startsAt) : new Date(),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        status: status || "ACTIVE",
        bannerImage: bannerImage || null,
        mobileBannerImage: mobileBannerImage || null,
        badgeText: badgeText?.trim() || null,
        badgeColor: badgeColor || "#E11D48",
        displayOnHome: displayOnHome ?? false,
        displayOrder: displayOrder ?? 0,
      },
      include: {
        brand: { select: { id: true, name: true, logo: true } },
        category: { select: { id: true, name: true } },
        subCategory: { select: { id: true, name: true, depth: true } },
      },
    });

    return NextResponse.json(offer, { status: 201 });
  } catch (err) {
    console.error("[OFFER_CREATE]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}