import { Category, SubCategory } from "@prisma/client";

export type CategoryWithRelations = Category & {
  subCategories: SubCategory[];
};