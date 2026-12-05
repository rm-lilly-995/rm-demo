"use client";

import { Address } from "@prisma/client";
import { MapPin, Edit3, Trash2, Phone, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AddressInput, deleteAddress, setDefaultAddress } from "@/lib/actions/address/actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import AddressForm from "./AddressForm";

export function AddressCard({ address }: { address: Address }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const addressData: AddressInput = {
    id: address.id,
    name: address.name,
    phone: address.phone ?? "",
    company: address.company ?? "",
    houseNumber: address.houseNumber ?? "",
    addressLine1: address.addressLine1 ?? "",
    addressLine2: address.addressLine2 ?? "",
    city: address.city,
    county: address.county ?? "",
    postalCode: address.postalCode,
    country: address.country,
    isDefault: address.isDefault,
  };

  const onDelete = async () => {
    startTransition(async () => {
      try {
        const res = await deleteAddress(address.id);
        if (res.success) {
          toast.success("Location purged successfully");
          router.refresh();
        } else {
          toast.error(res.error || "Failed to delete");
        }
      } catch (err) {
        toast.error("Network synchronization failed");
      }
    });
  };

  const onSetDefault = () => {
    startTransition(async () => {
      try {
        const res = await setDefaultAddress(address.id);
        if (res.success) {
          toast.success("Default shipping address updated");
          router.refresh();
        } else {
          toast.error(res.error || "Failed to update default address");
        }
      } catch {
        toast.error("Network synchronization failed");
      }
    });
  };

  return (
    <div className={cn(
      "group relative p-8 rounded-[2.5rem] border-2 transition-all duration-700",
      address.isDefault 
        ? "border-zinc-900 bg-zinc-900 text-white shadow-2xl scale-[1.02]" 
        : "border-zinc-100 bg-white hover:border-zinc-300 shadow-sm"
    )}>
      {/* Header: Label and Actions */}
      <div className="flex justify-between items-start mb-10">
        <div className="space-y-1.5">
          <span className={cn(
            "text-[9px] font-black uppercase tracking-[0.4em]",
            address.isDefault ? "text-white/40" : "text-zinc-400"
          )}>
            {address.name || "UNLABELED"}
          </span>
          {address.isDefault && (
            <div className="flex items-center gap-2 text-[8px] font-bold text-emerald-400 uppercase tracking-[0.2em]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Default Point
            </div>
          )}
        </div>

        <div className="flex gap-1.5 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 transform md:translate-x-2 md:group-hover:translate-x-0">
          {/* EDIT DIALOG */}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button className={cn(
                "p-2.5 rounded-full transition-colors",
                address.isDefault ? "hover:bg-white/10" : "hover:bg-zinc-100"
              )}>
                <Edit3 size={14} />
              </button>
            </DialogTrigger>
            <DialogContent className="rounded-[3rem] p-12 border-none max-w-[500px] shadow-3xl">
              <DialogHeader className="mb-8">
                <DialogTitle className="text-4xl font-black uppercase italic tracking-tighter leading-none">
                  Edit <br /> Location
                </DialogTitle>
                <DialogDescription className="text-[10px] uppercase tracking-[0.3em] text-zinc-400">
                  Refine your shipping parameters.
                </DialogDescription>
              </DialogHeader>
              <AddressForm initialData={addressData} onSuccess={() => {
                setOpen(false);
                router.refresh();
              }} />
            </DialogContent>
          </Dialog>

          {!address.isDefault && (
            <button
              onClick={onSetDefault}
              disabled={isPending}
              className={cn(
                "p-2.5 rounded-full transition-colors",
                "hover:bg-emerald-50 text-emerald-600"
              )}
            >
              {isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            </button>
          )}
          
          {/* DELETE ALERT DIALOG (CARD UI) */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button 
                disabled={isPending}
                className={cn(
                  "p-2.5 rounded-full transition-colors",
                  address.isDefault ? "hover:bg-rose-500/20 text-rose-400" : "hover:bg-rose-50 text-rose-500"
                )}
              >
                {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[2.5rem] border-none p-10 bg-white max-w-[400px]">
              <AlertDialogHeader className="items-center text-center">
                <div className="h-16 w-16 bg-rose-50 rounded-3xl flex items-center justify-center mb-4">
                  <AlertCircle className="text-rose-500" size={32} strokeWidth={2.5} />
                </div>
                <AlertDialogTitle className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                  Delete <br /> Address?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs font-medium text-zinc-500 leading-relaxed pt-2">
                  This action is irreversible. You are about to remove <span className="text-black font-bold">{address.name}</span> from your account.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col sm:flex-col gap-3 mt-8">
                <AlertDialogAction 
                  onClick={onDelete}
                  className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl border-none"
                >
                  Confirm Removal
                </AlertDialogAction>
                <AlertDialogCancel className="w-full h-14 bg-zinc-100 hover:bg-zinc-200 text-black text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl border-none m-0">
                  Keep Address
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Body: High-Contrast Typography */}
      <div className="space-y-2 mb-10">
        <h3 className="text-xl font-black italic tracking-tighter leading-[1.1] max-w-[80%]">
          {address.houseNumber} {address.addressLine1}
        </h3>
        
        <div className={cn(
          "text-[11px] font-bold uppercase tracking-widest space-y-1 opacity-70",
          address.isDefault ? "text-zinc-400" : "text-zinc-500"
        )}>
          {address.addressLine2 && <p>{address.addressLine2}</p>}
          <p>{address.city}, {address.county && `${address.county}, `}{address.postalCode}</p>
        </div>

        <div className="pt-4">
           <span className={cn(
             "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
             address.isDefault ? "border-white/20 bg-white/5" : "border-zinc-200 bg-zinc-50"
           )}>
             {address.country}
           </span>
        </div>
      </div>

      {/* Footer: Minimalist Contact */}
      <div className="flex items-center gap-3">
        <div className={cn(
          "h-px flex-1",
          address.isDefault ? "bg-white/10" : "bg-zinc-100"
        )} />
        <div className="flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity">
          <Phone size={10} strokeWidth={3} />
          <span className="text-[9px] font-black tracking-[0.2em]">{address.phone || "NO PHONE"}</span>
        </div>
      </div>
      
      {/* Background Decorative Icon */}
      <MapPin 
        className={cn(
          "absolute -bottom-6 -right-6 size-40 opacity-[0.04] rotate-15 pointer-events-none transition-transform group-hover:scale-110 duration-1000",
          address.isDefault ? "text-white" : "text-black"
        )} 
      />
    </div>
  );
}