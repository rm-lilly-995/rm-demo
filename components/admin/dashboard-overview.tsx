import Link from "next/link";
import {
  ArrowUpRight,
  BadgeDollarSign,
  Boxes,
  Clock3,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getDashboardAnalytics, type AnalyticsRange } from "@/lib/admin/analytics";

const iconMap = {
  Revenue: BadgeDollarSign,
  Orders: ShoppingBag,
  "New customers": Users,
  "Stock health": Boxes,
};

const rangeLabels = {
  day: "Day",
  week: "Week",
  month: "Month",
  year: "Year",
};

export async function DashboardOverview({ range = "month" }: { range?: AnalyticsRange | string }) {
  const resolvedRange = (range === "day" || range === "week" || range === "month" || range === "year" ? range : "month") as AnalyticsRange;
  const data = await getDashboardAnalytics(resolvedRange);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-pink-100 bg-linear-to-br from-pink-50 via-white to-violet-50 p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-pink-600">
            <Sparkles className="h-4 w-4" />
            Glowvia Commerce Command Center
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Cosmetics ecommerce dashboard overview
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Live metrics for revenue, order volume, customer growth, and top-selling products for {data.periodLabel.toLowerCase()}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(rangeLabels).map(([value, label]) => (
            <Link
              key={value}
              href={`?range=${value}`}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${resolvedRange === value ? "bg-slate-900 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/super-admin/products"
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            Manage catalog
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((stat) => {
          const Icon = iconMap[stat.title as keyof typeof iconMap] ?? BadgeDollarSign;
          return (
            <Card key={stat.title} className={`border-none bg-linear-to-br ${stat.tone}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
                  </div>
                  <div className="rounded-2xl bg-white/80 p-2 text-slate-700 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className={stat.change.startsWith("-") ? "text-rose-600" : "text-emerald-600"}>
                    {stat.change}
                  </span>
                  <span className="text-slate-500">{stat.description}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Sales momentum</CardTitle>
                <p className="text-sm text-slate-500">Live performance snapshot for {data.periodLabel.toLowerCase()}</p>
              </div>
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">
                <TrendingUp className="mr-1 h-3.5 w-3.5" />
                Strong momentum
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between text-sm text-slate-600">
                <span>Revenue trend</span>
                <span className="font-semibold text-slate-900">{data.stats[0]?.change ?? "0%"}</span>
              </div>
              <Progress value={78} className="h-2.5" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 p-3">
                <p className="text-sm text-slate-500">Orders</p>
                <p className="mt-1 font-semibold text-slate-900">{data.stats[1]?.value ?? "0"}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3">
                <p className="text-sm text-slate-500">New customers</p>
                <p className="mt-1 font-semibold text-slate-900">{data.stats[2]?.value ?? "0"}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3">
                <p className="text-sm text-slate-500">Stock health</p>
                <p className="mt-1 font-semibold text-slate-900">{data.stats[3]?.value ?? "0%"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg">Most selling products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.topProducts.length > 0 ? data.topProducts.map((product) => (
              <div key={product.name} className="rounded-2xl border border-slate-200 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-900">{product.name}</p>
                  <Badge variant="outline" className="text-xs">
                    {product.sold} sold
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{product.trend}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No product sales recorded in this period yet.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Inventory alerts</CardTitle>
              <Badge variant="destructive">Needs attention</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.inventoryAlerts.length > 0 ? data.inventoryAlerts.map((item: { name: string; stock: number; status: string }) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl border border-slate-200 p-3">
                <div>
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.stock} units left</p>
                </div>
                <Badge variant={item.status === "Critical" ? "destructive" : "secondary"}>{item.status}</Badge>
              </div>
            )) : <p className="text-sm text-slate-500">Stock levels look healthy.</p>}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent orders</CardTitle>
              <Link href="/super-admin/orders" className="text-sm font-medium text-pink-600">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentOrders.length > 0 ? data.recentOrders.map((order: { id: string; customer: string; amount: string; status: string }) => (
              <div key={order.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-3">
                <div>
                  <p className="font-medium text-slate-900">{order.id}</p>
                  <p className="text-sm text-slate-500">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">{order.amount}</p>
                  <Badge variant="outline" className="mt-1 text-xs">
                    {order.status}
                  </Badge>
                </div>
              </div>
            )) : <p className="text-sm text-slate-500">No completed orders in this range.</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Smart recommendations</CardTitle>
              <p className="text-sm text-slate-500">Suggested actions for the next growth sprint</p>
            </div>
            <Badge variant="secondary" className="bg-violet-50 text-violet-700">
              <Star className="mr-1 h-3.5 w-3.5" />
              AI assisted
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {data.recommendations.map((item) => (
            <div key={item.title} className={`rounded-2xl p-4 ${item.accent}`}>
              <div className="flex items-center gap-2">
                {item.title === "Restock priority" ? <Clock3 className="h-4 w-4" /> : item.title === "Bundle suggestion" ? <PackageCheck className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                <p className="font-medium">{item.title}</p>
              </div>
              <p className="mt-2 text-sm text-slate-600">{item.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
