import React, { useState } from "react";
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  XCircle,
  Settings,
} from "lucide-react";
import { Account, DomainAsset, Contact, WorkflowRequest, BrandingSettings, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { cn, getCurrencySymbol } from "@/lib/utils";
import { SearchableAccountPicker } from "./SearchableAccountPicker";
import { NewOrderDialog } from "./NewOrderDialog";
import { Workflow, Order } from "@/types";

interface AccountsViewProps {
  accounts: Account[];
  domains: DomainAsset[];
  contacts: Contact[];
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
  accountIdSettings: any;
  setAccountIdSettings: React.Dispatch<React.SetStateAction<any>>;
  orderIdSettings: any;
  setOrderIdSettings: React.Dispatch<React.SetStateAction<any>>;
  onAccountClick: (account: Account) => void;
  onAddAccount: () => void;
  onEditAccount: (account: Account) => void;
  onDeleteAccount: (account: Account) => void;
  availableServices: string[];
  availableStatuses: string[];
  setAvailableServices: React.Dispatch<React.SetStateAction<string[]>>;
  setAvailableStatuses: React.Dispatch<React.SetStateAction<string[]>>;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
  workflowRequests: WorkflowRequest[];
  isAddContactOpen: boolean;
  setIsAddContactOpen: (open: boolean) => void;
  newContactForm: Partial<Contact>;
  setNewContactForm: (form: Partial<Contact>) => void;
  selectedContactForDetail: Contact | null;
  setSelectedContactForDetail: (contact: Contact | null) => void;
  isContactDetailOpen: boolean;
  setIsContactDetailOpen: (open: boolean) => void;
  branding: BrandingSettings;
  workflows: Workflow[];
  onCreateOrder: (order: Partial<Order>) => void;
  currentUser?: User | null;
  hasPermission?: (perm: string) => boolean;
}

export function AccountsView({
  accounts,
  domains,
  contacts,
  setContacts,
  accountIdSettings,
  setAccountIdSettings,
  orderIdSettings,
  setOrderIdSettings,
  onAccountClick,
  onAddAccount,
  onEditAccount,
  onDeleteAccount,
  availableServices,
  availableStatuses,
  setAvailableServices,
  setAvailableStatuses,
  confirmAction,
  workflowRequests,
  isAddContactOpen,
  setIsAddContactOpen,
  newContactForm,
  setNewContactForm,
  selectedContactForDetail,
  setSelectedContactForDetail,
  isContactDetailOpen,
  setIsContactDetailOpen,
  branding,
  workflows = [],
  onCreateOrder,
  currentUser,
  hasPermission,
}: AccountsViewProps) {
  const checkPerm = (perm: string): boolean => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermission) return hasPermission(perm);
    return true; // Fallback
  };

  const [newService, setNewService] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = useState(false);
  const [accountSearchQuery, setAccountSearchQuery] = useState("");
  const [contactSearchQuery, setContactSearchQuery] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const addService = () => {
    if (newService && !availableServices.includes(newService)) {
      setAvailableServices([...availableServices, newService]);
      setNewService("");
    }
  };

  const addStatus = () => {
    if (newStatus && !availableStatuses.includes(newStatus)) {
      setAvailableStatuses([...availableStatuses, newStatus]);
      setNewStatus("");
    }
  };

  const removeService = (service: string) => {
    confirmAction(
      "Remove Service",
      `Are you sure you want to remove the service "${service}"?`,
      () => {
        setAvailableServices(availableServices.filter((s) => s !== service));
      },
    );
  };

  const removeStatus = (status: string) => {
    confirmAction(
      "Remove Status",
      `Are you sure you want to remove the status "${status}"?`,
      () => {
        setAvailableStatuses(availableStatuses.filter((s) => s !== status));
      },
    );
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="list" className="w-full">
        <div className="flex justify-between items-center border-b mb-6 flex-wrap gap-2 bg-transparent">
          <TabsList className="border-0 rounded-none bg-transparent h-auto p-0 flex-wrap flex">
            <TabsTrigger
              value="list"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
            >
              Accounts
            </TabsTrigger>
            <TabsTrigger
              value="contacts"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
            >
              Contacts
            </TabsTrigger>
          </TabsList>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2 border-slate-200"
          >
            <Settings size={16} /> Services & Status Settings
          </Button>
        </div>

        <TabsContent value="list">
          <Card className="border-none shadow-none mb-4 dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <div className="flex justify-between items-center p-4 border-b dark:border-slate-800">
              <Input
                placeholder="Search accounts..."
                value={accountSearchQuery}
                onChange={(e) => setAccountSearchQuery(e.target.value)}
                className="max-w-md"
              />
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    window.alert("Sample CSV download started (mock)")
                  }
                >
                  Sample CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.alert("Bulk Import opened (mock)")}
                >
                  Bulk Import
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.alert("Bulk Export initialized (mock)")}
                >
                  Export
                </Button>
                {checkPerm("accounts:create") && (
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700"
                    onClick={onAddAccount}
                  >
                    <Plus size={16} className="mr-2" /> Add Account
                  </Button>
                )}
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent dark:border-slate-800">
                  <TableHead className="w-[80px]">Account ID</TableHead>
                  <TableHead className="w-[200px]">Account</TableHead>
                  <TableHead>Services</TableHead>
                  <TableHead>Total Spent ({getCurrencySymbol(branding?.defaultCurrency || "GBP", branding?.currencySymbol)})</TableHead>
                  <TableHead>Last Contacted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts
                  .filter(
                    (a) =>
                      a.name
                        .toLowerCase()
                        .includes(accountSearchQuery.toLowerCase()) ||
                      a.accountId
                        ?.toLowerCase()
                        .includes(accountSearchQuery.toLowerCase()),
                  )
                  .map((account) => (
                    <TableRow
                      key={account.id}
                      className="cursor-pointer hover:bg-slate-50/50"
                    >
                      <TableCell
                        className="font-mono text-xs text-slate-500"
                        onClick={() => onAccountClick(account)}
                      >
                        {account.accountId}
                      </TableCell>
                      <TableCell
                        className="font-medium"
                        onClick={() => onAccountClick(account)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                            {account.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </div>
                          <div>
                            <p>{account.name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell onClick={() => onAccountClick(account)}>
                        <div className="flex gap-1 flex-wrap">
                          {account.services.map((s) => (
                            <Badge
                              key={s}
                              variant="outline"
                              className="text-[10px] px-1.5 py-0"
                            >
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell
                        className="font-bold"
                        onClick={() => onAccountClick(account)}
                      >
                        {getCurrencySymbol(branding?.defaultCurrency || "GBP", branding?.currencySymbol)}{account.totalSpent.toLocaleString()}
                      </TableCell>
                      <TableCell onClick={() => onAccountClick(account)}>
                        {account.lastContacted}
                      </TableCell>
                      <TableCell onClick={() => onAccountClick(account)}>
                        <Badge
                          className={cn(
                            "border-none hover:opacity-80 transition-all px-3 py-1",
                            ["Active"].includes(account?.status)
                              ? "bg-emerald-50 text-emerald-700"
                              : ["Suspended"].includes(account?.status)
                                ? "bg-amber-50 text-amber-700"
                                : ["Transfer Away", "Expired"].includes(
                                      account?.status,
                                    )
                                  ? "bg-red-50 text-red-700"
                                  : "bg-slate-50 text-slate-700",
                          )}
                        >
                          {account.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {(checkPerm("accounts:edit") || checkPerm("accounts:delete")) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical size={16} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                              {checkPerm("accounts:edit") && (
                                <DropdownMenuItem
                                  onClick={() => onEditAccount(account)}
                                  className="cursor-pointer"
                                    >
                                  <Edit size={14} className="mr-2" /> Edit
                                </DropdownMenuItem>
                              )}
                              {checkPerm("accounts:delete") && (
                                <DropdownMenuItem
                                  onClick={() => onDeleteAccount(account)}
                                  className="cursor-pointer text-red-600 focus:text-red-600"
                                >
                                  <Trash2 size={14} className="mr-2" /> Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="contacts">
          <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <div className="flex justify-between items-center p-4 border-b">
              <Input
                placeholder="Search contacts..."
                value={contactSearchQuery}
                onChange={(e) => setContactSearchQuery(e.target.value)}
                className="max-w-md"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    window.alert("Sample CSV download started (mock)")
                  }
                >
                  Sample CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.alert("Bulk Import opened (mock)")}
                >
                  Bulk Import
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.alert("Bulk Export initialized (mock)")}
                >
                  Export
                </Button>
                {checkPerm("accounts:contacts:manage") && (
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700"
                    onClick={() => {
                      setNewContactForm({});
                      setIsAddContactOpen(true);
                    }}
                  >
                    <Plus size={14} className="mr-2" /> Add Contact
                  </Button>
                )}
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account ID</TableHead>
                  <TableHead>Account Name</TableHead>
                  <TableHead>Contact Name</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Office Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts
                  .filter((c) => {
                    const searchStr = contactSearchQuery.toLowerCase();
                    const matchName = `${c.firstName} ${c.lastName}`
                      .toLowerCase()
                      .includes(searchStr);
                    const account = accounts.find((a) => a.id === c.accountId);
                    const matchAccount = account
                      ? account.name.toLowerCase().includes(searchStr) ||
                        account.accountId?.toLowerCase().includes(searchStr)
                      : false;
                    return matchName || matchAccount;
                  })
                  .map((contact) => {
                    const account = accounts.find(
                      (a) => a.id === contact.accountId,
                    );
                    return (
                      <TableRow
                        key={contact.id}
                        className="cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => {
                          setSelectedContactForDetail(contact);
                          setIsContactDetailOpen(true);
                        }}
                      >
                        <TableCell className="text-xs text-slate-500 font-mono">
                          {account?.accountId}
                        </TableCell>
                        <TableCell className="font-medium">
                          {account?.name || "Unknown"}
                        </TableCell>
                        <TableCell className="font-medium">
                          {contact.firstName} {contact.lastName}
                        </TableCell>
                        <TableCell>{contact.jobTitle}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.mobile}</TableCell>
                        <TableCell>{contact.officePhone}</TableCell>
                        <TableCell
                          className="text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {checkPerm("accounts:contacts:manage") && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical size={16} />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={() => {
                                    confirmAction(
                                      "Edit Contact",
                                      "Are you sure you want to edit this contact?",
                                      () => {
                                        setNewContactForm(contact);
                                        setIsAddContactOpen(true);
                                      },
                                    );
                                  }}
                                  className="cursor-pointer"
                                >
                                  <Edit size={14} className="mr-2" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    confirmAction(
                                      "Delete Contact",
                                      "Are you sure you want to delete this contact?",
                                      () => {
                                        setContacts(
                                          contacts.filter(
                                            (c) => c.id !== contact.id,
                                          ),
                                        );
                                      },
                                    );
                                  }}
                                  className="cursor-pointer text-red-600 focus:text-red-600"
                                >
                                  <Trash2 size={14} className="mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </Card>

          {/* Contact Details Dialog */}
          <Dialog
            open={isContactDetailOpen}
            onOpenChange={setIsContactDetailOpen}
          >
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Contact Details</DialogTitle>
                <DialogDescription>
                  Full contact information for{" "}
                  {selectedContactForDetail?.firstName}{" "}
                  {selectedContactForDetail?.lastName}
                </DialogDescription>
              </DialogHeader>
              {selectedContactForDetail && (
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        First Name
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.firstName}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Last Name
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.lastName}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Job Title
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.jobTitle}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Account
                      </p>
                      <p className="font-medium">
                        {accounts.find(
                          (a) => a.id === selectedContactForDetail.accountId,
                        )?.name || "Unknown"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-slate-500 uppercase font-semibold">
                      Email
                    </p>
                    <p className="font-medium">
                      {selectedContactForDetail.email}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Mobile
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.mobile}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Office Phone
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.officePhone}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-t pt-2">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Fax
                      </p>
                      <p className="font-medium">
                        {selectedContactForDetail.fax || "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase font-semibold">
                        Primary Contact
                      </p>
                      <Badge
                        variant={
                          selectedContactForDetail.isPrimary
                            ? "default"
                            : "outline"
                        }
                      >
                        {selectedContactForDetail.isPrimary ? "Yes" : "No"}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-slate-500 uppercase font-semibold">
                      Full Address
                    </p>
                    <p className="text-sm">
                      {selectedContactForDetail.address || "Not specified"}
                    </p>
                  </div>
                  <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-slate-500 uppercase font-semibold">
                      Description / Notes
                    </p>
                    <p className="text-sm bg-slate-50 p-2 rounded border italic">
                      "
                      {selectedContactForDetail.description ||
                        "No additional notes"}
                      "
                    </p>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsContactDetailOpen(false)}
                >
                  Close
                </Button>
                {checkPerm("accounts:contacts:manage") && (
                  <Button
                    className="bg-indigo-600 hover:bg-indigo-750"
                    onClick={() => {
                      setIsContactDetailOpen(false);
                      setNewContactForm(selectedContactForDetail!);
                      setIsAddContactOpen(true);
                    }}
                  >
                    Edit Contact
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-[950px] max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-950">
          <DialogHeader className="border-b pb-4 dark:border-slate-800">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Settings size={22} className="text-indigo-600" /> Services & Status Settings
            </DialogTitle>
            <DialogDescription>
              Configure Account reference and Order ID patterns, brand services, and status keys.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Account ID Generation</CardTitle>
                <CardDescription>
                  Setup how Account IDs are generated.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>ID Prefix</Label>
                  <Input
                    placeholder="ACC"
                    value={accountIdSettings.prefix || ""}
                    onChange={(e) =>
                      setAccountIdSettings({
                        ...accountIdSettings,
                        prefix: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 border p-4 rounded-lg bg-slate-50">
                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Include Date Parts
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="include-year"
                        checked={accountIdSettings.includeYear !== false}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            includeYear: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="include-year">Year (YY)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="include-month"
                        checked={accountIdSettings.includeMonth !== false}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            includeMonth: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="include-month">Month (MM)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="include-date"
                        checked={accountIdSettings.includeDate !== false}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            includeDate: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="include-date">Date (DD)</Label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Separators
                    </Label>
                    <div className="grid gap-2">
                      <Label htmlFor="prefix-separator" className="text-xs">
                        After Prefix
                      </Label>
                      <Input
                        id="prefix-separator"
                        value={accountIdSettings.prefixSeparator || ""}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            prefixSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="date-separator" className="text-xs">
                        After Date
                      </Label>
                      <Input
                        id="date-separator"
                        value={accountIdSettings.dateSeparator || ""}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            dateSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Number Sequence
                    </Label>
                    <div className="grid gap-2">
                      <Label>Zero Padding</Label>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        value={accountIdSettings.zeroCount || 3}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            zeroCount: parseInt(e.target.value) || 3,
                          })
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Next Number</Label>
                      <Input
                        type="number"
                        min="1"
                        value={accountIdSettings.nextNumber}
                        onChange={(e) =>
                          setAccountIdSettings({
                            ...accountIdSettings,
                            nextNumber: parseInt(e.target.value) || 1,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-100 border border-slate-300 rounded-lg mt-4 text-sm font-bold flex items-center justify-between">
                  <span>Live Preview:</span>
                  <span className="text-lg text-indigo-700 tracking-wider">
                    {(() => {
                      const s = accountIdSettings;
                      const now = new Date();
                      let datePart = "";
                      if (s.includeYear !== false)
                        datePart += now.toISOString().substring(2, 4);
                      if (s.includeMonth !== false)
                        datePart += now.toISOString().substring(5, 7);
                      if (s.includeDate !== false)
                        datePart += now.toISOString().substring(8, 10);

                      let res = s.prefix || "";
                      if (res && datePart && s.prefixSeparator)
                        res += s.prefixSeparator;
                      res += datePart;
                      if (res && s.dateSeparator) res += s.dateSeparator;
                      res += String(s.nextNumber).padStart(
                        s.zeroCount || 3,
                        "0",
                      );
                      return res;
                    })()}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Order ID Generation</CardTitle>
                <CardDescription>
                  Setup how Order IDs are generated.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>ID Prefix</Label>
                  <Input
                    placeholder="ORD"
                    value={orderIdSettings.prefix || ""}
                    onChange={(e) =>
                      setOrderIdSettings({
                        ...orderIdSettings,
                        prefix: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 border p-4 rounded-lg bg-slate-50">
                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Include Date Parts
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="order-include-year"
                        checked={orderIdSettings.includeYear !== false}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            includeYear: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="order-include-year">Year (YY)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="order-include-month"
                        checked={orderIdSettings.includeMonth !== false}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            includeMonth: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="order-include-month">Month (MM)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="order-include-date"
                        checked={orderIdSettings.includeDate !== false}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            includeDate: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="order-include-date">Date (DD)</Label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Separators
                    </Label>
                    <div className="grid gap-2">
                      <Label htmlFor="order-prefix-separator" className="text-xs">
                        After Prefix
                      </Label>
                      <Input
                        id="order-prefix-separator"
                        value={orderIdSettings.prefixSeparator || ""}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            prefixSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="order-date-separator" className="text-xs">
                        After Date
                      </Label>
                      <Input
                        id="order-date-separator"
                        value={orderIdSettings.dateSeparator || ""}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            dateSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Number Sequence
                    </Label>
                    <div className="grid gap-2">
                      <Label>Zero Padding</Label>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        value={orderIdSettings.zeroCount || 3}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            zeroCount: parseInt(e.target.value) || 3,
                          })
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Next Number</Label>
                      <Input
                        type="number"
                        min="1"
                        value={orderIdSettings.nextNumber}
                        onChange={(e) =>
                          setOrderIdSettings({
                            ...orderIdSettings,
                            nextNumber: parseInt(e.target.value) || 1,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-100 border border-slate-300 rounded-lg mt-4 text-sm font-bold flex items-center justify-between">
                  <span>Live Preview:</span>
                  <span className="text-lg text-indigo-700 tracking-wider">
                    {(() => {
                      const s = orderIdSettings;
                      const now = new Date();
                      let datePart = "";
                      if (s.includeYear !== false)
                        datePart += now.toISOString().substring(2, 4);
                      if (s.includeMonth !== false)
                        datePart += now.toISOString().substring(5, 7);
                      if (s.includeDate !== false)
                        datePart += now.toISOString().substring(8, 10);

                      let res = s.prefix || "";
                      if (res && datePart && s.prefixSeparator)
                        res += s.prefixSeparator;
                      res += datePart;
                      if (res && s.dateSeparator) res += s.dateSeparator;
                      res += String(s.nextNumber).padStart(
                        s.zeroCount || 3,
                        "0",
                      );
                      return res;
                    })()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Services</CardTitle>
                <CardDescription>
                  Manage available services for accounts.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add new service..."
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addService()}
                  />
                  <Button
                    onClick={addService}
                    size="sm"
                    className="bg-indigo-600"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {availableServices.map((service) => (
                    <Badge
                      key={service}
                      variant="secondary"
                      className="flex items-center gap-1 px-3 py-1 bg-indigo-500/10 text-indigo-500 border-none"
                    >
                      {service}
                      <button
                        onClick={() => removeService(service)}
                        className="hover:text-indigo-900 ml-1"
                      >
                        <XCircle size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Statuses</CardTitle>
                <CardDescription>
                  Manage available statuses for accounts.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add new status..."
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addStatus()}
                  />
                  <Button
                    onClick={addStatus}
                    size="sm"
                    className="bg-indigo-600"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {availableStatuses.map((status) => (
                    <Badge
                      key={status}
                      variant="secondary"
                      className="flex items-center gap-1 px-3 py-1 bg-emerald-500/10 text-emerald-500 border-none"
                    >
                      {status}
                      <button
                        onClick={() => removeStatus(status)}
                        className="hover:text-emerald-900 ml-1"
                      >
                        <XCircle size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          </div>
        </DialogContent>
      </Dialog>
      </Tabs>

      {/* Add/Edit Contact Dialog */}
      <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>
              {newContactForm.id ? "Edit Contact" : "Add New Contact"}
            </DialogTitle>
            <DialogDescription>Fill in the contact details.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="grid gap-2">
              <Label>Account</Label>
              <SearchableAccountPicker
                accounts={accounts}
                value={newContactForm.accountId || ""}
                onChange={(v) =>
                  setNewContactForm({ ...newContactForm, accountId: v })
                }
                hasError={!newContactForm.accountId}
              />
            </div>
            <div className="grid gap-2">
              <Label>First Name</Label>
              <Input
                value={newContactForm.firstName || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    firstName: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Last Name</Label>
              <Input
                value={newContactForm.lastName || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    lastName: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Job Title</Label>
              <Input
                value={newContactForm.jobTitle || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    jobTitle: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Email Address</Label>
              <Input
                type="email"
                value={newContactForm.email || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    email: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Office Phone</Label>
              <Input
                value={newContactForm.officePhone || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    officePhone: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Mobile</Label>
              <Input
                value={newContactForm.mobile || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    mobile: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Fax</Label>
              <Input
                value={newContactForm.fax || ""}
                onChange={(e) =>
                  setNewContactForm({ ...newContactForm, fax: e.target.value })
                }
              />
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="isPrimary"
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                checked={!!newContactForm.isPrimary}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    isPrimary: e.target.checked,
                  })
                }
              />
              <Label htmlFor="isPrimary" className="cursor-pointer">
                Primary Decision Maker
              </Label>
            </div>
            <div className="col-span-2 grid gap-2">
              <Label>Address</Label>
              <Input
                value={newContactForm.address || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    address: e.target.value,
                  })
                }
              />
            </div>
            <div className="col-span-2 grid gap-2">
              <Label>Description</Label>
              <Textarea
                value={newContactForm.description || ""}
                onChange={(e) =>
                  setNewContactForm({
                    ...newContactForm,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddContactOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => {
                if (
                  !newContactForm.accountId ||
                  !newContactForm.firstName ||
                  !newContactForm.lastName
                )
                  return;
                if (newContactForm.id) {
                  setContacts(
                    contacts.map((c) =>
                      c.id === newContactForm.id
                        ? ({ ...c, ...newContactForm } as Contact)
                        : c,
                    ),
                  );
                } else {
                  setContacts([
                    {
                      ...newContactForm,
                      id: Math.random().toString(36).substring(2, 9),
                    } as Contact,
                    ...contacts,
                  ]);
                }
                setIsAddContactOpen(false);
              }}
            >
              {newContactForm.id ? "Save Changes" : "Add Contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <NewOrderDialog
        isOpen={isNewOrderDialogOpen}
        onClose={() => setIsNewOrderDialogOpen(false)}
        accounts={accounts}
        workflows={workflows}
        availableServices={availableServices}
        preselectedAccountId={undefined}
        onCreateOrder={onCreateOrder}
      />
    </div>
  );
}
