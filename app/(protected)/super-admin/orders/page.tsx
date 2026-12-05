import { RoleGate } from "@/components/auth/role-gate";
import { AdminOrderManagement } from "@/components/admin/admin-order-management";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { UserRole } from "@prisma/client";

export default async function SuperAdminOrdersPage() {
  const session = await auth();
  const canRefund = session?.user?.role === UserRole.SUPER_ADMIN;
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  const serializedOrders = orders.map((order) => ({
    id: order.id,
    amount: order.amount,
    currency: order.currency,
    status: order.status,
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    createdAt: order.createdAt.toISOString(),
    user: {
      id: order.user.id,
      name: order.user.name,
      email: order.user.email,
    },
  }));

  return (
    <RoleGate allowedRole={UserRole.SUPER_ADMIN}>
      <div className="space-y-6 p-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-slate-900">Order management</h1>
          <p className="text-sm text-slate-500">Monitor all customer orders, view details, and manage refunds from one place.</p>
        </div>
        <AdminOrderManagement orders={serializedOrders} canRefund={canRefund} />
      </div>
    </RoleGate>
  );
}
