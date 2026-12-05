import { prisma } from "@/lib/prisma";
import { BrandTable } from "./brand-table";
import { BrandFormModal } from "./brand-form-modal";

export default async function BrandsPage() {
  // Fetch all categories for the multi-select filter
  const [categories, subCategories, brands] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.subCategory.findMany({
      where: { isActive: true },
      select: { id: true, name: true, categoryId: true },
      orderBy: { name: 'asc' },
    }),
    prisma.brand.findMany({
      include: {
        categories: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
          <p className="text-muted-foreground text-sm">Manage your brand partners and their display assets.</p>
        </div>
        {/* Pass categories to the "Add Brand" modal */}
        <BrandFormModal availableCategories={categories} availableSubCategories={subCategories} />
      </div>

      <BrandTable data={brands} availableCategories={categories} availableSubCategories={subCategories} />
    </div>
  );
}