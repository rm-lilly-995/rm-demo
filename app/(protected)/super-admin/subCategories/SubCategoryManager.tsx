"use client"

import { useState } from "react";
import { createSubCategory, deleteSubCategory } from "@/lib/actions/admin/sub-category/sub-category";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { SubCategory } from "@prisma/client";

interface Props {
  categoryId: string;
  subCategories: SubCategory[];
}

export default function SubCategoryManager({ categoryId, subCategories }: Props) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await createSubCategory(name, categoryId);
      setName("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 ml-6 pl-4 border-l-2 border-gray-100 space-y-3">
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
        Sub-Categories
      </h4>

      {/* List */}
      <div className="flex flex-wrap gap-2">
        {subCategories.map((sub) => (
          <div 
            key={sub.id} 
            className="flex items-center gap-2 bg-gray-50 border rounded-full pl-3 pr-1 py-1 group"
          >
            <span className="text-sm text-gray-600">{sub.name}</span>
            <button
              onClick={() => deleteSubCategory(sub.id)}
              className="p-1 hover:bg-red-100 rounded-full text-red-500 transition-colors"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Input Field */}
      <div className="flex gap-2 max-w-sm">
        <Input
          placeholder="Add sub-category..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8 text-sm"
        />
        <Button 
          size="sm" 
          onClick={handleAdd} 
          disabled={loading} 
          className="h-8 px-3"
        >
          {loading ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
        </Button>
      </div>
    </div>
  );
}