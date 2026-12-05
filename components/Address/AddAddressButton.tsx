"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AddressForm from "./AddressForm";
import { cn } from "@/lib/utils";

export function AddAddressButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          className={cn(
            "h-14 px-8 rounded-full bg-black text-white flex items-center gap-3",
            "hover:bg-zinc-800 hover:shadow-2xl hover:-translate-y-1",
            "transition-all duration-500 active:scale-95 shadow-xl shadow-zinc-200"
          )}
        >
          <div className="bg-white/20 p-1 rounded-full">
            <Plus className="h-3 w-3 text-white" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">
            Add Location
          </span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-112.5 rounded-[2.5rem] border-none p-0 overflow-hidden bg-white shadow-2xl">
        <div className="relative p-10">
          {/* Close button override for a cleaner look */}
          <button 
            onClick={() => setOpen(false)}
            className="absolute right-8 top-8 p-2 rounded-full hover:bg-zinc-50 transition-colors"
          >
            <X className="h-4 w-4 text-zinc-400" />
          </button>

          <DialogHeader className="mb-10 text-left">
            <div className="flex items-center gap-2 mb-2">
                <div className="h-1 w-8 bg-black" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-400">
                    New Destination
                </span>
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter leading-none">
              Where to <br /> Deliver?
            </DialogTitle>
          </DialogHeader>

          {/* We pass setOpen(false) to the form so it can close the modal after success */}
          <AddressForm onSuccess={() => {
            setOpen(false);
            router.refresh();
          }} />
        </div>

        {/* Decorative bottom bar for that premium feel */}
        <div className="h-2 w-full bg-zinc-900" />
      </DialogContent>
    </Dialog>
  );
}