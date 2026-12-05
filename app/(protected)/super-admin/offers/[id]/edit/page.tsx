// app/admin/offers/[id]/edit/page.tsx
// Thin shell — OfferForm handles its own data fetching in edit mode.

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import OfferForm from "../../OfferForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

// We still want a meaningful <title> tag — fetch just the title server-side.
export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  try {
    // Lightweight metadata fetch — only used for the browser tab title.
    // OfferForm does the full fetch client-side.
    const { prisma } = await import("@/lib/prisma");
    const offer = await prisma.offer.findUnique({
      where: { id, deletedAt: null },
      select: { title: true },
    });
    return { title: offer ? `Edit: ${offer.title} | Admin` : "Edit Offer | Admin" };
  } catch {
    return { title: "Edit Offer | Admin" };
  }
}

export default async function EditOfferPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/admin/offers"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800 transition-colors mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Offers
          </Link>
          <h1 className="text-2xl font-black uppercase tracking-tight text-zinc-900">
            Edit Offer
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            Changes are saved immediately and reflected on the offer page.
          </p>
        </div>

        {/*
          OfferForm in "edit" mode:
          - Fetches GET /api/admin/offers/[id] on mount
          - Fetches /api/admin/brands and /api/admin/category-tree in parallel
          - Populates all form fields including category/subcategory display names
          - Shows a loading skeleton while fetching
          - Shows an error state with retry if fetch fails
        */}
        <OfferForm mode="edit" offerId={id} />
      </div>
    </div>
  );
}