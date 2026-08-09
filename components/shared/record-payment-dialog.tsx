"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore, useCustomerBalance } from "@/hooks/use-store";
import { formatPKR } from "@/lib/format";
import { toast } from "sonner";

export function RecordPaymentDialog({
  open,
  onOpenChange,
  customerId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId?: string;
}) {
  const { customers, recordPayment } = useStore();
  const [selectedCustomerId, setSelectedCustomerId] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [description, setDescription] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setSelectedCustomerId(customerId ?? customers[0]?.id ?? "");
    setAmount("");
    setDescription("");
  }, [open, customerId, customers]);

  const balance = useCustomerBalance(selectedCustomerId);
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const submit = () => {
    if (!selectedCustomerId) {
      toast.error("Select a customer");
      return;
    }
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    recordPayment(selectedCustomerId, value, description.trim() || undefined);
    toast.success("Payment recorded");
    setAmount("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="p-4">
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            {selectedCustomer
              ? balance > 0
                ? `Payment from ${selectedCustomer.name}. Outstanding: ${formatPKR(balance)}`
                : `Payment from ${selectedCustomer.name}. Customer has ${formatPKR(-balance)} in advance.`
              : "Payment received from a customer against their balance."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col -mt-4 gap-4 p-4">
          {!customerId && (
            <div className="flex flex-col gap-2">
              <Label>Customer</Label>
              <Select
                value={selectedCustomerId}
                onValueChange={(v) => setSelectedCustomerId(v ?? "")}
              >
                <SelectTrigger>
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
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="pay-amount">Payment received (PKR)</Label>
            <Input
              id="pay-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pay-description">Description (optional)</Label>
            <Input
              id="pay-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Advance for next order"
            />
          </div>
        </div>
        <DialogFooter className="p-4 pt-0">
          <Button onClick={submit}>Record payment</Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
