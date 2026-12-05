import { RoleGate } from "@/components/auth/role-gate";
import { UserRole } from "@prisma/client";

export default function SuperAdminPage() {
  return (
    <RoleGate allowedRole={UserRole.SUPER_ADMIN}>
      <div className="p-8 border-4 border-red-500 rounded-lg">
        <h1 className="text-2xl font-bold text-red-600">Super Admin Command Center</h1>
        <p>User Management and System Logs.</p>
      </div>
    </RoleGate>
  );
}