"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, X } from "lucide-react";
import type { SubCategory } from "@prisma/client";
import type { CategoryWithRelations } from "../categories/types";

interface CategoryCascadeSelectorProps {
  categories: CategoryWithRelations[];
  selectedCategoryId: string | null;
  selectedSubCategoryId: string | null;
  onCategoryChange: (categoryId: string) => void;
  onSubCategoryChange: (subCategoryId: string) => void;
}

interface TreeNode extends SubCategory {
  children: TreeNode[];
  breadcrumb: string;
}

function buildTree(nodes: SubCategory[], parentId: string | null = null): TreeNode[] {
  return nodes
    .filter((n) => n.parentId === parentId)
    .map((n) => ({
      ...n,
      children: buildTree(nodes, n.id),
      breadcrumb: n.name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getBreadcrumb(nodes: SubCategory[], targetId: string, categoryName: string): string {
  const visited = new Set<string>();

  function search(nodeId: string, path: string[]): string | null {
    if (visited.has(nodeId)) return null;
    visited.add(nodeId);

    if (nodeId === targetId) {
      return [categoryName, ...path].join(" > ");
    }

    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return null;

    const children = nodes.filter((n) => n.parentId === nodeId);
    for (const child of children) {
      const result = search(child.id, [child.name, ...path]);
      if (result) return result;
    }

    return null;
  }

  const roots = nodes.filter((n) => n.parentId === null);
  for (const root of roots) {
    const result = search(root.id, [root.name]);
    if (result) return result;
  }

  return categoryName;
}

export function CategoryCascadeSelector({
  categories,
  selectedCategoryId,
  selectedSubCategoryId,
  onCategoryChange,
  onSubCategoryChange,
}: CategoryCascadeSelectorProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  const tree = useMemo(
    () => buildTree(selectedCategory?.subCategories || []),
    [selectedCategory]
  );

  const selectedBreadcrumb = useMemo(() => {
    if (!selectedSubCategoryId || !selectedCategory || !selectedCategory.subCategories) {
      return null;
    }
    return getBreadcrumb(
      selectedCategory.subCategories,
      selectedSubCategoryId,
      selectedCategory.name
    );
  }, [selectedSubCategoryId, selectedCategory]);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const renderNode = (node: TreeNode, level: number = 0): React.ReactNode => {
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedSubCategoryId === node.id;
    const hasChildren = node.children.length > 0;

    return (
      <div key={node.id} className="space-y-1">
        <div className="flex items-center gap-1 pl-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleNode(node.id)}
              className="p-0.5 hover:bg-slate-100 rounded transition-colors"
            >
              <ChevronRight
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  isExpanded ? "rotate-90" : ""
                }`}
              />
            </button>
          ) : (
            <div className="w-4" />
          )}
          <button
            type="button"
            onClick={() => {
              onCategoryChange(selectedCategory?.id || "");
              onSubCategoryChange(node.id);
            }}
            className={`flex-1 px-2.5 py-1.5 text-left text-sm rounded-lg transition-colors border ${
              isSelected
                ? "bg-violet-50 border-violet-300 text-violet-700 font-semibold"
                : "border-transparent text-slate-700 hover:bg-slate-50"
            }`}
            style={{ paddingLeft: `${level * 12 + 32}px` }}
          >
            {node.name}
          </button>
        </div>
        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {node.children.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Main category selector */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-slate-600">Category *</Label>
        <select
          value={selectedCategoryId || ""}
          onChange={(e) => {
            onCategoryChange(e.target.value);
            onSubCategoryChange("");
          }}
          className="w-full border border-input rounded-md px-3 h-9 bg-white text-sm outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        >
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory tree navigator */}
      {selectedCategory && selectedCategory.subCategories && selectedCategory.subCategories.length > 0 ? (
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-600">Sub-category</Label>
          <div className="border border-slate-200 rounded-lg bg-white p-3 space-y-1 max-h-64 overflow-y-auto">
            {tree.length > 0 ? (
              tree.map((node) => renderNode(node))
            ) : (
              <p className="text-xs text-slate-400">No subcategories available</p>
            )}
          </div>
        </div>
      ) : null}

      {/* Breadcrumb display */}
      {selectedBreadcrumb && (
        <div className="p-3 bg-violet-50 border border-violet-200 rounded-lg">
          <div className="text-xs text-slate-500 mb-1 font-medium">Selected Path:</div>
          <div className="flex items-center gap-1 flex-wrap">
            {selectedBreadcrumb.split(" > ").map((part, idx, arr) => (
              <div key={idx} className="flex items-center gap-1">
                <Badge variant="outline" className="bg-white text-slate-700">
                  {part}
                </Badge>
                {idx < arr.length - 1 && <ChevronRight className="w-3 h-3 text-slate-400" />}
              </div>
            ))}
            {selectedSubCategoryId && (
              <button
                type="button"
                onClick={() => onSubCategoryChange("")}
                className="ml-2 p-1 hover:bg-slate-200 rounded-full transition-colors"
              >
                <X className="w-3 h-3 text-slate-500" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
