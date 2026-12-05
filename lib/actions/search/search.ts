"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCached, setCached } from "@/lib/server-cache";

export async function searchProducts(query: string, minRating?: number) {
  if (!query && !minRating) return [];

  const numericRating = minRating ? Number(minRating) : undefined;

  try {
    const products = await prisma.product.findMany({
      where: {
        AND: [
          query ? 
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { brand: { name: { contains: query, mode: 'insensitive' } } },
              { category: { name: { contains: query, mode: 'insensitive' } } },
              { subCategory: { name: { contains: query, mode: 'insensitive' } } }
            ],
          }: {},
          minRating ? { rating: { gte: minRating } } : {},
          numericRating ? { rating: { gte: numericRating } } : {},
          { deletedAt: null },
        ]
      },
      include: {
        brand: { select: { name: true, logo: true } },
        _count: {
          select: { reviews: true }
        }
      },
      orderBy: [
        { rating: 'desc' },
        { createdAt: 'desc' }
      ],
      take: 10,
    });

    return products;
  } catch (error) {
    console.error("Glowvia Search Error:", error);
    return [];
  }
}

export async function searchSuggestions(query?: string) {
  const normalizedQuery = query?.trim();
  const hasQuery = Boolean(normalizedQuery);

  const brandsPromise = prisma.brand.findMany({
    where: hasQuery ? {
      name: { contains: normalizedQuery, mode: 'insensitive' },
    } : {},
    take: 12,
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
    },
  });

  const categoriesPromise = prisma.category.findMany({
    where: hasQuery ? {
      name: { contains: normalizedQuery, mode: 'insensitive' },
    } : { isActive: true },
    take: 8,
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  const productsPromise = hasQuery
    ? searchProducts(normalizedQuery as string)
    : prisma.product.findMany({
        where: { deletedAt: null },
        orderBy: [
          { salesCount: 'desc' },
          { rating: 'desc' },
          { createdAt: 'desc' },
        ],
        take: 10,
        select: {
          id: true,
          name: true,
          image: true,
          price: true,
          discount: true,   // ← ADD THIS LINE
          salesCount: true,
          rating: true,
          brand: { select: { name: true, logo: true } },
        },
      });

  try {
    const [brands, categories, products] = await Promise.all([
      brandsPromise,
      categoriesPromise,
      productsPromise,
    ]);

    return {
      brands,
      categories,
      products,
    };
  } catch (error) {
    console.error("Search suggestions error:", error);
    return {
      brands: [],
      categories: [],
      products: [],
    };
  }
}

// import { prisma } from "@/lib/prisma";

// lib/actions/search/search.ts
// export async function searchProducts(query: string, minRating?: number) {
//   // Ensure we have something to search for
//   if (!query && !minRating) return [];

//   return await prisma.product.findMany({
//     where: {
//       AND: [
//         query ? {
//           OR: [
//             { name: { contains: query, mode: 'insensitive' } },
//             { brand: { name: { contains: query, mode: 'insensitive' } } },
//             { category: { name: { contains: query, mode: 'insensitive' } } },
//           ]
//         } : {},
//         minRating ? { rating: { gte: minRating } } : {},
//         { deletedAt: null }
//       ]
//     },
//     include: {
//       brand: { select: { name: true, logo: true } },
//       _count: { select: { reviews: true } }
//     },
//     orderBy: { rating: 'desc' },
//     take: 20
//   });
// }

/**
 * Fetches top 10 products with high ratings for the search discovery view
 */
export async function getTrendingProducts() {
  try {
    return await prisma.product.findMany({
      where: {
        // Only show items with 4 stars or higher
        rating: { gte: 4.0 },
      },
      select: {
        id: true,
        name: true,
        price: true,
        image: true,
        rating: true,
        // Include brand name for the UI
        brand: {
          select: { name: true }
        }
      },
      take: 10,
      orderBy: {
        // Prioritize newest trending items
        createdAt: 'desc',
      },
    });
  } catch (error) {
    console.error("Discovery Fetch Error:", error);
    return [];
  }
}

/**
 * Fetches all categories for the search discovery grid
 */
export async function getDiscoveryCategories() {
  return await prisma.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
    },
    take: 8,
  });
}

export async function searchProductsWithFilters(filters: {
  q?: string;
  rating?: string | number;
  concern?: string;
  skin?: string;
  hair?: string;
  budget?: string;
}) {
  const { q, rating, concern, skin, hair, budget } = filters;
  const numericRating = rating ? Number(rating) : undefined;

  type SearchProductPayload = Prisma.ProductGetPayload<{
    include: {
      brand: { select: { name: true; logo: true } };
      _count: { select: { reviews: true } };
    };
  }>;

  const whereConditions: Prisma.ProductWhereInput[] = [{ deletedAt: null }];

  // Generic text matcher across name/brand/category/subCategory
  const pushTextQuery = (term?: string) => {
    if (!term) return;
    whereConditions.push({
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { brand: { name: { contains: term, mode: "insensitive" } } },
        { category: { name: { contains: term, mode: "insensitive" } } },
        { subCategory: { name: { contains: term, mode: "insensitive" } } },
      ],
    });
  };

  pushTextQuery(q);
  // Prefer explicit tag matching for concerns/skin/hair when provided
  if (concern) whereConditions.push({ concerns: { has: concern } });
  if (skin) whereConditions.push({ skinTypes: { has: skin } });
  if (hair) whereConditions.push({ hairTypes: { has: hair } });

  // Fallback: also try text matching if tags aren't present
  if (!concern && !skin && !hair) {
    pushTextQuery(concern);
    pushTextQuery(skin);
    pushTextQuery(hair);
  }

  if (numericRating) whereConditions.push({ rating: { gte: numericRating } });

  // Budget parsing
  if (budget) {
    const b = budget.toString().toLowerCase();
    // under-<num> or under<number>
    const underMatch = b.match(/under-?(\d+)/);
    const rangeMatch = b.match(/(\d+)[^0-9]+(\d+)/);
    const plusMatch = b.match(/(\d+)\+|^(\d+)-?plus$/) || b.match(/(\d+)-plus/);

    if (underMatch) {
      const max = Number(underMatch[1]);
      if (!isNaN(max)) whereConditions.push({ price: { lt: max } });
    } else if (rangeMatch) {
      const low = Number(rangeMatch[1]);
      const high = Number(rangeMatch[2]);
      if (!isNaN(low) && !isNaN(high)) whereConditions.push({ price: { gte: low, lte: high } });
    } else if (plusMatch) {
      const num = Number((plusMatch[1] || plusMatch[2]) ?? NaN);
      if (!isNaN(num)) whereConditions.push({ price: { gte: num } });
    } else {
      // If a plain number provided, treat as max price
      const plain = Number(b.replace(/[^0-9]/g, ""));
      if (!isNaN(plain) && plain > 0) whereConditions.push({ price: { lte: plain } });
    }
  }

  const where: Prisma.ProductWhereInput = { AND: whereConditions };

  try {
    const cacheKey = `search:${JSON.stringify(filters)}`;
    const cached = getCached<SearchProductPayload[]>(cacheKey);
    if (cached) return cached;

    const products = await prisma.product.findMany({
      where,
      include: {
        brand: { select: { name: true, logo: true } },
        _count: { select: { reviews: true } },
      },
      orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
      take: 50,
    });

    setCached(cacheKey, products, 30); // cache for 30s

    return products;
  } catch (error) {
    console.error("Search with filters error:", error);
    return [];
  }
}