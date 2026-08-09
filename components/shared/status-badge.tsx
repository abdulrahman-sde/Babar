import { Badge } from "@/components/ui/badge"
import type { OrderStatus } from "@/types"

const statusLabel: Record<OrderStatus, string> = {
  paid: "Paid",
  partial: "Partial payment",
}

const statusVariant: Record<OrderStatus, "secondary" | "outline"> = {
  paid: "secondary",
  partial: "outline",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
}