"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type OfferItem = {
  id: string;
  title: string;
  slug: string | null;
  bannerImage: string | null;
  brand?: { id?: string; name?: string } | null;
  status?: string | null;
};

export default function OffersAdminList({ offers }: { offers: OfferItem[] }) {
  const [list, setList] = useState<OfferItem[]>(offers ?? []);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    const ok = confirm("Delete this offer? This will remove associated images.");
    if (!ok) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/offers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete-failed");
      setList((s) => s.filter((x) => x.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete offer. Check console for details.");
    } finally {
      setDeleting(null);
    }
  }

  if (!list.length) return <p className="text-sm text-slate-500">No offers found.</p>;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((offer) => (
        <div key={offer.id} className="rounded-xl border bg-white p-0 shadow-sm">
          <div className="relative h-56 w-full overflow-hidden rounded-t-xl bg-zinc-100">
            <Image
              src={offer.bannerImage || "/placeholder.png"}
              alt={offer.title}
              fill
              className="object-cover"
            />
          </div>

          <div className="p-4">
            <div className="mb-2 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">{offer.brand?.name ?? "Brand"}</p>
                <h3 className="text-sm font-medium text-slate-900">{offer.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/super-admin/offers/${offer.id}/edit`}
                  className="rounded-md border px-3 py-1 text-xs"
                >
                  Edit
                </Link>

                <button
                  disabled={deleting === offer.id}
                  onClick={() => handleDelete(offer.id)}
                  className="rounded-md bg-red-600 px-3 py-1 text-xs text-white disabled:opacity-60"
                >
                  {deleting === offer.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
