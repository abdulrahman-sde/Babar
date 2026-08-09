export type ItemCategory =
  | "LCD / Display"
  | "Battery"
  | "Camera"
  | "Charging Port"
  | "Back Glass"
  | "Flex / Ribbon"
  | "IC / Chip"
  | "Audio"
  | "Other"

export interface Item {
  id: string
  name: string
  brand: string
  model: string
  category: ItemCategory
  costPrice: number
  salePrice: number
  stock: number
  lowStockThreshold: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  shopName?: string
  address?: string
  notes?: string
  createdAt: string
}

export type OrderStatus = "paid" | "partial"

export interface OrderItem {
  itemId: string
  name: string
  qty: number
  unitPrice: number
}

export interface Order {
  id: string
  customerId: string
  items: OrderItem[]
  subtotal: number
  total: number
  receivedAmount: number
  status: OrderStatus
  createdAt: string
  note?: string
}

export interface Transaction {
  id: string
  customerId: string
  type: "order" | "payment"
  orderId?: string
  amount: number
  createdAt: string
  note?: string
  description?: string
}
