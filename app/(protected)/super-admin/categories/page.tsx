// app/(dashboard)/categories/page.tsx
import { prisma } from "@/lib/prisma";
import { RoleGate } from "@/components/auth/role-gate";
import { UserRole } from "@prisma/client";
import CategoryTable from "./category-table";
import { AddCategoryModal } from "./add-category-modal";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    include: {
      subCategories: true, // This is the most important part!
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <RoleGate allowedRole={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Category Management</h1>
            <p className="text-sm text-muted-foreground">Manage your product categories and roles.</p>
          </div>
          <AddCategoryModal />
        </div>

        <CategoryTable categories={categories} />
      </div>
    </RoleGate>
  );
}