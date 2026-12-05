import { prisma } from "@/lib/prisma";
import { OfferFormModal } from "./offer-form-modal";
import { OfferTable } from "./offer-table";

export default async function AdminOffersPage() {
  const [offers, categories, brands] = await Promise.all([
    // 1. Offers
    prisma.offer.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        brand: true,
        category: true,
        subCategory: true,
      },
    }),

    // 2. Categories (with tree)
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        subCategories: {
          orderBy: { name: "asc" },
        },
      },
    }),

    // 3. Brands
    prisma.brand.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6 mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Offers</h1>

        {/* CREATE */}
        <OfferFormModal
          mode="create"
          categories={categories}
          brands={brands}
        />
      </div>

      {/* TABLE */}
      <OfferTable
        data={offers}
        categories={categories}
        brands={brands}
      />
    </div>
  );
}