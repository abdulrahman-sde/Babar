"use client";

import * as React from "react";

import { PageHeader } from "@/components/shared/page-header";
import { RecordPaymentDialog } from "@/components/shared/record-payment-dialog";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/hooks/use-store";
import { formatPKR, formatDateTime } from "@/lib/format";
import type { Transaction } from "@/types";
import {
  Add,
  AlertTriangle,
  Banknote,
  Eye,
  Search,
  Wallet,
} from "reicon-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function PaymentsPage() {
  const { orders, customers, transactions } = useStore();
  const [query, setQuery] = React.useState("");
  const [type, setType] = React.useState<string>("all");
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [detail, setDetail] = React.useState<Transaction | null>(null);

  const customerOf = (customerId: string) =>
    customers.find((c) => c.id === customerId);

  const filtered = transactions.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q === "" ||
      (customerOf(t.customerId)?.name ?? "").toLowerCase().includes(q);
    const matchesType = type === "all" || t.type === type;
    return matchesQuery && matchesType;
  });

  const transactionsSorted = React.useMemo(
    () =>
      [...filtered].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [filtered],
  );

  const totalReceived = transactions.reduce((sum, t) => sum + t.amount, 0);
  const todayReceived = transactions
    .filter(
      (t) => new Date(t.createdAt).toDateString() === new Date().toDateString(),
    )
    .reduce((sum, t) => sum + t.amount, 0);
  const outstanding = orders
    .filter((o) => o.status === "partial")
    .reduce((sum, o) => sum + Math.max(0, o.total - o.receivedAmount), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="Order payments received and payments collected later."
        breadcrumb={["Dashboard", "Payments"]}
        actions={
          <Button onClick={() => setPaymentOpen(true)}>
            <Add />
            Record payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 lg:px-6 @5xl/main:grid-cols-4">
        <StatCard
          label="Total received"
          value={formatPKR(totalReceived)}
          hint="All order and payment amounts"
          icon={<Wallet />}
        />
        <StatCard
          label="Received today"
          value={formatPKR(todayReceived)}
          hint="Your cash for today"
          icon={<Banknote />}
        />
        <StatCard
          label="Money to receive"
          value={formatPKR(outstanding)}
          hint="Remaining on partial payment orders"
          icon={<AlertTriangle />}
        />
      </div>

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 max-w-sm flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by customer..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={type} onValueChange={(v) => setType(v ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="order">Order payments</SelectItem>
              <SelectItem value="payment">Payments received</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactionsSorted.map((t) => {
                  const customer = customerOf(t.customerId);
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="text-muted-foreground">
                        {formatDateTime(t.createdAt)}
                      </TableCell>
                      <TableCell>
                        <a
                          href={`/dashboard/customers/${t.customerId}`}
                          className="font-medium hover:underline"
                        >
                          {customer?.name ?? "Unknown"}
                        </a>
                      </TableCell>
                      <TableCell>
                        {t.type === "order" ? (
                          <Badge variant="secondary">Order payment</Badge>
                        ) : (
                          <Badge variant="outline">Payment received</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {t.orderId ?? "—"}
                      </TableCell>
                      <TableCell className="font-medium tabular-nums text-right">
                        {formatPKR(t.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label="View payment details"
                          onClick={() => setDetail(t)}
                        >
                          <Eye />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {transactionsSorted.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No payments match.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <RecordPaymentDialog open={paymentOpen} onOpenChange={setPaymentOpen} />

      <Dialog
        open={detail !== null}
        onOpenChange={(open) => !open && setDetail(null)}
      >
        <DialogContent>
          <DialogHeader className="p-4">
            <DialogTitle>Payment details</DialogTitle>
            <DialogDescription>Full record of this payment.</DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="flex flex-col gap-3 p-4 -mt-4">
              <DetailRow
                label="Customer"
                value={customerOf(detail.customerId)?.name ?? "Unknown"}
              />
              <DetailRow
                label="Type"
                value={
                  detail.type === "order" ? "Order payment" : "Payment received"
                }
              />
              <DetailRow label="Order" value={detail.orderId ?? "—"} />
              <DetailRow
                label="Date"
                value={formatDateTime(detail.createdAt)}
              />
              <DetailRow
                label="Description"
                value={detail.description ?? "—"}
              />
              <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold tabular-nums text-primary">
                  {formatPKR(detail.amount)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
