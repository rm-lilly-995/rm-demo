import type { Product, Brand } from "@prisma/client";

export type ProductCardData = Product & {
  brand: Brand;
  _count?: {
    reviews: number;
  };
};