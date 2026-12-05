// app/(dashboard)/admin/hero/hero-table.tsx
"use client";

import { HeroSlider } from "@prisma/client";
import { Trash2, Eye, EyeOff, MoreVertical } from "lucide-react";
import { HeroFormModal } from "./hero-form-modal";
import { deleteHero, upsertHero } from "@/lib/actions/admin/hero/hero-actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function HeroTable({ data }: { data: HeroSlider[] }) {
  const onToggleStatus = async (slide: HeroSlider) => {
    // Ensure we send a plain object to the server action
    const res = await upsertHero({
      title: slide.title || "",
      subtitle: slide.subtitle,
      image: slide.image || "",
      bgColor: slide.bgColor || "",
      isActive: !slide.isActive
    }, slide.id);

    if (res.success) toast.success("Visibility updated");
    else toast.error(res.error);
  };

  const onDelete = async (id: string) => {
    if (!confirm("Are you sure? This cannot be undone.")) return;
    const res = await deleteHero(id);
    if (res.success) toast.success("Slide deleted");
    else toast.error(res.error);
  };

  return (
    <div className="w-full">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-500 font-medium border-b">
          <tr>
            <th className="px-6 py-4">Preview</th>
            <th className="px-6 py-4">Title & Subtitle</th>
            <th className="px-6 py-4">Style</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {data.map((slide) => (
            <tr key={slide.id} className={`hover:bg-slate-50/50 transition-colors ${!slide.isActive && "bg-slate-50/50 opacity-70"}`}>
              <td className="px-6 py-4">
                <div className={`w-24 h-14 rounded-lg border flex items-center justify-center overflow-hidden ${slide.bgColor}`}>
                  <img src={slide.image} className="h-full w-full object-contain" alt="slide" />
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="font-semibold text-slate-900">{slide.title}</div>
                <div className="text-xs text-slate-500 truncate max-w-[200px]">{slide.subtitle}</div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                   <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: slide.bgColor.includes('#') ? slide.bgColor : undefined }} />
                   <code className="text-[10px] font-mono">{slide.bgColor}</code>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => onToggleStatus(slide)}
                    title={slide.isActive ? "Hide Slide" : "Show Slide"}
                  >
                    {slide.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-red-500" />}
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <div className="p-1">
                        <HeroFormModal initialData={slide} />
                      </div>
                      <DropdownMenuItem 
                        onClick={() => onDelete(slide.id)}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={4} className="p-12 text-center text-muted-foreground italic">
                No hero slides found. Create one to get started.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}