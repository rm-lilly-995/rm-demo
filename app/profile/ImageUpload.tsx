"use client";

import { useState, useRef } from "react";
import { Camera, Loader2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ImageUpload({ defaultValue }: { defaultValue?: string | null }) {
  const [preview, setPreview] = useState<string | null>(defaultValue ?? null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="relative h-24 w-24 rounded-3xl overflow-hidden cursor-pointer group ring-4 ring-zinc-50 hover:ring-pink-100 transition-all"
      >
        {preview ? (
          <img src={preview} alt="Preview" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-zinc-100 flex items-center justify-center">
            <Upload className="h-6 w-6 text-zinc-400" />
          </div>
        )}
        
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera className="h-6 w-6 text-white" />
        </div>
      </div>
      
      <input 
        type="file" 
        name="imageFile" // You can catch this in formData
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      
      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
        Click photo to change
      </p>
    </div>
  );
}