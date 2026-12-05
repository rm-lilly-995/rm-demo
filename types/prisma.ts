import { Prisma } from "@prisma/client";

// Define exactly what the "Tool Category" data looks like
export type CategoryWithBrands = Prisma.CategoryGetPayload<{
  include: { 
    brands: true,
    products: { include: { brand: true } }
  }
}>;

export type BrandWithCount = Prisma.BrandGetPayload<{
  include: { _count: { select: { products: true } } }
}>;