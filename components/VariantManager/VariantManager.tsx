"use client";

import { Plus, Trash2 } from "lucide-react";

export type VariantInput = {
  id?: string;
  label: string;
  value: number;
  unit: string;
  price: number;
  originalPrice: number;
  stockCount: number;
  isDefault: boolean;
  order: number;
};

export default function VariantManager({
  value,
  onChange,
}: {
  value: VariantInput[];
  onChange: (variants: VariantInput[]) => void;
}) {
  const addVariant = () => {
    onChange([
      ...value,
      {
        label: "",
        value: 0,
        unit: "ml",
        price: 0,
        originalPrice: 0,
        stockCount: 0,
        isDefault: value.length === 0,
        order: value.length,
      },
    ]);
  };

  const updateVariant = (
    index: number,
    field: keyof VariantInput,
    val: string | number | boolean
  ) => {
    const updated = [...value];
    updated[index] = { ...updated[index], [field]: val };
    onChange(updated);
  };

  const removeVariant = (index: number) => {
    const updated = value.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-4 mt-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">Variants</h3>
        <button
          type="button"
          onClick={addVariant}
          className="flex items-center gap-1 bg-black text-white px-3 py-1 rounded text-sm"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {value.length === 0 && (
        <p className="text-sm text-gray-500">No variants added</p>
      )}

      {value.map((variant, index) => (
        <div key={variant.id || index} className="border p-4 rounded space-y-3">

          {/* Label + Value */}
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Label (e.g. 500ml)"
              value={variant.label}
              onChange={(e) =>
                updateVariant(index, "label", e.target.value)
              }
              className="border p-2 rounded"
            />
            <input
              type="number"
              placeholder="Value"
              value={variant.value}
              onChange={(e) =>
                updateVariant(index, "value", Number(e.target.value))
              }
              className="border p-2 rounded"
            />
          </div>

          {/* Unit + Stock */}
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Unit (ml, kg...)"
              value={variant.unit}
              onChange={(e) =>
                updateVariant(index, "unit", e.target.value)
              }
              className="border p-2 rounded"
            />
            <input
              type="number"
              placeholder="Stock"
              value={variant.stockCount}
              onChange={(e) =>
                updateVariant(index, "stockCount", Number(e.target.value))
              }
              className="border p-2 rounded"
            />
          </div>

          {/* Price */}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Price"
              value={variant.price}
              onChange={(e) =>
                updateVariant(index, "price", Number(e.target.value))
              }
              className="border p-2 rounded"
            />
            <input
              type="number"
              placeholder="Original Price"
              value={variant.originalPrice}
              onChange={(e) =>
                updateVariant(index, "originalPrice", Number(e.target.value))
              }
              className="border p-2 rounded"
            />
          </div>

          {/* Default + Delete */}
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={variant.isDefault}
                onChange={() => {
                  const updated = value.map((v, i) => ({
                    ...v,
                    isDefault: i === index,
                  }));
                  onChange(updated);
                }}
              />
              Default
            </label>

            <button
              type="button"
              onClick={() => removeVariant(index)}
              className="text-red-500"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}