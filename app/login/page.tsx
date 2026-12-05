"use client"; // This must be a client component to use hooks

import { useActionState } from "react"; // In Next.js 15+, use 'react'
import { loginAction } from "@/lib/actions/login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  // state will hold the { error: "..." } returned from your action
  const [state, formAction, isPending] = useActionState(loginAction, undefined);
    
  return (
    <div className="flex h-screen items-center justify-center bg-slate-100">
      <Card className="w-100 shadow-xl">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">Glowvia Login</CardTitle>
        </CardHeader>
        <CardContent>
          {/* formAction handles the background logic and the state update */}
          <form action={formAction} className="space-y-4">
            <Input name="email" type="email" placeholder="Email" required />
            <Input name="password" type="password" placeholder="Password" required />
            
            {/* Show error message if it exists */}
            {state?.error && (
              <p className="text-sm font-medium text-destructive bg-destructive/10 p-2 rounded">
                {state.error}
              </p>
            )}

            <Button 
              className="w-full bg-purple-600 hover:bg-purple-700" 
              type="submit" 
              disabled={isPending}
            >
              {isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}