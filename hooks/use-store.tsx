"use client"

import * as React from "react"

import {
  initialCustomers,
  initialOrders,
  initialItems,
  initialTransactions,
} from "@/app/dashboard/mock-data"
import type {
  Customer,
  Order,
  OrderItem,
  OrderStatus,
  Item,
  Transaction,
} from "@/types"

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function nextOrderId(): string {
  return `SH-${1001 + Math.floor(Math.random() * 9000)}`
}

type Store = {
  items: Item[]
  customers: Customer[]
  orders: Order[]
  transactions: Transaction[]

  addItem: (item: Omit<Item, "id">) => void
  updateItem: (item: Item) => void
  deleteItem: (id: string) => void
  adjustStock: (itemId: string, delta: number) => void

  addCustomer: (customer: Omit<Customer, "id" | "createdAt">) => string
  updateCustomer: (customer: Customer) => void

  createOrder: (input: {
    customerId: string
    items: OrderItem[]
    receivedAmount: number
    note?: string
  }) => Order | null

  markOrderPaid: (orderId: string) => void
  recordPayment: (customerId: string, amount: number, description?: string) => void
}

const StoreContext = React.createContext<Store | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Item[]>(initialItems)
  const [customers, setCustomers] = React.useState<Customer[]>(initialCustomers)
  const [orders, setOrders] = React.useState<Order[]>(initialOrders)
  const [transactions, setTransactions] =
    React.useState<Transaction[]>(initialTransactions)

  const addItem = React.useCallback((item: Omit<Item, "id">) => {
    setItems((prev) => [...prev, { ...item, id: uid("p") }])
  }, [])

  const updateItem = React.useCallback((item: Item) => {
    setItems((prev) => prev.map((p) => (p.id === item.id ? item : p)))
  }, [])

  const deleteItem = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const adjustStock = React.useCallback((itemId: string, delta: number) => {
    setItems((prev) =>
      prev.map((p) =>
        p.id === itemId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    )
  }, [])

  const addCustomer = React.useCallback((customer: Omit<Customer, "id" | "createdAt">) => {
    const id = uid("c")
    setCustomers((prev) => [
      ...prev,
      { ...customer, id, createdAt: new Date().toISOString() },
    ])
    return id
  }, [])

  const updateCustomer = React.useCallback((customer: Customer) => {
    setCustomers((prev) => prev.map((c) => (c.id === customer.id ? customer : c)))
  }, [])

  const createOrder = React.useCallback(
    (input: {
      customerId: string
      items: OrderItem[]
      receivedAmount: number
      note?: string
    }): Order | null => {
      if (input.items.length === 0 || !input.customerId) return null

      const subtotal = input.items.reduce(
        (sum, item) => sum + item.qty * item.unitPrice,
        0
      )
      const received = Math.min(Math.max(0, input.receivedAmount), subtotal)
      const status: OrderStatus = received >= subtotal ? "paid" : "partial"
      const order: Order = {
        id: nextOrderId(),
        customerId: input.customerId,
        items: input.items,
        subtotal,
        total: subtotal,
        receivedAmount: received,
        status,
        createdAt: new Date().toISOString(),
        note: input.note,
      }

      setOrders((prev) => [order, ...prev])
      if (received > 0) {
        setTransactions((prev) => [
          {
            id: uid("t"),
            customerId: input.customerId,
            type: "order",
            orderId: order.id,
            amount: received,
            createdAt: order.createdAt,
          },
          ...prev,
        ])
      }
      setItems((prev) =>
        prev.map((item) => {
          const line = input.items.find((i) => i.itemId === item.id)
          return line
            ? { ...item, stock: Math.max(0, item.stock - line.qty) }
            : item
        })
      )
      return order
    },
    []
  )

  const markOrderPaid = React.useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.id === orderId)
      if (!order || order.status === "paid") return
      const remaining = Math.max(0, order.total - order.receivedAmount)
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "paid" } : o))
      )
      if (remaining > 0) {
        setTransactions((prev) => [
          {
            id: uid("t"),
            customerId: order.customerId,
            type: "payment",
            orderId: order.id,
            amount: remaining,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ])
      }
    },
    [orders]
  )

  const recordPayment = React.useCallback(
    (customerId: string, amount: number, description?: string) => {
      if (amount <= 0) return
      setTransactions((prev) => [
        {
          id: uid("t"),
          customerId,
          type: "payment",
          amount,
          description,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ])
    },
    []
  )

  const value = React.useMemo<Store>(
    () => ({
      items,
      customers,
      orders,
      transactions,
      addItem,
      updateItem,
      deleteItem,
      adjustStock,
      addCustomer,
      updateCustomer,
      createOrder,
      markOrderPaid,
      recordPayment,
    }),
    [
      items,
      customers,
      orders,
      transactions,
      addItem,
      updateItem,
      deleteItem,
      adjustStock,
      addCustomer,
      updateCustomer,
      createOrder,
      markOrderPaid,
      recordPayment,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = React.useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within a StoreProvider")
  return ctx
}

export function useCustomerBalance(customerId: string): number {
  const { orders, transactions } = useStore()
  return React.useMemo(() => {
    const unpaid = orders
      .filter((o) => o.customerId === customerId)
      .reduce((sum, o) => sum + Math.max(0, o.total - o.receivedAmount), 0)
    const payments = transactions
      .filter((t) => t.customerId === customerId && t.type === "payment")
      .reduce((sum, t) => sum + t.amount, 0)
    return unpaid - payments
  }, [orders, transactions, customerId])
}

export function useCustomerStats(customerId: string) {
  const { orders, transactions } = useStore()
  return React.useMemo(() => {
    const customerOrders = orders.filter((o) => o.customerId === customerId)
    const totalSpent = customerOrders.reduce((sum, o) => sum + o.total, 0)
    const received = customerOrders.reduce(
      (sum, o) => sum + o.receivedAmount,
      0
    )
    const paid = transactions
      .filter((t) => t.customerId === customerId && t.type === "payment")
      .reduce((sum, t) => sum + t.amount, 0)
    return {
      orderCount: customerOrders.length,
      totalSpent,
      paid: received + paid,
      balance: totalSpent - received - paid,
    }
  }, [orders, transactions, customerId])
}

export function itemInStock(item: Item): "in" | "low" | "out" {
  if (item.stock <= 0) return "out"
  if (item.stock <= item.lowStockThreshold) return "low"
  return "in"
}