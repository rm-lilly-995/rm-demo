// app/unauthorized/page.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react"; // install lucide-react if missing
import { auth } from "@/lib/auth";

export default async function UnauthorizedPage() {
  const session = await auth();
  return (
    <div className="flex h-screen flex-col items-center justify-center space-y-4">
      <ShieldAlert className="h-20 w-20 text-destructive" />
      <h1 className="text-4xl font-bold">403 - Access Denied</h1>
      <p className="text-muted-foreground">
        You do not have the permissions required to view this page.
      </p>
      <Button asChild>
        {session && (session.user?.role === "SUPER_ADMIN" || session.user?.role === "ADMIN") ? (
        <Link href="/dashboard">Back to Dashboard</Link>):(<Link href="/">Back to Home</Link>)}
      </Button>
    </div>
  );
}