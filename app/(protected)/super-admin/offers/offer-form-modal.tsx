"use client";

import { useState } from "react";
import OfferForm from "./OfferForm";
import {
  OfferMode,
  OfferFormData,
  Category,
  Brand,
} from "@/types/offers";

interface OfferFormModalProps {
  mode: OfferMode;
  initialData?: Partial<OfferFormData>;
  offerId?: string;
  categories: Category[];
  brands: Brand[];
}

export function OfferFormModal({
  mode,
  offerId,
}: OfferFormModalProps) {
  const [open, setOpen] = useState<boolean>(false);

  const handleClose = () => setOpen(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-pink-600 text-white px-4 py-2 rounded-xl"
      >
        {mode === "create" ? "Add Offer" : "Edit"}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-225 max-h-[90vh] overflow-auto">
            <OfferForm
              mode={mode}
              offerId={offerId}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}