// app/admin/promotions/page.tsx
import { prisma } from "@/lib/prisma";
import { PromotionTable } from "./promotion-table";
import { PromotionFormModal } from "./promotion-form-modal";

export default async function PromotionsPage() {
  const [categories, brands, promotions] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true } }),
    prisma.brand.findMany({ select: { id: true, name: true } }),
    prisma.promotion.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Offer Banners</h1>
          <p className="text-muted-foreground text-sm">Create dynamic redirection pages for festivals and sales.</p>
        </div>
        <PromotionFormModal 
          availableCategories={categories} 
          availableBrands={brands} 
        />
      </div>

      <PromotionTable 
        data={promotions} 
        availableCategories={categories} 
        availableBrands={brands} 
      />
    </div>
  );
}