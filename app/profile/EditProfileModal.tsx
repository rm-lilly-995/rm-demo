"use client";

import { useState } from "react";
import { Edit2, Loader2, Camera } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "./actions"; // Ensure your server action is updated to handle 'phone'
import { toast } from "sonner";
import { ImageUpload } from "./ImageUpload";

// Updated Interface to allow nulls from Prisma
interface EditProfileModalProps {
  user: { 
    name?: string | null; 
    email?: string | null;
    phone?: string | null;
    image?: string | null; 
  };
  variant?: "icon" | "card";
}

export function EditProfileModal({ user, variant = "icon" }: EditProfileModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    
    const result = await updateProfile(formData);
    setLoading(false);

    if (result.success) {
      toast.success("Profile updated successfully");
      setOpen(false);
    } else {
      toast.error(result.error || "Something went wrong");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === "icon" ? (
          <button className="absolute bottom-1 right-1 bg-white p-2 rounded-full shadow-xl border border-zinc-100 text-zinc-600 hover:text-pink-600 transition-all hover:scale-110 active:scale-90 z-20">
            <Camera className="h-4 w-4" />
          </button>
        ) : (
          <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-pink-600 hover:opacity-70 transition-opacity">
            <Edit2 className="h-3 w-3" /> Edit Details
          </button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[400px] rounded-[2rem] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-zinc-900">
            Edit Profile
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
  
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Profile Image</Label>
            <ImageUpload defaultValue={user.image} />
          </div>

          {/* Name Field */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Full Name</Label>
            <Input 
              name="name" 
              defaultValue={user.name ?? ""} 
              className="h-12 rounded-2xl bg-zinc-50 font-bold border-none focus-visible:ring-pink-500" 
            />
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Email Address</Label>
            <Input 
              name="email" 
              type="email" 
              defaultValue={user.email ?? ""} 
              className="h-12 rounded-2xl bg-zinc-50 font-bold border-none focus-visible:ring-pink-500" 
            />
          </div>

          {/* Phone Field */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Phone Number</Label>
            <Input 
              name="phone" 
              type="tel" 
              placeholder="+1 (555) 000-0000"
              defaultValue={user.phone ?? ""} 
              className="h-12 rounded-2xl bg-zinc-50 font-bold border-none focus-visible:ring-pink-500" 
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading} 
            className="w-full h-14 bg-pink-600 hover:bg-pink-700 rounded-2xl font-black uppercase tracking-widest transition-all active:scale-[0.98]"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}