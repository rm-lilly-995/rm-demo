"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createSubCategory, deleteSubCategory } from "@/lib/actions/admin/categories/subcategory-actions";

interface CategorySubCategory {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
}

interface SubCategoryManagerProps {
  categoryId: string;
  initialSubCategories: CategorySubCategory[];
}

interface TreeNode extends CategorySubCategory {
  children: TreeNode[];
}

function buildTree(nodes: CategorySubCategory[]): TreeNode[] {
  const nodeMap = new Map(nodes.map((node) => [node.id, { ...node, children: [] } as TreeNode]));
  const roots: TreeNode[] = [];

  nodes.forEach((node) => {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)?.children.push(nodeMap.get(node.id)!);
    } else {
      roots.push(nodeMap.get(node.id)!);
    }
  });

  const sortTree = (items: TreeNode[]) => {
    items.sort((a, b) => a.name.localeCompare(b.name));
    items.forEach((item) => sortTree(item.children));
  };

  sortTree(roots);
  return roots;
}

export function SubCategoryManager({ categoryId, initialSubCategories }: SubCategoryManagerProps) {
  const router = useRouter();
  const [topLevelName, setTopLevelName] = useState("");
  const [childNames, setChildNames] = useState<Record<string, string>>({});
  const [openChildFields, setOpenChildFields] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);

  const tree = useMemo(() => buildTree(initialSubCategories), [initialSubCategories]);

  const refresh = () => router.refresh();

  const handleAddTopLevel = async () => {
    if (!topLevelName.trim()) return;
    setIsLoading(true);
    const res = await createSubCategory(topLevelName.trim(), categoryId);
    setIsLoading(false);

    if (res.success) {
      setTopLevelName("");
      toast.success("Top-level sub-category added.");
      refresh();
    } else {
      toast.error(res.error || "Failed to add sub-category.");
    }
  };

  const handleAddChild = async (parentId: string) => {
    const name = childNames[parentId]?.trim();
    if (!name) return;

    setIsLoading(true);
    const res = await createSubCategory(name, categoryId, parentId);
    setIsLoading(false);

    if (res.success) {
      setChildNames((prev) => ({ ...prev, [parentId]: "" }));
      setOpenChildFields((prev) => ({ ...prev, [parentId]: false }));
      toast.success("Nested sub-category added.");
      refresh();
    } else {
      toast.error(res.error || "Failed to add nested category.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this sub-category and all nested children?")) return;

    setIsLoading(true);
    const res = await deleteSubCategory(id);
    setIsLoading(false);

    if (res.success) {
      toast.success("Sub-category deleted.");
      refresh();
    } else {
      toast.error(res.error || "Failed to delete sub-category.");
    }
  };

  const renderNode = (node: TreeNode, level = 0) => {
    return (
      <div key={node.id} className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2" style={{ paddingLeft: `${level * 18 + 12}px` }}>
          <span className="text-sm font-medium">{node.name}</span>
          <span className="text-[11px] text-slate-500 uppercase tracking-[0.18em]">
            {level === 0 ? "Subcategory" : `Level ${level + 1}`}
          </span>
          <Button size="sm" variant="ghost" type="button" onClick={() => setOpenChildFields((prev) => ({ ...prev, [node.id]: !prev[node.id] }))}>
            <Plus className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="ghost" type="button" onClick={() => handleDelete(node.id)}>
            <Trash2 className="w-3 h-3 text-red-500" />
          </Button>
        </div>

        {openChildFields[node.id] && (
          <div className="flex items-center gap-2 px-3" style={{ paddingLeft: `${level * 18 + 32}px` }}>
            <Input
              value={childNames[node.id] ?? ""}
              onChange={(event) => setChildNames((prev) => ({ ...prev, [node.id]: event.target.value }))}
              placeholder={`Add child under ${node.name}`}
              className="h-9"
            />
            <Button size="sm" type="button" onClick={() => handleAddChild(node.id)} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Add"}
            </Button>
          </div>
        )}

        {node.children.length > 0 && (
          <div className="space-y-2">
            {node.children.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-tight text-slate-500">Category Tree</h4>
            <p className="text-xs text-slate-500">Manage subcategories and nested child categories for this category.</p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto] mt-4">
          <div>
            <Label htmlFor="top-level-sub">Top-level sub-category</Label>
            <Input
              id="top-level-sub"
              value={topLevelName}
              onChange={(event) => setTopLevelName(event.target.value)}
              placeholder="e.g. Face"
              className="mt-2 h-10"
            />
          </div>
          <Button size="sm" type="button" className="h-10 self-end" onClick={handleAddTopLevel} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
            <span className="sr-only">Add top-level sub-category</span>
          </Button>
        </div>
      </div>

      {tree.length > 0 ? (
        <div className="space-y-3">
          {tree.map((node) => renderNode(node))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
          No subcategories yet. Add a top-level subcategory to begin building the tree.
        </div>
      )}
    </div>
  );
}
