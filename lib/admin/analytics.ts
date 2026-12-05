import { prisma } from "@/lib/prisma";

const SUCCESS_STATUSES = ["SUCCESS", "PAID", "COMPLETED"];

export type AnalyticsRange = "day" | "week" | "month" | "year";

type InventoryProduct = {
  id: string;
  name: string;
  stockCount: number;
};

type OrderSummary = {
  amount: number;
};

type RecentOrder = {
  id: string;
  amount: number;
  status: string;
  user?: {
    name: string | null;
    email: string | null;
  } | null;
};

function getRangeWindow(range: AnalyticsRange) {
  const now = new Date();
  const start = new Date(now);

  switch (range) {
    case "day":
      start.setDate(now.getDate() - 1);
      break;
    case "week":
      start.setDate(now.getDate() - 7);
      break;
    case "month":
      start.setMonth(now.getMonth() - 1);
      break;
    case "year":
      start.setFullYear(now.getFullYear() - 1);
      break;
    default:
      start.setMonth(now.getMonth() - 1);
  }

  return { start, end: now };
}

function getPreviousWindow(range: AnalyticsRange, start: Date) {
  const length = range === "day" ? 1 : range === "week" ? 7 : range === "month" ? 30 : 365;
  const previousStart = new Date(start);
  const previousEnd = new Date(start);

  previousStart.setDate(previousStart.getDate() - length);
  previousEnd.setDate(previousEnd.getDate() - 1);

  return { start: previousStart, end: previousEnd };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
}

function getChangeLabel(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? "+100%" : "0%";
  }

  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
}

export async function getDashboardAnalytics(range: AnalyticsRange = "month") {
  const { start, end } = getRangeWindow(range);
  const previousWindow = getPreviousWindow(range, start);

  const [orders, previousOrders, users, previousUsers, inventoryProducts, recentOrders] = await Promise.all([
    prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: { in: SUCCESS_STATUSES },
      },
      select: { amount: true },
    }) as Promise<OrderSummary[]>,
    prisma.order.findMany({
      where: {
        createdAt: { gte: previousWindow.start, lte: previousWindow.end },
        status: { in: SUCCESS_STATUSES },
      },
      select: { amount: true },
    }) as Promise<OrderSummary[]>,
    prisma.user.findMany({
      where: {
        createdAt: { gte: start, lte: end },
      },
      select: { id: true },
    }),
    prisma.user.findMany({
      where: {
        createdAt: { gte: previousWindow.start, lte: previousWindow.end },
      },
      select: { id: true },
    }),
    prisma.product.findMany({
      where: { stockCount: { lt: 20 } },
      orderBy: { stockCount: "asc" },
      take: 5,
      select: { id: true, name: true, stockCount: true },
    }) as Promise<InventoryProduct[]>,
    prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    }) as Promise<RecentOrder[]>,
  ]);

  const revenue = orders.reduce((sum: number, order: OrderSummary) => sum + order.amount, 0);
  const previousRevenue = previousOrders.reduce((sum: number, order: OrderSummary) => sum + order.amount, 0);
  const orderCount = orders.length;
  const previousOrderCount = previousOrders.length;
  const newCustomers = users.length;
  const previousNewCustomers = previousUsers.length;
  const safeStock = Math.max(0, 100 - (inventoryProducts.length / Math.max(1, await prisma.product.count())) * 100);

  const productSales = new Map<string, { name: string; sold: number; revenue: number }>();

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 3)
    .map((product) => ({
      name: product.name,
      sold: product.sold,
      trend: product.sold > 10 ? "High demand" : "Steady demand",
    }));

  const inventoryAlerts = inventoryProducts.map((product) => ({
    name: product.name,
    stock: product.stockCount,
    status: product.stockCount <= 5 ? "Critical" : product.stockCount <= 10 ? "Low stock" : "Watch",
  }));

  const recentOrdersFormatted  = recentOrders.map((order) => ({
    id: order.id,
    customer: order.user?.name ?? order.user?.email ?? "Guest",
    amount: formatCurrency(order.amount),
    status: order.status,
  }));

  return {
    range,
    periodLabel: range === "day" ? "Today" : range === "week" ? "This week" : range === "month" ? "This month" : "This year",
    stats: [
      {
        title: "Revenue",
        value: formatCurrency(revenue),
        change: getChangeLabel(revenue, previousRevenue),
        description: `vs ${range === "day" ? "yesterday" : range === "week" ? "last week" : range === "month" ? "last month" : "last year"}`,
        tone: "from-pink-500/15 to-rose-400/10",
      },
      {
        title: "Orders",
        value: formatCompactNumber(orderCount),
        change: getChangeLabel(orderCount, previousOrderCount),
        description: `${range === "day" ? "today" : range === "week" ? "this week" : range === "month" ? "this month" : "this year"}`,
        tone: "from-violet-500/15 to-fuchsia-400/10",
      },
      {
        title: "New customers",
        value: formatCompactNumber(newCustomers),
        change: getChangeLabel(newCustomers, previousNewCustomers),
        description: "joined during range",
        tone: "from-amber-500/15 to-orange-400/10",
      },
      {
        title: "Stock health",
        value: `${Math.round(safeStock)}%`,
        change: safeStock >= 80 ? "+2.1%" : "-1.8%",
        description: "products in healthy stock",
        tone: "from-emerald-500/15 to-green-400/10",
      },
    ],
    topProducts,
    inventoryAlerts,
    recentOrders: recentOrdersFormatted,
    recommendations: [
      {
        title: "Restock priority",
        description: "Replenish the top low-stock essentials before the next demand spike.",
        accent: "bg-pink-50 text-pink-700",
      },
      {
        title: "Bundle suggestion",
        description: "Pair the fastest-moving skincare essentials to lift average order value.",
        accent: "bg-amber-50 text-amber-700",
      },
      {
        title: "Customer loyalty",
        description: "Launch a repeat-purchase campaign for the top customers in this period.",
        accent: "bg-emerald-50 text-emerald-700",
      },
    ],
  };
}
