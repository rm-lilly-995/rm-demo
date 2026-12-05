"use client";

import { useActionState } from "react";
import { upsertProduct, type ProductState } from "@/lib/actions/admin/products/products";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
// Importing all necessary types from your generated Prisma client
import { Product, Category, Brand } from "@prisma/client";

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  brands: Brand[];
}

export default function ProductForm({ product, categories, brands }: ProductFormProps) {
  // Passing ProductState as a generic ensures 'state' is typed correctly
  const [state, formAction, isPending] = useActionState<ProductState, FormData>(
    upsertProduct,
    null
  );

  return (
    <form action={formAction} className="grid grid-cols-2 gap-4 bg-white p-6 rounded-lg shadow">
      {/* Hidden field to tell the action if we are editing an existing product */}
      {product && <input type="hidden" name="id" value={product.id} />}
      
      <div className="col-span-2 space-y-2">
        <label className="text-sm font-medium">Product Name</label>
        <Input name="name" defaultValue={product?.name} required />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Price</label>
        <Input 
          name="price" 
          type="number" 
          step="0.01" 
          defaultValue={product?.price} 
          required 
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Original Price (Strike)</label>
        <Input 
          name="originalPrice" 
          type="number" 
          step="0.01" 
          defaultValue={product?.originalPrice} 
          required 
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Category</label>
        <select 
          name="categoryId" 
          className="w-full border border-input bg-background px-3 py-2 text-sm rounded-md ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring" 
          defaultValue={product?.categoryId}
          required
        >
          <option value="" disabled>Select Category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Brand</label>
        <select 
          name="brandId" 
          className="w-full border border-input bg-background px-3 py-2 text-sm rounded-md ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring" 
          defaultValue={product?.brandId}
          required
        >
          <option value="" disabled>Select Brand</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="col-span-2 space-y-2">
        <label className="text-sm font-medium">Image URL</label>
        <Input 
          name="image" 
          defaultValue={product?.image} 
          required 
          placeholder="https://example.com/image.jpg" 
        />
      </div>

      <div className="flex items-center gap-6 py-4 col-span-2">
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            name="isTool" 
            id="isTool"
            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            defaultChecked={product?.isTool} 
          />
          <label htmlFor="isTool" className="text-sm cursor-pointer">Is Tool</label>
        </div>

        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            name="isDealOfTheDay" 
            id="isDeal"
            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            defaultChecked={product?.isDealOfTheDay} 
          />
          <label htmlFor="isDeal" className="text-sm cursor-pointer">Deal of Day</label>
        </div>
      </div>

      {/* Error Message Display */}
      {state?.error && (
        <div className="col-span-2 p-3 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
          {state.error}
        </div>
      )}

      <Button 
        className="col-span-2 bg-purple-600 hover:bg-purple-700 text-white" 
        type="submit" 
        disabled={isPending}
      >
        {isPending ? "Processing..." : product ? "Update Product" : "Create Product"}
      </Button>
    </form>
  );
}