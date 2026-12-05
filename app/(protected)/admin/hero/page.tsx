// app/admin/hero/page.tsx
import { prisma } from "@/lib/prisma";
import { HeroFormModal } from "./hero-form-modal";
import { HeroTable } from "./hero-table";

export default async function HeroAdminPage() {
  const slides = await prisma.heroSlider.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hero Slider</h1>
          <p className="text-muted-foreground">Manage your homepage promotional banners.</p>
        </div>
        <HeroFormModal />
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <HeroTable data={slides} />
      </div>
    </div>
  );
}