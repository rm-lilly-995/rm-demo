"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { LogIn, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoginWarningProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function LoginWarningDialog({ open, setOpen }: LoginWarningProps) {
  const router = useRouter();

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {/* Increased Blur and Softened Shadow */}
      <AlertDialogContent className="rounded-[2.5rem] border-zinc-100 bg-white/95 backdrop-blur-xl sm:max-w-[380px] p-10 shadow-2xl shadow-zinc-200/50">
        
        <AlertDialogHeader className="space-y-4">
          {/* Visual Icon with soft gradient ring */}
          <div className="relative mx-auto h-20 w-20 flex items-center justify-center">
            <div className="absolute inset-0 animate-pulse rounded-full bg-pink-100/50 scale-110" />
            <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 shadow-inner">
              <Sparkles className="h-7 w-7 text-white stroke-[1.5]" />
            </div>
          </div>

          <div className="space-y-2">
            <AlertDialogTitle className="text-2xl font-black uppercase italic tracking-tighter text-center leading-none">
              Members Only
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-[10px] uppercase tracking-[0.2em] leading-relaxed text-zinc-400 font-bold px-4">
              Unlock your personalized experience by joining our community.
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>

        <AlertDialogFooter className="flex-col sm:flex-col gap-3 mt-10">
          {/* Primary Action - Softened and Rounded */}
          <AlertDialogAction
            onClick={() => router.push("/login")}
            className="w-full bg-zinc-900 text-white rounded-2xl h-14 text-[11px] font-black uppercase tracking-[0.2em] hover:bg-black transition-all active:scale-[0.98] shadow-lg shadow-zinc-200"
          >
            Log In
          </AlertDialogAction>
          
          <div className="flex gap-3">
             <AlertDialogAction
                onClick={() => router.push("/register")}
                className="flex-1 bg-zinc-50 text-zinc-900 rounded-2xl h-12 text-[9px] font-bold uppercase tracking-[0.15em] hover:bg-zinc-100 transition-all active:scale-[0.98]"
              >
                Create Account
              </AlertDialogAction>
              
              <AlertDialogCancel className="flex-1 rounded-2xl h-12 border-none bg-transparent hover:bg-zinc-50 text-[9px] font-bold uppercase tracking-[0.15em] text-zinc-400">
                Dismiss
              </AlertDialogCancel>
          </div>
        </AlertDialogFooter>

      </AlertDialogContent>
    </AlertDialog>
  );
}