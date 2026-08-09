"use client"

import * as React from "react"

import { PageHeader } from "@/components/shared/page-header"
import { Invoice } from "@/components/shared/invoice"
import { OrderStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { useStore } from "@/hooks/use-store"
import { formatPKR, formatDateTime } from "@/lib/format"
import type { Order } from "@/types"
import { Eye } from "reicon-react"

export default function OrdersPage() {
  const { orders, customers } = useStore()
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<string>("all")
  const [selected, setSelected] = React.useState<Order | null>(null)

  const filtered = orders.filter((order) => {
    const customer = customers.find((c) => c.id === order.customerId)
    const q = query.trim().toLowerCase()
    const matchesQuery =
      q === "" ||
      order.id.toLowerCase().includes(q) ||
      (customer?.name ?? "").toLowerCase().includes(q)
    const matchesStatus = status === "all" || order.status === status
    return matchesQuery && matchesStatus
  })

  const selectedOrder = selected
    ? orders.find((o) => o.id === selected.id) ?? null
    : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Orders"
        description="All wholesale sales. Credit orders are money you have to collect."
        breadcrumb={["Dashboard", "Orders"]}
      />

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 max-w-sm flex-1">
            <Input
              placeholder="Search order ID or customer..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="partial">Partial payment</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((order) => {
                  const customer = customers.find((c) => c.id === order.customerId)
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>
                        <a
                          href={`/dashboard/customers/${order.customerId}`}
                          className="text-sm hover:underline"
                        >
                          {customer?.name ?? "Unknown"}
                        </a>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDateTime(order.createdAt)}
                      </TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">
                        {order.items.reduce((s, i) => s + i.qty, 0)} pcs
                      </TableCell>
                      <TableCell className="font-medium tabular-nums">
                        {formatPKR(order.total)}
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="View invoice"
                            onClick={() => setSelected(order)}
                          >
                            <Eye />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No orders match.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent className="max-w-lg">
          {selectedOrder && (
            <Invoice
              order={selectedOrder}
              customer={customers.find(
                (c) => c.id === selectedOrder.customerId
              )}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}