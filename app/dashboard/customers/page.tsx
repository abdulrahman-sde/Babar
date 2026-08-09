"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/components/shared/page-header";
import { RecordPaymentDialog } from "@/components/shared/record-payment-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useStore, useCustomerStats } from "@/hooks/use-store";
import { formatPKR, formatDate } from "@/lib/format";
import { Add, Banknote, Search, Users } from "reicon-react";
import { toast } from "sonner";

export default function CustomersPage() {
  const { customers, addCustomer } = useStore();
  const [query, setQuery] = React.useState("");
  const [customerOpen, setCustomerOpen] = React.useState(false);
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [paymentCustomerId, setPaymentCustomerId] = React.useState("");
  const [form, setForm] = React.useState({
    name: "",
    phone: "",
    shopName: "",
    address: "",
  });

  const filteredCustomers = customers.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      q === "" ||
      c.name.toLowerCase().includes(q) ||
      (c.shopName ?? "").toLowerCase().includes(q) ||
      c.phone.includes(q)
    );
  });

  const saveCustomer = () => {
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }
    addCustomer(form);
    setForm({ name: "", phone: "", shopName: "", address: "" });
    setCustomerOpen(false);
    toast.success("Customer added");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Customers"
        description="Wholesale customers you sell to."
        breadcrumb={["Dashboard", "Customers"]}
        actions={
          <Button onClick={() => setCustomerOpen(true)}>
            <Add />
            Add customer
          </Button>
        }
      />

      <div className="px-4 lg:px-6">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, shop or phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Tabs defaultValue="customers" className="px-4 lg:px-6">
        <TabsList>
          <TabsTrigger value="customers">
            <Users />
            Customers ({customers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="mt-4">
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Shop</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Total spent</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Added</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <CustomerRow
                      key={customer.id}
                      customerId={customer.id}
                      onRecordPayment={() => {
                        setPaymentCustomerId(customer.id);
                        setPaymentOpen(true);
                      }}
                    />
                  ))}
                  {filteredCustomers.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No customers found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Drawer
        swipeDirection="right"
        open={customerOpen}
        onOpenChange={setCustomerOpen}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Add wholesale customer</DrawerTitle>
            <DrawerDescription>
              Bulk customers are added manually from here.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cust-name">Full name</Label>
              <Input
                id="cust-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ali Raza"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cust-phone">Phone</Label>
              <Input
                id="cust-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 1234567"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cust-shop">Shop name (optional)</Label>
              <Input
                id="cust-shop"
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                placeholder="Raza Mobile Repair"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cust-address">Address (optional)</Label>
              <Input
                id="cust-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Saddar, Karachi"
              />
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={saveCustomer}>Add customer</Button>
            <Button variant="outline" onClick={() => setCustomerOpen(false)}>
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function CustomerRow({
  customerId,
  onRecordPayment,
}: {
  customerId: string;
  onRecordPayment: () => void;
}) {
  const { customers } = useStore();
  const router = useRouter();
  const customer = customers.find((c) => c.id === customerId);
  const stats = useCustomerStats(customerId);
  if (!customer) return null;

  return (
    <TableRow
      className="cursor-pointer hover:bg-muted/50"
      onClick={() => router.push(`/dashboard/customers/${customerId}`)}
    >
      <TableCell className="font-medium">{customer.name}</TableCell>
      <TableCell className="text-muted-foreground">
        {customer.shopName ?? "—"}
      </TableCell>
      <TableCell className="text-muted-foreground">{customer.phone}</TableCell>
      <TableCell className="tabular-nums">{stats.orderCount}</TableCell>
      <TableCell className="font-medium tabular-nums">
        {formatPKR(stats.totalSpent)}
      </TableCell>
      <TableCell>
        <span
          className={
            stats.balance > 0
              ? "font-medium text-primary"
              : "text-muted-foreground"
          }
        >
          {stats.balance > 0
            ? formatPKR(stats.balance)
            : stats.balance < 0
              ? `${formatPKR(-stats.balance)} advance`
              : formatPKR(0)}
        </span>
      </TableCell>
      <TableCell className="text-muted-foreground">
        {formatDate(customer.createdAt)}
      </TableCell>
      <TableCell className="text-right">
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            onRecordPayment();
          }}
        >
          <Banknote />
          Record payment
        </Button>
      </TableCell>
    </TableRow>
  );
}
