"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { slugify } from "@/types/offers";

type SubNode = {
  id: string;
  name: string;
  slug?: string | null;
  subCategories?: SubNode[]; // children for next level
  children?: SubNode[]; // Prisma may use 'children'
};

type CategoryNode = {
  id: string;
  name: string;
  slug?: string | null;
  subCategories?: SubNode[];
};

interface Props {
  categories: CategoryNode[];
  onSelect?: () => void;
}

const buildPath = (chain: string[]) => {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))
    .join("/");
  return `/shop/${segmentPath}`;
};

const toSegment = (node: SubNode) => slugify(node.slug ?? node.name ?? node.id);

const CategoryTreeV2: React.FC<Props> = ({ categories, onSelect }) => {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setOpenMap((s) => ({ ...s, [id]: !s[id] }));

  const renderSub = (node: SubNode, chain: string[], level: number) => {
    const id = node.id;
    const open = !!openMap[id];
    const children = node.subCategories ?? node.children ?? [];
    const labelClass = level === 1 ? "font-semibold text-slate-800" : level === 2 ? "text-slate-600" : "font-medium text-slate-800";

    return (
      <li key={id} className="mb-1">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 transition-colors">
          {children.length > 0 ? (
            <button onClick={() => toggle(id)} className="p-1 rounded text-slate-400 hover:text-pink-600">
              {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          ) : (
            <span className="w-4" />
          )}
          <Link
            href={buildPath(chain)}
            onClick={onSelect}
            className={`text-sm hover:text-pink-600 ${labelClass}`}
          >
            {node.name}
          </Link>
        </div>

        {children.length > 0 && open && (
          <ul className="mt-2 ml-6 border-l border-slate-100 pl-3 space-y-1">
            {/* View All Collection option */}
            <li>
              <Link
                href={buildPath(chain)}
                onClick={onSelect}
                className="text-xs font-semibold text-pink-600 hover:text-pink-700 block px-2 py-1.5 rounded hover:bg-pink-50 transition-colors"
              >
                ✓ Complete {node.name} Collection
              </Link>
            </li>
            {/* Child categories */}
            {children.map((c) => renderSub(c, [...chain, toSegment(c)], level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="w-full">
      <ul className="space-y-2">
        {categories.map((cat) => {
          const catOpen = !!openMap[cat.id];
          const subs = cat.subCategories ?? [];
          return (
            <li key={cat.id} className="py-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {subs.length > 0 ? (
                    <button onClick={() => toggle(cat.id)} className="p-1 text-slate-400 hover:text-pink-600">
                      {/* {catOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />} */}
                    </button>
                  ) : (
                    <span className="w-4" />
                  )}
                  <Link href={buildPath([toSegment(cat)])} onClick={onSelect} className="text-sm font-semibold text-slate-800 hover:text-pink-600">
                    {cat.name}
                  </Link>
                </div>
              </div>

              {subs.length > 0 && catOpen && (
                <ul className="mt-2 ml-6 border-l border-slate-100 pl-3">
                  {subs.map((s) => renderSub(s as SubNode, [toSegment(cat), toSegment(s)], 1))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default CategoryTreeV2;
