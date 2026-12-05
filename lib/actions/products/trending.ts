"use server";

import { prisma } from "@/lib/prisma";
import { SearchProduct } from "@/types/search";

export async function getTrendingProducts(): Promise<SearchProduct[]> {
  try {
    // Fetch top products (featured or highest rated) to show as related/fallback
    const products = await prisma.product.findMany({
      where: {
        // You can filter by 'isFeatured' or 'stock > 0'
        deletedAt: null,
      },
      take: 10,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        name: true,
        image: true,
        price: true,
        discount: true,
        brand: {
          select: {
            name: true,
          },
        },
      },
    });

    return products as SearchProduct[];
  } catch (error) {
    console.error("Trending fetch error:", error);
    return [];
  }
}