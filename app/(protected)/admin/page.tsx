import { RoleGate } from "@/components/auth/role-gate";
import { UserRole } from "@prisma/client";

export default function AdminPage() {
  return (
    <RoleGate allowedRole={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="p-8">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p>Manage products and orders here.</p>
      </div>
    </RoleGate>
  );
}