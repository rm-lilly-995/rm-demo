"use client";

import { useState, useTransition } from "react";
import { saveAddress, type AddressInput } from "@/lib/actions/address/actions";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const COUNTRIES = [
  "India", "United Kingdom", "United States", "United Arab Emirates", 
  "France", "Germany", "Canada", "Australia"
];

interface AddressFormProps {
  // Use the actual AddressInput type we defined in the actions file
  initialData?: AddressInput; 
  onSuccess: () => void;
}

export default function AddressForm({ initialData, onSuccess }: AddressFormProps) {
  const [isPending, startTransition] = useTransition();
  
  // State initialization matching the AddressInput type exactly
  const [formData, setFormData] = useState<AddressInput>({
    id: initialData?.id,
    name: initialData?.name || "",
    phone: initialData?.phone || "",
    company: initialData?.company || "",
    country: initialData?.country || "India",
    postalCode: initialData?.postalCode || "",
    houseNumber: initialData?.houseNumber || "",
    addressLine1: initialData?.addressLine1 || "",
    addressLine2: initialData?.addressLine2 || "",
    city: initialData?.city || "",
    county: initialData?.county || "",
    isDefault: initialData?.isDefault || false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveAddress(formData);
      if (res.success) {
        toast.success(formData.id ? "Address Updated" : "Address Saved");
        onSuccess();
      } else {
        toast.error(res.error || "Something went wrong");
      }
    });
  };

  const labelStyle = "text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-1 block";
  const inputStyle = "w-full bg-transparent border-b border-zinc-200 py-2 text-sm font-medium focus:border-black focus:outline-none transition-all placeholder:text-zinc-200 mb-6";

  return (
    <form onSubmit={handleSubmit} className="max-h-[70vh] overflow-y-auto px-2 custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
        {/* Section 1: Personal */}
        <div className="col-span-full mb-4 border-b border-zinc-100 pb-2">
            <span className="text-[10px] font-black uppercase italic tracking-tighter text-zinc-900">Personal Details</span>
        </div>
        
        <div>
          <label className={labelStyle}>Full Name *</label>
          <input required className={inputStyle} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        <div>
          <label className={labelStyle}>Phone Number *</label>
          <input required className={inputStyle} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        </div>

        {/* Section 2: Shipping */}
        <div className="col-span-full mt-4 mb-4 border-b border-zinc-100 pb-2">
            <span className="text-[10px] font-black uppercase italic tracking-tighter text-zinc-900">Shipping Address</span>
        </div>

        <div className="col-span-full">
          <label className={labelStyle}>Country *</label>
          <select 
            className={inputStyle} 
            value={formData.country} 
            onChange={e => setFormData({...formData, country: e.target.value})}
          >
            {COUNTRIES.map(c => (
              <option key={c} value={c} className="text-black">{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelStyle}>Postcode *</label>
          <input required className={inputStyle} value={formData.postalCode} onChange={e => setFormData({...formData, postalCode: e.target.value})} />
        </div>
        <div>
          <label className={labelStyle}>Company (Optional)</label>
          <input className={inputStyle} value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
        </div>

        <div>
          <label className={labelStyle}>House No / Name *</label>
          <input required className={inputStyle} value={formData.houseNumber} onChange={e => setFormData({...formData, houseNumber: e.target.value})} />
        </div>
        <div>
          <label className={labelStyle}>Address Line 1 *</label>
          <input required className={inputStyle} value={formData.addressLine1} onChange={e => setFormData({...formData, addressLine1: e.target.value})} />
        </div>

        <div>
          <label className={labelStyle}>Address Line 2</label>
          <input className={inputStyle} value={formData.addressLine2} onChange={e => setFormData({...formData, addressLine2: e.target.value})} />
        </div>
        <div>
          <label className={labelStyle}>Town / City *</label>
          <input required className={inputStyle} value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
        </div>

        <div className="col-span-full">
          <label className={labelStyle}>County / State</label>
          <input className={inputStyle} value={formData.county} onChange={e => setFormData({...formData, county: e.target.value})} />
        </div>
      </div>

      <label className="flex items-center gap-3 my-8 cursor-pointer group">
        <input 
          type="checkbox" 
          checked={formData.isDefault} 
          className="w-4 h-4 accent-black" 
          onChange={e => setFormData({...formData, isDefault: e.target.checked})} 
        />
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-black transition-colors">
          Set as default shipping address
        </span>
      </label>

      <button 
        disabled={isPending} 
        className="w-full h-16 bg-black text-white text-[11px] font-black uppercase tracking-[0.3em] hover:bg-zinc-800 transition-all flex items-center justify-center active:scale-[0.98] disabled:bg-zinc-400"
      >
        {isPending ? (
          <Loader2 className="animate-spin h-5 w-5" />
        ) : (
          formData.id ? "Update Address" : "Save Address"
        )}
      </button>
    </form>
  );
}