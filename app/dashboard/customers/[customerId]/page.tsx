"use client"

import * as React from "react"
import { use } from "react"

import { PageHeader } from "@/components/shared/page-header"
import { RecordPaymentDialog } from "@/components/shared/record-payment-dialog"
import { StatCard } from "@/components/shared/stat-card"
import { OrderStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore, useCustomerStats } from "@/hooks/use-store"
import { formatPKR, formatDateTime } from "@/lib/format"
import { Add, Banknote, Phone, Store } from "reicon-react"
import { toast } from "sonner"

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ customerId: string }>
}) {
  const { customerId } = use(params)
  const { customers, orders } = useStore()
  const customer = customers.find((c) => c.id === customerId)
  const stats = useCustomerStats(customerId)

  const [paymentOpen, setPaymentOpen] = React.useState(false)

  if (!customer) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Customer not found" breadcrumb={["Dashboard", "Customers"]} />
        <p className="px-4 text-sm text-muted-foreground lg:px-6">
          This customer no longer exists.
        </p>
      </div>
    )
  }

  const customerOrders = orders
    .filter((o) => o.customerId === customerId)
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={customer.name}
        description={`${customer.shopName ?? "Wholesale customer"} · ${customer.phone}`}
        breadcrumb={["Dashboard", "Customers", customer.name]}
        actions={
          <Button onClick={() => setPaymentOpen(true)}>
            <Add />
            Record payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 lg:px-6 @5xl/main:grid-cols-4">
        <StatCard label="Total orders" value={String(stats.orderCount)} hint="All orders placed" icon={<Store />} />
        <StatCard label="Total spent" value={formatPKR(stats.totalSpent)} hint="Sum of all orders" />
        <StatCard label="Paid" value={formatPKR(stats.paid)} hint="Cash and payments received" icon={<Banknote />} />
        <StatCard
          label="Money to receive"
          value={formatPKR(Math.max(0, stats.balance))}
          hint={
            stats.balance < 0
              ? `Holding ${formatPKR(-stats.balance)} as advance`
              : "Outstanding balance"
          }
          icon={<Phone />}
        />
      </div>

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Order history</CardTitle>
            <CardDescription>All orders for this customer</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.items.reduce((s, i) => s + i.qty, 0)} pcs
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatPKR(order.total)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                  </TableRow>
                ))}
                {customerOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No orders yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <RecordPaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        customerId={customerId}
      />
    </div>
  )
}