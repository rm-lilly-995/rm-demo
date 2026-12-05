import type { Brand, Category, Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import ToolsContent from "./ToolsContent";

type ToolProduct = Product & { brand: Brand | null };
type ToolCategory = Category & { products: ToolProduct[] };

export default async function ToolsSection() {
  const toolCategories = (await prisma.category.findMany({
    where: { products: { some: { isTool: true } } },
    include: {
      products: {
        where: { isTool: true },
        take: 10,
        orderBy: { rating: "desc" },
        include: { brand: true },
      },
    },
    orderBy: { name: "asc" },
  })) as ToolCategory[];

  if (toolCategories.length === 0) {
    return null;
  }

  return (
    <section className="py-4 md:py-20 bg-white">
      <div className="px-4 mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Professional Tools & Machinery
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Curated picks for the most requested tool and machinery categories.
        </p>
      </div>
      <ToolsContent initialData={toolCategories} />
    </section>
  );
}
