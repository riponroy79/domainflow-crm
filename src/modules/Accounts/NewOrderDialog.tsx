import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableAccountPicker } from "./SearchableAccountPicker";
import { Account, Workflow, Order, User } from "@/types";
import { Check, ChevronsUpDown, Search, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface NewOrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  workflows: Workflow[];
  availableServices: string[];
  preselectedAccountId?: string;
  existingOrder?: Order | null;
  onCreateOrder: (order: Partial<Order>) => void;
  onUpdateOrder?: (order: Order) => void;
  branding?: any;
  users?: User[];
}

function SearchableWorkflowPicker({
  value,
  onChange,
  workflows,
}: {
  value: string;
  onChange: (v: string) => void;
  workflows: Workflow[];
}) {
  const [open, setOpen] = useState(false);
  const selectedWorkflow = workflows.find((w) => w.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left px-4 h-11 border-slate-200"
        >
          {selectedWorkflow ? selectedWorkflow.name : "Select Workflow Case..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search workflow case..." />
          <CommandList>
            <CommandEmpty>No workflow case found.</CommandEmpty>
            <CommandGroup>
              {workflows.map((workflow) => (
                <CommandItem
                  key={workflow.id}
                  value={workflow.name}
                  onSelect={() => {
                    onChange(workflow.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === workflow.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {workflow.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function SearchableSalesPersonPicker({
  value,
  onChange,
  users,
}: {
  value: string;
  onChange: (v: string) => void;
  users: User[];
}) {
  const [open, setOpen] = useState(false);
  const selectedUser = users.find((u) => u.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left px-4 h-11 border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          {selectedUser ? selectedUser.name : "Select Sales Person..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200 bg-white"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search sales person..." />
          <CommandList>
            <CommandEmpty>No sales person found.</CommandEmpty>
            <CommandGroup>
              {users.map((user) => (
                <CommandItem
                  key={user.id}
                  value={user.name}
                  onSelect={() => {
                    onChange(user.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === user.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {user.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function MultiSelectServices({
  value,
  onChange,
  availableServices,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  availableServices: string[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left px-4 h-auto min-h-11 border-slate-200 py-2"
        >
          <div className="flex flex-wrap gap-1">
            {value.length > 0 ? (
              value.map((service) => (
                <div
                  key={service}
                  className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs border border-indigo-100 flex items-center gap-1"
                >
                  {service}
                  <XCircle
                    size={12}
                    className="cursor-pointer hover:text-indigo-900"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(value.filter((v) => v !== service));
                    }}
                  />
                </div>
              ))
            ) : (
              <span className="text-slate-500">Select services...</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search services..." />
          <CommandList>
            <CommandEmpty>No services found.</CommandEmpty>
            <CommandGroup>
              {availableServices.map((service) => (
                <CommandItem
                  key={service}
                  value={service}
                  onSelect={() => {
                    if (value.includes(service)) {
                      onChange(value.filter((v) => v !== service));
                    } else {
                      onChange([...value, service]);
                    }
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value.includes(service) ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {service}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function NewOrderDialog({
  isOpen,
  onClose,
  accounts,
  workflows,
  availableServices,
  preselectedAccountId,
  existingOrder,
  onCreateOrder,
  onUpdateOrder,
  branding,
  users = [],
}: NewOrderDialogProps) {
  const getCurrencySymbol = (currency: string, customSymbol?: string) => {
    if (customSymbol) return customSymbol;
    switch (currency) {
      case "GBP":
        return "£";
      case "USD":
        return "$";
      case "EUR":
        return "€";
      case "AUD":
        return "A$";
      case "CAD":
        return "C$";
      default:
        return "£";
    }
  };

  const currentCurrencySymbol = getCurrencySymbol(
    branding?.defaultCurrency || "GBP",
    branding?.currencySymbol,
  );

  const [accountId, setAccountId] = useState("");
  const [orderType, setOrderType] = useState<"New Order" | "Renewal Order">(
    "New Order",
  );
  const [orderValue, setOrderValue] = useState("");
  const [workflowId, setWorkflowId] = useState("");
  const [comment, setComment] = useState("");
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [services, setServices] = useState<string[]>([]);
  const [salesPersonId, setSalesPersonId] = useState("");

  useEffect(() => {
    if (existingOrder) {
      setAccountId(existingOrder.accountId);
      setOrderType(existingOrder.orderType);
      setOrderValue(existingOrder.orderValue.toString());
      setWorkflowId(existingOrder.workflowId || "");
      setComment(existingOrder.comment || "");
      setOrderDate(existingOrder.orderDate.split("T")[0]);
      setServices(existingOrder.services || []);
      setSalesPersonId(existingOrder.salesPersonId || "");
    } else if (preselectedAccountId) {
      setAccountId(preselectedAccountId);
      setOrderType("New Order");
      setOrderValue("");
      setWorkflowId("");
      setComment("");
      setOrderDate(new Date().toISOString().split("T")[0]);
      
      const selectedAcc = accounts.find((a) => a.id === preselectedAccountId);
      if (selectedAcc) {
        setServices(selectedAcc.services || []);
        setSalesPersonId(selectedAcc.salesPersonId || "");
      } else {
        setServices([]);
        setSalesPersonId("");
      }
    } else {
      setAccountId("");
      setOrderType("New Order");
      setOrderValue("");
      setWorkflowId("");
      setComment("");
      setOrderDate(new Date().toISOString().split("T")[0]);
      setServices([]);
      setSalesPersonId("");
    }
  }, [existingOrder, preselectedAccountId, isOpen, accounts]);

  const handleAccountChange = (newId: string) => {
    setAccountId(newId);
    if (!existingOrder && newId) {
      const selectedAcc = accounts.find((a) => a.id === newId);
      if (selectedAcc) {
        setServices(selectedAcc.services || []);
        setSalesPersonId(selectedAcc.salesPersonId || "");
      }
    }
  };

  const renewalDate = React.useMemo(() => {
    if (!orderDate) return "";
    const date = new Date(orderDate);
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split("T")[0];
  }, [orderDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId || !orderValue) return;

    if (existingOrder && onUpdateOrder) {
      onUpdateOrder({
        ...existingOrder,
        accountId,
        orderType,
        orderValue: Number(orderValue),
        workflowId: workflowId || undefined,
        comment,
        orderDate,
        renewalDate,
        services,
        salesPersonId: salesPersonId || undefined,
      });
    } else {
      onCreateOrder({
        accountId,
        orderType,
        orderValue: Number(orderValue),
        workflowId: workflowId || undefined,
        comment,
        orderDate,
        renewalDate,
        services,
        salesPersonId: salesPersonId || undefined,
      });
    }

    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {existingOrder ? "Edit Order" : "Add New Order"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Select Account</Label>
            <SearchableAccountPicker
              value={accountId}
              onChange={handleAccountChange}
              accounts={accounts}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Order Date</Label>
              <Input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="h-11 border-slate-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Renewal Date</Label>
              <Input
                type="date"
                value={renewalDate}
                readOnly
                className="h-11 border-slate-200 bg-slate-50 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Order Type</Label>
              <Select
                value={orderType}
                onValueChange={(v: "New Order" | "Renewal Order") =>
                  setOrderType(v)
                }
              >
                <SelectTrigger className="h-11 border-slate-200">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New Order">New Order</SelectItem>
                  <SelectItem value="Renewal Order">Renewal Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Order Value</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium font-sans">
                  {currentCurrencySymbol}
                </span>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={orderValue}
                  onChange={(e) => setOrderValue(e.target.value)}
                  className="h-11 border-slate-200 pl-8"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Services</Label>
              <MultiSelectServices
                value={services}
                onChange={setServices}
                availableServices={availableServices || []}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Sales Person</Label>
              <SearchableSalesPersonPicker
                value={salesPersonId}
                onChange={setSalesPersonId}
                users={users}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">
              Workflow Case (Optional)
            </Label>
            <SearchableWorkflowPicker
              value={workflowId}
              onChange={setWorkflowId}
              workflows={workflows}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Comment</Label>
            <Textarea
              placeholder="Add any additional details..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="resize-none border-slate-200 h-24"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button variant="ghost" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
              disabled={!accountId || !orderValue}
            >
              {existingOrder
                ? "Modify Order"
                : workflowId
                  ? "Create Order & Trigger Workflow"
                  : "Create Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
