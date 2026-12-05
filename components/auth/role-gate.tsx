// components/auth/role-gate.tsx
import { auth } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";

interface RoleGateProps {
  children: React.ReactNode;
  allowedRole: UserRole | UserRole[];
}

export async function RoleGate({ children, allowedRole }: RoleGateProps) {
  const session = await auth();
  const userRole = session?.user?.role;

  const roles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];

  if (!userRole || !roles.includes(userRole as UserRole)) {
    // redirect("/unauthorized");
    return null;
  }

  return <>{children}</>;
}