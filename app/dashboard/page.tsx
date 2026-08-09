"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { WalletMoney, AlertTriangle } from "reicon-react";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useStore } from "@/hooks/use-store";
import { formatPKR, isToday, timeAgo } from "@/lib/format";

const chartConfig = {
  revenue: {
    label: "Sales",
    color: "var(--chart-1)",
  },
  categories: {
    label: "By category",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function last30Days() {
  const seeds = [
    42, 51, 38, 55, 62, 48, 66, 54, 72, 59, 47, 68, 61, 78, 56, 64, 72, 58, 69,
    75, 52, 71, 64, 82, 60, 74, 68, 79, 85, 92,
  ];
  const days: { day: string; revenue: number }[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push({
      day: d.toLocaleDateString("en-PK", { day: "numeric", month: "short" }),
      revenue: seeds[29 - i] * 1000,
    });
  }
  return days;
}

export default function DashboardPage() {
  const { items, customers, orders } = useStore();

  const todayRevenue = orders
    .filter((o) => isToday(o.createdAt))
    .reduce((sum, o) => sum + o.total, 0);

  const partialOrders = orders.filter((o) => o.status === "partial");
  const pendingReceivables = partialOrders.reduce(
    (sum, o) => sum + Math.max(0, o.total - o.receivedAmount),
    0,
  );

  const lowStock = items.filter((p) => p.stock <= p.lowStockThreshold);

  const recent = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const byCategory = [
    "LCD / Display",
    "Battery",
    "Camera",
    "Charging Port",
    "Back Glass",
    "Flex / Ribbon",
    "IC / Chip",
    "Audio",
  ]
    .map((category) => ({
      category,
      stock: items
        .filter((p) => p.category === category)
        .reduce((s, p) => s + p.stock, 0),
    }))
    .filter((c) => c.stock > 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Overview of sales, inventory and receivables."
      />

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-3 lg:px-6">
        <StatCard
          label="Sales today"
          value={formatPKR(todayRevenue)}
          hint="Orders created today"
          icon={<WalletMoney />}
        />
        <StatCard
          label="Money to receive"
          value={formatPKR(pendingReceivables)}
          hint={`${partialOrders.length} orders with unpaid balance`}
          icon={<AlertTriangle />}
          badge={<Badge variant="outline">{partialOrders.length}</Badge>}
        />
        <StatCard
          label="Low / out of stock"
          value={String(lowStock.length)}
          hint="Parts at or below reorder level"
          icon={<AlertTriangle />}
        />
      </div>

      {/* <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @5xl/main:grid-cols-3">
        <Card className="@5xl/main:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-medium">Sales — last 30 days</CardTitle>
            <CardDescription>Daily order revenue</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer config={chartConfig} className="aspect-[2/1]">
              <AreaChart data={last30Days()} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v: string) => v.split(" ")[0]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="revenue" type="natural" fill="var(--color-revenue)" stroke="var(--color-revenue)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Stock by category</CardTitle>
            <CardDescription>Units on hand</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer config={chartConfig} className="aspect-[2/1]">
              <BarChart data={byCategory} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="category" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v: string) => v.replace(" / ", "/")} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="stock" fill="var(--color-categories)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div> */}

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">
              Recent orders
            </CardTitle>
            <CardDescription>Latest 5 sales</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {recent.map((order) => {
              const customer = customers.find((c) => c.id === order.customerId);
              return (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">
                      {order.id} · {customer?.name ?? "Unknown"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(order.createdAt)} ·{" "}
                      {formatPKR(order.receivedAmount)} paid
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatPKR(order.total)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">
              Low stock alerts
            </CardTitle>
            <CardDescription>
              {lowStock.length} items need restocking
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {lowStock.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">
                    {item.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.brand} · {item.category}
                  </span>
                </div>
                <Badge variant={item.stock === 0 ? "destructive" : "outline"}>
                  {item.stock === 0 ? "Out" : `${item.stock} left`}
                </Badge>
              </div>
            ))}
            {lowStock.length === 0 && (
              <p className="text-sm text-muted-foreground">
                All items sufficiently stocked.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
