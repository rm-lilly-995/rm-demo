"use client";

import Link from "next/link";
import React from "react";
import { slugify } from "@/types/offers";

interface CategoryNode {
  id: string;
  name: string;
  slug?: string | null;
  subCategories?: CategoryNode[];
}

interface CategoryTreeProps {
  categories: CategoryNode[];
  onSelect?: () => void; // optional callback to close overlays
}

function buildShopLink(chain: string[]) {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))
    .join("/");
  return `/shop/${segmentPath}`;
}

const toSegment = (node: CategoryNode) => slugify(node.slug ?? node.name ?? node.id);

const CategoryTree: React.FC<CategoryTreeProps> = ({ categories, onSelect }) => {
  const renderNode = (node: CategoryNode, chain: string[] = []) => {
    const currentChain = [...chain, toSegment(node)];
    return (
      <li key={node.id} className="py-1">
        <Link
          href={buildShopLink(currentChain)}
          onClick={onSelect}
          className="text-sm text-slate-700 hover:text-pink-600 transition-colors"
        >
          {node.name}
        </Link>

        {node.subCategories && node.subCategories.length > 0 && (
          <ul className="ml-4 mt-2 border-l border-slate-100 pl-3">
            {node.subCategories.map((c) => renderNode(c, currentChain))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <nav aria-label="Category tree">
      <ul className="space-y-2">
        {categories.map((c) => renderNode(c))}
      </ul>
    </nav>
  );
};

export default CategoryTree;
