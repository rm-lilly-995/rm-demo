"use client";

import { ProductVariant } from "@prisma/client";
import {
  AlertTriangle, Package, Zap, Lock, CheckCircle2, AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProductVariantManagerProps {
  variants: ProductVariant[];
  isCompact?: boolean;
}

/**
 * Stock Level Classification
 * - 0: Out of Stock (RED)
 * - 1-5: Critical Low (ORANGE)
 * - 6-15: Low (YELLOW)
 * - 16+: Good (GREEN)
 */
const getStockStatus = (stockCount: number) => {
  if (stockCount === 0) {
    return {
      status: "outOfStock",
      label: "Out of Stock",
      color: "bg-red-50 border-red-200 text-red-700",
      icon: Lock,
      bgDot: "bg-red-500",
      severity: "critical",
    };
  }
  if (stockCount <= 5) {
    return {
      status: "criticalLow",
      label: "Critical Low",
      color: "bg-orange-50 border-orange-200 text-orange-700",
      icon: AlertTriangle,
      bgDot: "bg-orange-500",
      severity: "high",
    };
  }
  if (stockCount <= 15) {
    return {
      status: "low",
      label: "Low Stock",
      color: "bg-yellow-50 border-yellow-200 text-yellow-700",
      icon: AlertCircle,
      bgDot: "bg-yellow-500",
      severity: "medium",
    };
  }
  return {
    status: "good",
    label: "In Stock",
    color: "bg-emerald-50 border-emerald-200 text-emerald-700",
    icon: CheckCircle2,
    bgDot: "bg-emerald-500",
    severity: "low",
  };
};

export function ProductVariantManager({
  variants,
  isCompact = false,
}: ProductVariantManagerProps) {
  if (!variants || variants.length === 0) {
    return (
      <div className="text-center py-6 text-slate-400">
        <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No variants available</p>
      </div>
    );
  }

  // Sort variants by order
  const sortedVariants = [...variants].sort((a, b) => a.order - b.order);

  if (isCompact) {
    // Compact mode for inline display in table
    return (
      <div className="flex flex-wrap gap-2">
        {sortedVariants.map((variant) => {
          const stockStatus = getStockStatus(variant.stockCount);
          const StatusIcon = stockStatus.icon;
          const isDisabled = variant.stockCount === 0;

          return (
            <TooltipProvider key={variant.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={`
                      inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium
                      transition-all duration-200 cursor-default
                      ${stockStatus.color}
                      ${isDisabled ? "opacity-60" : ""}
                      ${variant.isDefault ? "ring-2 ring-violet-400 ring-offset-1" : ""}
                    `}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${stockStatus.bgDot} animate-pulse`} />
                    <span>
                      {variant.label} • {variant.stockCount}
                    </span>
                    {variant.isDefault && <Zap className="w-3 h-3" />}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <p className="font-semibold">{variant.label}</p>
                  <p>₹{variant.price.toFixed(2)}</p>
                  <p className="text-slate-300 text-[10px] mt-1">
                    Stock: {variant.stockCount} {stockStatus.label}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    );
  }

  // Full mode for detailed view
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-slate-900">Available Variants</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {sortedVariants.map((variant) => {
          const stockStatus = getStockStatus(variant.stockCount);
          const StatusIcon = stockStatus.icon;
          const isDisabled = variant.stockCount === 0;
          const discountPercent = variant.discount || Math.round(
            ((variant.originalPrice - variant.price) / variant.originalPrice) * 100
          );

          return (
            <div
              key={variant.id}
              className={`
                relative p-4 rounded-lg border-2 transition-all duration-200
                ${stockStatus.color}
                ${isDisabled ? "opacity-50 pointer-events-none" : ""}
                ${variant.isDefault ? "ring-2 ring-violet-400 ring-offset-2" : ""}
              `}
            >
              {/* Corner Badge: Default Variant */}
              {variant.isDefault && (
                <div className="absolute -top-2 -right-2 bg-violet-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md">
                  <Zap className="w-3 h-3" />
                  Default
                </div>
              )}

              {/* Disabled Overlay */}
              {isDisabled && (
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/20">
                  <Lock className="w-6 h-6 text-white" />
                </div>
              )}

              {/* Header: Label + Stock Status */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="font-bold text-base">
                    {variant.label}
                  </p>
                  <p className="text-xs opacity-70 mt-0.5">
                    {variant.value} {variant.unit}
                  </p>
                </div>
                <StatusIcon className="w-4 h-4 shrink-0\" />
              </div>

              {/* Pricing */}
              <div className="mb-3 space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold">₹{variant.price.toFixed(2)}</span>
                  {variant.originalPrice > variant.price && (
                    <>
                      <span className="text-xs line-through opacity-60">
                        ₹{variant.originalPrice.toFixed(2)}
                      </span>
                      <Badge className="text-[10px] h-5 px-1.5 bg-red-100 text-red-700 font-bold border-red-200">
                        -{discountPercent}%
                      </Badge>
                    </>
                  )}
                </div>
              </div>

              {/* Stock Status Bar */}
              <div className="mb-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Stock Level</span>
                  <span className="font-bold">{variant.stockCount}</span>
                </div>
                {/* Visual Stock Bar */}
                <div className="w-full h-2 bg-black/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      variant.stockCount === 0
                        ? "bg-red-500"
                        : variant.stockCount <= 5
                          ? "bg-orange-500"
                          : variant.stockCount <= 15
                            ? "bg-yellow-500"
                            : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.min((variant.stockCount / 100) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Status Label */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                <div className={`w-2 h-2 rounded-full ${stockStatus.bgDot}`} />
                <span>{stockStatus.label}</span>
              </div>

              {/* Warnings */}
              {variant.stockCount === 0 && (
                <div className="mt-3 p-2 bg-black/10 rounded text-xs font-semibold">
                  ⚠️ Unavailable - Reorder needed
                </div>
              )}
              {variant.stockCount > 0 && variant.stockCount <= 5 && (
                <div className="mt-3 p-2 bg-black/10 rounded text-xs font-semibold">
                  ⚠️ Critical - Only {variant.stockCount} left
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Section */}
      <div className="mt-4 pt-4 border-t space-y-2">
        <div className="text-xs text-slate-600">
          <p>
            <strong>Total Variants:</strong> {variants.length}
          </p>
          <p>
            <strong>Total Stock:</strong> {variants.reduce((sum, v) => sum + v.stockCount, 0)} units
          </p>
          <p>
            <strong>Out of Stock:</strong> {variants.filter((v) => v.stockCount === 0).length}
          </p>
          <p>
            <strong>Low Stock (&lt;=15):</strong> {variants.filter((v) => v.stockCount > 0 && v.stockCount <= 15).length}
          </p>
        </div>
      </div>
    </div>
  );
}
