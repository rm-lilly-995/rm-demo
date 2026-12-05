import { prisma } from "@/lib/prisma";
import ToolsContent from "./ToolsContent";

export default async function BrushesAndTools() {
  // Fetch only categories that contain tools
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
    <>
    {toolCategories.length !== 0 && (
    <section className="py-8 bg-white">
      <h2 className="text-xl font-bold text-slate-900 px-4 mb-4">
        Brushes & Tools
      </h2>
      <ToolsContent initialData={toolCategories} />
    </section>
    )}
    </>
  );
}