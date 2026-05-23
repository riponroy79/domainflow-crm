import React, { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Deal, Account, DealStage } from "@/types";

export interface NewOrderDialogFromPipelineProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDeal: Deal | null;
  newDealForm: Partial<Deal> | any;
  setNewDealForm: (deal: Partial<Deal> | any) => void;
  accounts: Account[];
  availableDealStages: DealStage[];
  onSave: () => void;
  users?: { id: string; name: string; role?: string; email?: string }[];
  branding?: any;
  pipelineSettings?: any;
}

export function PipelineOrderDialog({
  isOpen,
  onOpenChange,
  selectedDeal,
  newDealForm,
  setNewDealForm,
  accounts,
  availableDealStages,
  onSave,
  users = [],
  branding,
  pipelineSettings,
}: NewOrderDialogFromPipelineProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [salesPersonOpen, setSalesPersonOpen] = useState(false);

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
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] h-fit max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedDeal ? "Edit Deal" : "Create New Deal"}
          </DialogTitle>
          <DialogDescription>
            {selectedDeal
              ? "Update the details for this existing deal."
              : "Register a fresh deal in the pipeline."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 grid-cols-1 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>Deal Title</Label>
            <Input
              placeholder="e.g. Enterprise SEO Q3"
              value={newDealForm.title || ""}
              onChange={(e) =>
                setNewDealForm({ ...newDealForm, title: e.target.value })
              }
            />
          </div>

          {newDealForm.stage === (pipelineSettings?.wonStage ?? "Closed Won") && (
            <div className="grid gap-2">
              <Label>Link to Account</Label>
              <Popover open={accountOpen} onOpenChange={setAccountOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between font-normal",
                      !newDealForm.accountId && "text-muted-foreground",
                    )}
                  >
                    {newDealForm.accountId
                      ? accounts.find((acc) => acc.id === newDealForm.accountId)
                          ?.name || "Select account..."
                      : "Select account..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                  <Command>
                    <CommandInput placeholder="Search account..." />
                    <CommandList>
                      <CommandEmpty>No account found.</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          value="none"
                          onSelect={() => {
                            setNewDealForm({ ...newDealForm, accountId: "" });
                            setAccountOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              !newDealForm.accountId
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                          No Account
                        </CommandItem>
                        {accounts.map((acc) => (
                          <CommandItem
                            key={acc.id}
                            value={acc.name}
                            onSelect={() => {
                              setNewDealForm({
                                ...newDealForm,
                                accountId: acc.id,
                              });
                              setAccountOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                newDealForm.accountId === acc.id
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                            {acc.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="grid gap-2">
            <Label>Deal Value</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                {currentCurrencySymbol}
              </span>
              <Input
                type="number"
                placeholder="0.00"
                className="pl-8"
                value={newDealForm.value || ""}
                onChange={(e) =>
                  setNewDealForm({ ...newDealForm, value: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Pipeline Stage</Label>
            <Select
              value={newDealForm.stage || availableDealStages[0]}
              onValueChange={(v) =>
                setNewDealForm({ ...newDealForm, stage: v })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableDealStages.map((stage) => (
                  <SelectItem key={stage} value={stage}>
                    {stage}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Company Name</Label>
            <Input
              placeholder="e.g. Acme Corp"
              value={newDealForm.company || newDealForm.companyName || ""}
              onChange={(e) =>
                setNewDealForm({
                  ...newDealForm,
                  company: e.target.value,
                  companyName: e.target.value,
                })
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Sales Person</Label>
            <Popover open={salesPersonOpen} onOpenChange={setSalesPersonOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "w-full justify-between font-normal",
                    !newDealForm.salesPersonId && "text-muted-foreground",
                  )}
                >
                  {newDealForm.salesPersonId
                    ? users.find(
                        (user) => user.id === newDealForm.salesPersonId,
                      )?.name || "Unassigned"
                    : "Unassigned"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                <Command>
                  <CommandInput placeholder="Search sales person..." />
                  <CommandList>
                    <CommandEmpty>No sales person found.</CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        value="unassigned"
                        onSelect={() => {
                          setNewDealForm({ ...newDealForm, salesPersonId: "" });
                          setSalesPersonOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            !newDealForm.salesPersonId
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                        Unassigned
                      </CommandItem>
                      {users
                        .filter((u) => u.role !== "Client")
                        .map((user) => (
                          <CommandItem
                            key={user.id}
                            value={user.name}
                            onSelect={() => {
                              setNewDealForm({
                                ...newDealForm,
                                salesPersonId: user.id,
                              });
                              setSalesPersonOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                newDealForm.salesPersonId === user.id
                                  ? "opacity-100"
                                  : "opacity-0",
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
          </div>

          <div className="grid gap-2">
            <Label>Contact Person Name</Label>
            <Input
              placeholder="e.g. John Doe"
              value={newDealForm.contactName || ""}
              onChange={(e) =>
                setNewDealForm({ ...newDealForm, contactName: e.target.value })
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Contact Email</Label>
            <Input
              type="email"
              placeholder="john@example.com"
              value={newDealForm.contactEmail || ""}
              onChange={(e) =>
                setNewDealForm({ ...newDealForm, contactEmail: e.target.value })
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Contact Phone Number</Label>
            <Input
              placeholder="+1234567890"
              value={newDealForm.contactPhone || ""}
              onChange={(e) =>
                setNewDealForm({ ...newDealForm, contactPhone: e.target.value })
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-indigo-600"
            onClick={onSave}
            disabled={!newDealForm.title}
          >
            {selectedDeal ? "Update Deal" : "Create Deal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
