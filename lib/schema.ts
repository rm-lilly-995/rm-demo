import { z } from "zod";

export const ProductSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01),
  originalPrice: z.coerce.number().min(0.01),
  stockCount: z.coerce.number().int().min(0),
  categoryId: z.string().min(1, "Category is required"),
  brandId: z.string().min(1, "Brand is required"),
  image: z.string().min(1, "Image URL is required"),
  isDealOfTheDay: z.coerce.boolean().default(false),
  isNew: z.coerce.boolean().default(true),
  isTool: z.coerce.boolean().default(false),
});