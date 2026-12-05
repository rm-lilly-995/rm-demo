import { prisma } from "@/lib/prisma";
import { ProductFormModal } from "./product-form-modal";
import { ProductTable } from "./product-table";

/**
 * Admin Products Page
 * Fetches products, categories (with nested sub-categories), and brands
 * to provide a unified management interface.
 */
export default async function AdminProductsPage() {
  // Fetching all required data in parallel to reduce waterfall latency
  const [products, categories, brands] = await Promise.all([
    // 1. Fetch Products with their primary relations AND variants
    prisma.product.findMany({
      orderBy: { 
        createdAt: "desc" 
      },
      include: { 
        category: true, 
        subCategory: true, // Required for the table to show hierarchy
        brand: true,
        variants: {
          orderBy: { order: "asc" }
        }
      }
    }),

    // 2. Fetch Categories with nested SubCategories
    // This is critical for the 'Dependent Dropdown' logic in the Modal
    prisma.category.findMany({
      orderBy: {
        name: "asc"
      },
      include: {
        subCategories: {
          orderBy: {
            name: "asc"
          }
        }
      }
    }),

    // 3. Fetch Brands for the brand selection dropdown
    prisma.brand.findMany({
      orderBy: { 
        name: "asc" 
      }
    })
  ]);

  return (
    <div className="space-y-6 mx-auto">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Products Inventory
          </h1>
          <p className="text-sm text-muted-foreground">
            Total of {products.length} products found in the catalog.
          </p>
        </div>
        
        {/* The 'Add Product' Button and Modal */}
        <ProductFormModal 
          categories={categories} 
          brands={brands} 
        />
      </div>

      {/* Main Content: The Product Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <ProductTable 
          data={products} 
          categories={categories} 
          brands={brands} 
        />
      </div>
    </div>
  );
}