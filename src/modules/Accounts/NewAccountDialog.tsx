import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Account, AccountStatus, User } from "@/types";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SearchableSalesPersonPicker } from "../Pipeline/SearchableSalesPersonPicker";

interface NewAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedAccount: Account | null;
  newAccountForm: Partial<Account>;
  setNewAccountForm: (account: Partial<Account>) => void;
  availableStatuses: AccountStatus[];
  availableServices: string[];
  onSave: () => void;
  generateAccountId: () => string;
  users: User[];
}

export function NewAccountDialog({
  isOpen,
  onOpenChange,
  selectedAccount,
  newAccountForm,
  setNewAccountForm,
  availableStatuses,
  availableServices,
  onSave,
  generateAccountId,
  users,
}: NewAccountDialogProps) {
  const [servicesOpen, setServicesOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedAccount ? "Edit Account" : "Register New Account"}
          </DialogTitle>
          <DialogDescription>
            {selectedAccount
              ? "Update the company information for this active client account."
              : "Set up a new client relationship profile in the centralized ledger."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Client Name / Company</Label>
              <Input
                placeholder="e.g. Acme Industries Ltd"
                value={newAccountForm.name}
                onChange={(e) =>
                  setNewAccountForm({ ...newAccountForm, name: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Account Reference ID</Label>
              <div className="flex gap-2">
                <Input
                  className="flex-1 font-mono uppercase"
                  placeholder="ACME-001"
                  value={newAccountForm.accountId}
                  readOnly
                />
                {!selectedAccount && (
                   <Button variant="outline" size="icon" onClick={() => setNewAccountForm({...newAccountForm, accountId: generateAccountId()})}>
                     <Plus size={16} />
                   </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="grid gap-2">
               <Label>Current Relationship Status</Label>
               <select
                 className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                 value={newAccountForm.status}
                 onChange={(e) => setNewAccountForm({ ...newAccountForm, status: e.target.value as AccountStatus })}
               >
                 {availableStatuses.map(s => (
                   <option key={s} value={s}>{s}</option>
                 ))}
               </select>
             </div>
             <div className="grid gap-2">
               <Label>Contact Email</Label>
               <Input
                 type="email"
                 placeholder="billing@acme.com"
                 value={newAccountForm.contactEmail}
                 onChange={(e) => setNewAccountForm({ ...newAccountForm, contactEmail: e.target.value })}
               />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2 relative">
              <Label>Provisioned Services</Label>
              <Popover open={servicesOpen} onOpenChange={setServicesOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-between font-normal text-left px-3 h-10 border-slate-200"
                  >
                    <span className="truncate">
                      {newAccountForm.services && newAccountForm.services.length > 0
                        ? newAccountForm.services.join(", ")
                        : "Select Services..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[200px] p-2 bg-white border border-slate-200 rounded-lg shadow-lg z-50">
                  <div className="space-y-1 max-h-[200px] overflow-y-auto">
                    {availableServices.map((service) => {
                      const isChecked = newAccountForm.services?.includes(service) || false;
                      return (
                        <label
                          key={service}
                          className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const current = newAccountForm.services || [];
                              if (isChecked) {
                                setNewAccountForm({
                                  ...newAccountForm,
                                  services: current.filter((s) => s !== service),
                                });
                              } else {
                                setNewAccountForm({
                                  ...newAccountForm,
                                  services: [...current, service],
                                });
                              }
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 w-4 h-4 cursor-pointer"
                          />
                          <span className="capitalize">{service}</span>
                        </label>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid gap-2">
              <Label>Sales Person</Label>
              <SearchableSalesPersonPicker
                value={newAccountForm.salesPersonId || ""}
                onChange={(val) => setNewAccountForm({ ...newAccountForm, salesPersonId: val })}
                users={users}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Discard
          </Button>
          <Button className="bg-indigo-600" onClick={onSave}>
             {selectedAccount ? "Update Metadata" : "Initialize Account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
