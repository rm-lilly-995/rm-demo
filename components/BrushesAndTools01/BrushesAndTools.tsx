import { prisma } from "@/lib/prisma";
import BrushesTabsContent from "./BrushesTabsContent";

export default async function BrushesAndTools() {
  // Fetch categories of type "TOOL" and their associated brands
  // Inside your Server Component (e.g., BrushesAndTools.tsx)
const toolCategories = await prisma.category.findMany({
  where: { type: "TOOL" },
  include: { 
    brands: true, // This was already there
    products: {   // 👈 ADD THIS SECTION
      include: {
        brand: true // 👈 AND THIS NESTED INCLUDE
      }
    }
  }
});

  return (
    <section className="py-10 bg-white text-center">
      {/* Header with Icons */}
      <div className="flex items-center justify-center gap-2 mb-2">
        <h2 className="text-3xl font-black text-slate-800">Brushes & Tools</h2>
      </div>
      <p className="text-slate-500 text-sm px-8 mb-8 leading-relaxed">
        Explore high-quality brushes, sponges, and beauty tools from trusted brands.
      </p>

      {/* Client Component for Interactive Tabs */}
      <BrushesTabsContent categories={toolCategories} />
    </section>
  );
}