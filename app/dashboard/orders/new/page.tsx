"use client"

import * as React from "react"

import { PageHeader } from "@/components/shared/page-header"
import { Invoice } from "@/components/shared/invoice"
import { StockBadge } from "@/components/shared/stock-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { useStore } from "@/hooks/use-store"
import { formatPKR } from "@/lib/format"
import { itemCategories } from "@/app/dashboard/mock-data"
import type { Order, OrderItem } from "@/types"
import { Minus, Plus, Search, ShoppingCart, UserAdd } from "reicon-react"
import { useReactToPrint } from "react-to-print"
import { toast } from "sonner"

type CartLine = {
  itemId: string
  qty: number
  unitPrice: number
}

export default function NewOrderPage() {
  const { items, customers, addCustomer, createOrder } = useStore()

  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<string>("all")
  const [cart, setCart] = React.useState<CartLine[]>([])
  const [customerId, setCustomerId] = React.useState<string>(
    () => customers[0]?.id ?? ""
  )
  const [paymentType, setPaymentType] = React.useState<"full" | "partial">("full")
  const [receivedInput, setReceivedInput] = React.useState("")
  const [note, setNote] = React.useState("")
  const [invoice, setInvoice] = React.useState<Order | null>(null)
  const invoiceRef = React.useRef<HTMLDivElement>(null)
  const printInvoice = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: invoice ? `Invoice ${invoice.id}` : "Invoice",
    pageStyle: "@page { size: A4; margin: 12mm; }",
  })
  const [addCustomerOpen, setAddCustomerOpen] = React.useState(false)
  const [newCustomer, setNewCustomer] = React.useState({
    name: "",
    phone: "",
    shopName: "",
  })

  const productList = items.filter((item) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      q === "" ||
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q)
    const matchesCategory = category === "all" || item.category === category
    return matchesQuery && matchesCategory
  })

  const cartLines: (OrderItem & { stock: number })[] = cart
    .map((line) => {
      const item = items.find((p) => p.id === line.itemId)
      if (!item) return null
      return {
        itemId: item.id,
        name: item.name,
        qty: line.qty,
        unitPrice: line.unitPrice,
        stock: item.stock,
      }
    })
    .filter((x): x is OrderItem & { stock: number } => x !== null)

  const subtotal = cartLines.reduce((s, l) => s + l.qty * l.unitPrice, 0)
  const total = subtotal
  const receivedAmount = paymentType === "full" ? total : Math.max(0, Number(receivedInput) || 0)
  const remaining = Math.max(0, total - receivedAmount)

  const addLine = (itemId: string, maxQty: number, unitPrice: number) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === itemId)
      if (existing) {
        if (existing.qty >= maxQty) {
          toast.error("Not enough stock")
          return prev
        }
        return prev.map((l) =>
          l.itemId === itemId ? { ...l, qty: l.qty + 1 } : l
        )
      }
      return [...prev, { itemId, qty: 1, unitPrice }]
    })
  }

  const changeQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.itemId === itemId ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    )
  }

  const setUnitPrice = (itemId: string, unitPrice: number) => {
    setCart((prev) =>
      prev.map((l) =>
        l.itemId === itemId ? { ...l, unitPrice } : l
      )
    )
  }

  const customer = customers.find((c) => c.id === customerId)

  const saveCustomer = () => {
    if (!newCustomer.name.trim() || !newCustomer.phone.trim()) {
      toast.error("Name and phone are required")
      return
    }
    const id = addCustomer(newCustomer)
    setCustomerId(id)
    setNewCustomer({ name: "", phone: "", shopName: "" })
    setAddCustomerOpen(false)
    toast.success("Customer added")
  }

  const submitOrder = () => {
    if (!customerId) {
      toast.error("Select a customer")
      return
    }
    if (cartLines.length === 0) {
      toast.error("Cart is empty")
      return
    }
    if (receivedAmount > total) {
      toast.error("Received amount can't exceed total")
      return
    }
    const order = createOrder({
      customerId,
      items: cartLines,
      receivedAmount,
      note: note.trim() || undefined,
    })
    if (order) {
      setInvoice(order)
      setCart([])
      setReceivedInput("")
      setPaymentType("full")
      setNote("")
    }
  }

  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="New Order (POS)"
        description="Build a cart, pick a wholesale customer and take full or partial payment."
        breadcrumb={["Dashboard", "Orders", "New Order"]}
      />

      <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-[1fr_380px] lg:px-6">
        {/* Left: product picker */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {itemCategories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 @4xl/main:grid-cols-3">
            {productList.map((item) => (
              <div
                key={item.id}
                className="flex cursor-pointer flex-col gap-2 rounded-lg border bg-card p-3 transition-colors hover:bg-muted/50"
                onClick={() => addLine(item.id, item.stock, item.salePrice)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">
                      {item.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.brand} · {item.category}
                    </span>
                  </div>
                  {item.salePrice > 0 && (
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatPKR(item.salePrice)}
                    </span>
                  )}
                </div>
                <StockBadge item={item} />
              </div>
            ))}
            {productList.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-muted-foreground">
                No products match your search.
              </p>
            )}
          </div>
        </div>

        {/* Right: cart */}
        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <ShoppingCart />
              Cart
              {cartCount > 0 && <Badge variant="outline">{cartCount}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Customer</Label>
              <div className="flex gap-2">
                <Select value={customerId} onValueChange={(v) => setCustomerId(v ?? "")}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                        {c.shopName ? ` — ${c.shopName}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  title="Add new customer"
                  onClick={() => setAddCustomerOpen(true)}
                >
                  <UserAdd />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {cartLines.map((line) => (
                <div
                  key={line.itemId}
                  className="flex flex-col gap-2 rounded-lg border bg-muted/30 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {line.name}
                    </span>
                    <span className="shrink-0 text-sm font-medium tabular-nums">
                      {formatPKR(line.qty * line.unitPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => changeQty(line.itemId, -1)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">
                        {line.qty}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => changeQty(line.itemId, 1)}
                        disabled={line.qty >= line.stock}
                      >
                        <Plus />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`price-${line.itemId}`} className="sr-only">
                        Sale price
                      </Label>
                      <Input
                        id={`price-${line.itemId}`}
                        type="number"
                        min={0}
                        value={line.unitPrice}
                        onChange={(e) =>
                          setUnitPrice(
                            line.itemId,
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="h-8 w-24 text-right tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">
                        /pc
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {cartLines.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Cart is empty. Click a product to add it.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label>Payment</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={paymentType === "full" ? "default" : "outline"}
                  onClick={() => setPaymentType("full")}
                >
                  Full payment
                </Button>
                <Button
                  variant={paymentType === "partial" ? "default" : "outline"}
                  onClick={() => setPaymentType("partial")}
                >
                  Partial payment
                </Button>
              </div>
              {paymentType === "partial" && (
                <div className="flex flex-col gap-2 pt-1">
                  <Label htmlFor="received-amount">Amount received (PKR)</Label>
                  <Input
                    id="received-amount"
                    type="number"
                    min={0}
                    value={receivedInput}
                    onChange={(e) => setReceivedInput(e.target.value)}
                    placeholder="0"
                  />
                  <p className="text-xs text-muted-foreground">
                    Remaining {formatPKR(remaining)} will be added to{" "}
                    {customer?.name ?? "the customer"}&apos;s balance to receive.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatPKR(subtotal)}</span>
              </div>
              {remaining > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Received</span>
                  <span className="tabular-nums">{formatPKR(receivedAmount)}</span>
                </div>
              )}
              {remaining > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">To receive</span>
                  <span className="tabular-nums">{formatPKR(remaining)}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-1 text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            <Button size="lg" onClick={submitOrder}>
              {paymentType === "partial" ? "Create order with partial payment" : "Create order"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Drawer swipeDirection="right" open={addCustomerOpen} onOpenChange={setAddCustomerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Add new customer</DrawerTitle>
            <DrawerDescription>
              Quick-add a wholesale customer for this order.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col gap-2">
              <Label>Full name</Label>
              <Input
                value={newCustomer.name}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, name: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Phone</Label>
              <Input
                value={newCustomer.phone}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, phone: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Shop name (optional)</Label>
              <Input
                value={newCustomer.shopName}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, shopName: e.target.value })
                }
              />
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={saveCustomer}>Add customer</Button>
            <Button variant="outline" onClick={() => setAddCustomerOpen(false)}>
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Dialog open={invoice !== null} onOpenChange={(open) => !open && setInvoice(null)}>
        {invoice && (
          <DialogContent className="max-w-xl gap-5 p-4 sm:p-6">
            <DialogHeader className="flex-row items-center justify-between text-left">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  Order {invoice.id} created
                </DialogTitle>
                <DialogDescription>
                  Invoice ready — print or save as PDF.
                </DialogDescription>
              </div>
            </DialogHeader>
            <div ref={invoiceRef}>
              <Invoice order={invoice} customer={customer} />
            </div>
            <DialogFooter className="sm:justify-stretch">
              <Button
                className="flex-1"
                onClick={printInvoice}
              >
                Print / Save PDF
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setInvoice(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}