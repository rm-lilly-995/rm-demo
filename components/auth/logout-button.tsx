"use client";

import { useActionState } from "react";
import { logoutAction } from "@/lib/actions/logout";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2, LogOutIcon } from "lucide-react";

export function LogoutButton() {
  // We don't really need 'state' for logout, but we need 'isPending'
  const [_, formAction, isPending] = useActionState(logoutAction, undefined);

  return (
    <form action={formAction}>
      <Button 
        variant="ghost" 
        size="sm" 
        disabled={isPending}
        className="text-slate-600 hover:text-purple-600 transition-colors"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <LogOutIcon className="mr-2 h-4 w-4" />
        )}
        {isPending ? "Logging out..." : "Logout"}
      </Button>
    </form>
  );
}