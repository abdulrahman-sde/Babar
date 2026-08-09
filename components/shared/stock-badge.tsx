import { Badge } from "@/components/ui/badge"
import { itemInStock } from "@/hooks/use-store"
import type { Item } from "@/types"

export function StockBadge({ item }: { item: Item }) {
  const status = itemInStock(item)
  if (status === "out") {
    return <Badge variant="destructive">Out of stock</Badge>
  }
  if (status === "low") {
    return <Badge variant="outline">Low · {item.stock} left</Badge>
  }
  return (
    <Badge variant="secondary" className="bg-primary/10 text-primary">
      In stock · {item.stock}
    </Badge>
  )
}