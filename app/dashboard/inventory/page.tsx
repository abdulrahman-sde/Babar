"use client"

import * as React from "react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { StockBadge } from "@/components/shared/stock-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import type { Item, ItemCategory } from "@/types"
import { AlertTriangle, Add, Edit, Layers, Search } from "reicon-react"
import { toast } from "sonner"

type ItemForm = {
  name: string
  brand: string
  model: string
  category: ItemCategory
  costPrice: number
  stock: number
  lowStockThreshold: number
}

const emptyForm: ItemForm = {
  name: "",
  brand: "",
  model: "",
  category: "LCD / Display",
  costPrice: 0,
  stock: 0,
  lowStockThreshold: 5,
}

export default function InventoryPage() {
  const { items, addItem, updateItem } = useStore()
  const [query, setQuery] = React.useState("")
  const [showOnlyLow, setShowOnlyLow] = React.useState(false)
  const [category, setCategory] = React.useState<string>("all")
  const [editing, setEditing] = React.useState<Item | "new" | null>(null)
  const [form, setForm] = React.useState<ItemForm>(emptyForm)

  const categories = Array.from(new Set(items.map((p) => p.category)))

  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      q === "" ||
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q)
    const matchesCategory = category === "all" || item.category === category
    const matchesLow = !showOnlyLow || item.stock <= item.lowStockThreshold
    return matchesQuery && matchesCategory && matchesLow
  })

  const lowCount = items.filter((p) => p.stock <= p.lowStockThreshold).length
  const outCount = items.filter((p) => p.stock === 0).length
  const totalUnits = items.reduce((sum, p) => sum + p.stock, 0)
  const stockValue = items.reduce((sum, p) => sum + p.costPrice * p.stock, 0)

  const openDrawer = (target: Item | "new") => {
    if (target === "new") {
      setForm(emptyForm)
    } else {
      setForm({
        name: target.name,
        brand: target.brand,
        model: target.model,
        category: target.category,
        costPrice: target.costPrice,
        stock: target.stock,
        lowStockThreshold: target.lowStockThreshold,
      })
    }
    setEditing(target)
  }

  const saveItem = () => {
    if (!form.name.trim()) {
      toast.error("Item name is required")
      return
    }
    if (editing === "new") {
      addItem({ ...form, salePrice: 0 })
      toast.success("Item added to inventory")
    } else if (editing) {
      updateItem({ ...editing, ...form })
      toast.success("Item updated")
    }
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Inventory"
        description="Items in stock, pricing and reorder levels."
        breadcrumb={["Dashboard", "Inventory"]}
        actions={
          <Button onClick={() => openDrawer("new")}>
            <Add />
            Add item
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 lg:px-6 @5xl/main:grid-cols-4">
        <StatCard
          label="Total units"
          value={String(totalUnits)}
          hint="Units on hand"
          icon={<Layers />}
        />
        <StatCard
          label="Low stock"
          value={String(lowCount)}
          hint="Below reorder level"
          icon={<AlertTriangle />}
        />
        <StatCard
          label="Out of stock"
          value={String(outCount)}
          hint="Zero units available"
          icon={<AlertTriangle />}
        />
        <StatCard
          label="Stock value (cost)"
          value={formatPKR(stockValue)}
          hint="Purchase cost of inventory"
        />
      </div>

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 max-w-sm flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search items..."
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
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={showOnlyLow ? "default" : "outline"}
            onClick={() => setShowOnlyLow((v) => !v)}
          >
            Low stock only
          </Button>
        </div>

        <Card>
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Stock level</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {item.brand} · {item.model}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.category}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatPKR(item.costPrice)}
                    </TableCell>
                    <TableCell>
                      <StockBadge item={item} />
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {item.lowStockThreshold}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openDrawer(item)}
                          title="Edit item"
                        >
                          <Edit />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {query || category !== "all" || showOnlyLow
                        ? "No items match your filters."
                        : "No items yet. Add your first item."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Drawer
        swipeDirection="right"
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {editing === "new" ? "Add new item" : "Edit item"}
            </DrawerTitle>
            <DrawerDescription>
              Fill in item details. Prices are in PKR.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 overflow-y-auto p-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-name">Item name</Label>
              <Input
                id="item-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="iPhone 13 LCD Screen Assembly"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-brand">Brand</Label>
                <Input
                  id="item-brand"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-model">Model</Label>
                <Input
                  id="item-model"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v as ItemCategory })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {itemCategories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="item-cost">Cost price (PKR)</Label>
              <Input
                id="item-cost"
                type="number"
                value={form.costPrice}
                onChange={(e) =>
                  setForm({ ...form, costPrice: Number(e.target.value) })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-stock">Stock on hand</Label>
                <Input
                  id="item-stock"
                  type="number"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({ ...form, stock: Number(e.target.value) })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-threshold">Low stock threshold</Label>
                <Input
                  id="item-threshold"
                  type="number"
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    setForm({ ...form, lowStockThreshold: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={saveItem}>Save item</Button>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}