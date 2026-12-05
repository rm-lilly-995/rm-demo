"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brand, Category, Offer } from "@/types/offers";
import { OfferFormModal } from "./offer-form-modal";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface OfferTableProps {
  data: Offer[];
  categories: Category[];
  brands: Brand[];
}

export function OfferTable({ data, categories, brands }: OfferTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState<Offer[]>(data ?? []);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (offerId: string) => {
    const confirmed = window.confirm("Delete this offer? This will remove associated images.");
    if (!confirmed) return;

    setDeletingId(offerId);

    try {
      const res = await fetch(`/api/admin/offers/${offerId}`, { method: "DELETE" });
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(payload.error || "Failed to delete offer");
      }

      setRows((current) => current.filter((item) => item.id !== offerId));
      toast.success("Offer deleted successfully");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to delete offer");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white border rounded-xl">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">Title</th>
            <th>Discount</th>
            <th>Brand</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((offer) => (
            <tr key={offer.id} className="border-t">
              <td className="p-3">{offer.title}</td>
              <td>{offer.discountValue}</td>
              <td>{offer.brand?.name}</td>
              <td>
                <div className="flex items-center justify-start gap-2">
                  <OfferFormModal
                    mode="edit"
                    offerId={offer.id}
                    initialData={offer}
                    categories={categories}
                    brands={brands}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => handleDelete(offer.id)}
                    disabled={deletingId === offer.id}
                  >
                    {deletingId === offer.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}