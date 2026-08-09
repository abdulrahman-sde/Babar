import { OrderStatusBadge } from "@/components/shared/status-badge"
import { formatPKR, formatDateTime } from "@/lib/format"
import type { Customer, Order } from "@/types"
import { Store } from "reicon-react"

export function Invoice({
  order,
  customer,
}: {
  order: Order
  customer?: Customer
}) {
  const remaining = Math.max(0, order.total - order.receivedAmount)

  return (
    <div
      id="invoice-print"
      className="flex flex-col gap-5 overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex flex-col gap-1 bg-primary px-6 py-5 text-primary-foreground">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-primary-foreground/15">
              <Store className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-lg font-semibold tracking-tight">
                Babar Traders
              </span>
              <span className="text-xs opacity-80">
                Wholesale mobile parts
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-heading text-sm font-semibold tracking-widest uppercase opacity-90">
              Invoice
            </span>
            <span className="text-lg font-semibold tabular-nums">{order.id}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 px-6 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Billed to
            </span>
            <span className="font-medium">{customer?.name ?? "Unknown"}</span>
            {customer?.shopName && (
              <span className="text-sm text-muted-foreground">
                {customer.shopName}
              </span>
            )}
            {customer?.phone && (
              <span className="text-sm text-muted-foreground">
                {customer.phone}
              </span>
            )}
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              Date
            </span>
            <span className="text-sm">{formatDateTime(order.createdAt)}</span>
            <div className="mt-1">
              <OrderStatusBadge status={order.status} />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="border-b py-2 pr-3 font-medium">Item</th>
                <th className="border-b px-3 py-2 font-medium text-right">Qty</th>
                <th className="border-b px-3 py-2 font-medium text-right">Unit</th>
                <th className="border-b py-2 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.itemId} className="border-b last:border-0">
                  <td className="py-2.5 pr-3">
                    <span className="truncate font-medium">{item.name}</span>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {item.qty}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {formatPKR(item.unitPrice)}
                  </td>
                  <td className="py-2.5 text-right font-medium tabular-nums">
                    {formatPKR(item.qty * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Amount received</span>
            <span className="tabular-nums">{formatPKR(order.receivedAmount)}</span>
          </div>
          {order.status === "partial" && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">To receive</span>
              <span className="font-medium tabular-nums text-primary">
                {formatPKR(remaining)}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatPKR(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 border-t pt-4 text-center">
          <span className="text-sm font-medium">
            Thank you for your business!
          </span>
          {order.status === "partial" && (
            <span className="text-xs text-muted-foreground">
              {formatPKR(remaining)} outstanding — payable at {customer?.shopName ??
                "your shop"}
              {" "}on delivery.
            </span>
          )}
        </div>
      </div>
    </div>
  )
}