// app/(dashboard)/logs/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LogsPage() {
  const session = await auth();

  // Double-check role on the page level
  if (session?.user.role !== "SUPER_ADMIN") {
    redirect("/dashboard"); // Redirect regular admins back to home
  }

  return <div>System Logs (Super Admin Only)</div>;
}