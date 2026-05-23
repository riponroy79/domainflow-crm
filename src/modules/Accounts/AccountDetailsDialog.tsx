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
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Globe,
  Server,
  Map,
  ArrowRightLeft,
  Wand2,
  Cpu,
  Copy,
  ChevronsUpDown,
  MessageCircle,
  FileText,
  MessageSquare,
  History,
  Send,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Account,
  DomainAsset,
  HostingAsset,
  HostingServer,
  Contact,
  SEOMapping,
  WorkflowRequest,
  AICopywriterContent,
  BrandingSettings,
  Ticket,
  User,
  Group,
  Order,
  OrderComment,
  OrderHistoryEntry,
} from "@/types";
import { AccountWorkflowCaseGroup } from "./AccountWorkflowCaseGroup";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "@/services/apiService";
import { ViewTicketDialog } from "../Tickets/ViewTicketDialog";

interface AccountDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedAccount: Account | null;
  currentUser?: User | null;
  domains: DomainAsset[];
  hosting: HostingAsset[];
  hostingServers: HostingServer[];
  contacts: Contact[];
  seoMappings: SEOMapping[];
  workflowRequests: WorkflowRequest[];
  aiCopywriterHistory: AICopywriterContent[];
  branding: BrandingSettings;
  getCurrencySymbol: (currency: string, symbol?: string) => string;
  setSelectedAccountDomain: (domain: DomainAsset | null) => void;
  setSelectedAccountContact: (contact: Contact | null) => void;
  setSelectedAccountWorkflowCase: (request: WorkflowRequest | null) => void;
  onAddOrder: (accountId: string) => void;
}

export function AccountDetailsDialog({
  isOpen,
  onOpenChange,
  selectedAccount,
  currentUser,
  domains,
  hosting,
  hostingServers,
  contacts,
  seoMappings,
  workflowRequests,
  aiCopywriterHistory,
  branding,
  getCurrencySymbol,
  setSelectedAccountDomain,
  setSelectedAccountContact,
  setSelectedAccountWorkflowCase,
  onAddOrder,
}: AccountDetailsDialogProps) {
  const queryClient = useQueryClient();

  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ["tickets"],
    queryFn: () => ApiService.get("tickets"),
    enabled: !!selectedAccount,
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => ApiService.get("users"),
    enabled: !!selectedAccount,
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["groups"],
    queryFn: () => ApiService.get("groups"),
    enabled: !!selectedAccount,
  });

  const { data: allOrders = [] } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: () => ApiService.get("orders"),
    enabled: !!selectedAccount,
  });

  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(null);

  if (!selectedAccount) return null;

  const accountDomains = domains.filter((d) => d.accountId === selectedAccount.id);
  const accountHosting = hosting.filter((h) => h.accountId === selectedAccount.id);
  const accountContacts = contacts.filter((c) => c.accountId === selectedAccount.id);
  const mapping = seoMappings.find((m) => m.accountId === selectedAccount.id);
  const accountRequests = workflowRequests.filter((r) => r.accountId === selectedAccount.id);
  const accountHistory = aiCopywriterHistory.filter((h) => h.accountId === selectedAccount.id);
  const accountTickets = tickets.filter((t) => t.accountId === selectedAccount.id);
  const accountOrders = allOrders.filter((o) => o.accountId === selectedAccount.id);

  return (
    <>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Account Details</DialogTitle>
          <DialogDescription>
            Detailed view of account information and services.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold">
              {selectedAccount.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div>
              <h3 className="text-lg font-bold">{selectedAccount.name}</h3>
              <p className="text-slate-500 font-mono text-sm">
                {selectedAccount.accountId}
              </p>
              <Badge className="mt-1 bg-emerald-50 text-emerald-700 border-none">
                Active Account
              </Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border rounded-xl">
              <p className="text-xs text-slate-500 mb-1">Total Spent</p>
              <p className="text-xl font-bold">
                {getCurrencySymbol(
                  branding?.defaultCurrency || "GBP",
                  branding?.currencySymbol
                )}
                {selectedAccount.totalSpent.toLocaleString()}
              </p>
            </div>
            <div className="p-4 border rounded-xl">
              <p className="text-xs text-slate-500 mb-1">Renewal Date</p>
              <p className="text-xl font-bold">
                {accountOrders.length > 0 
                  ? accountOrders.reduce((latest, current) => {
                      return new Date(current.renewalDate) > new Date(latest.renewalDate) ? current : latest;
                    }).renewalDate
                  : "N/A"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-base font-bold">Active Services</Label>
              <div className="flex gap-2 flex-wrap">
                {selectedAccount.services && selectedAccount.services.length > 0 ? (
                  selectedAccount.services.map((s) => (
                    <Badge key={s} variant="outline" className="px-3 py-1">
                      {s}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-slate-500 italic">None</span>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-base font-bold">Sales Person</Label>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="px-3 py-1 bg-indigo-50/50 border-indigo-200 text-indigo-700 font-semibold dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900">
                  {selectedAccount.salesPersonId 
                    ? users.find((u) => u.id === selectedAccount.salesPersonId)?.name || selectedAccount.salesPersonId 
                    : "Not Assigned"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t">
            <Label className="text-base font-bold">Orders</Label>
            {accountOrders.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No orders logged for this account yet.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white shadow-sm">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <ArrowRightLeft size={16} />
                    </span>
                    <span>Account Orders</span>
                    <Badge variant="secondary" className="ml-2">
                      {accountOrders.length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="mt-4 border-t pt-4">
                  <div className="rounded-md border overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2 font-medium">Order Type</th>
                          <th className="px-4 py-2 font-medium">Order ID</th>
                          <th className="px-4 py-2 font-medium">Services</th>
                          <th className="px-4 py-2 font-medium">Order Value</th>
                          <th className="px-4 py-2 font-medium">Renewal Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {accountOrders.map((order) => (
                          <tr 
                            key={order.id} 
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                            onClick={() => setSelectedOrderId(order.id)}
                          >
                            <td className="px-4 py-3">
                              <Badge variant="outline" className={cn(
                                "border-none",
                                order.orderType === "New Order" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"
                              )}>
                                {order.orderType}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-500">
                              {order.id}
                            </td>
                            <td className="px-4 py-3 text-slate-900 dark:text-slate-100 italic">
                              {order.services?.join(", ") || "No services listed"}
                            </td>
                            <td className="px-4 py-3 font-medium">
                              {getCurrencySymbol(
                                branding?.defaultCurrency || "GBP",
                                branding?.currencySymbol
                              )}
                              {order.orderValue.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-slate-500 font-mono">
                              {order.renewalDate}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <Label className="text-base font-bold">Domains</Label>
            {(accountDomains || []).length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No domains assigned to this account.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <Globe size={16} />
                    </span>
                    <span>Account Domains</span>
                    <Badge variant="secondary" className="ml-2">
                      {(accountDomains || []).length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 border-t pt-3">
                  {(accountDomains || []).map((domain) => (
                    <div
                      key={domain.id}
                      onClick={() => setSelectedAccountDomain(domain)}
                      className="p-3 border rounded-lg bg-slate-50 flex flex-col justify-between hover:bg-slate-100 transition-colors cursor-pointer group/card"
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <div className="flex gap-2 items-center">
                            <h4 className="font-semibold text-sm text-slate-900 group-hover/card:text-indigo-600 transition-colors">
                              {domain.domain}
                            </h4>
                            <Badge
                              variant="secondary"
                              className="text-[10px] uppercase font-bold tracking-wider"
                            >
                              {domain.type || "Primary"}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {domain.registrar}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <Label className="text-base font-bold">Hosting</Label>
            {(accountHosting || []).length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No hosting environments assigned to this account.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <Server size={16} />
                    </span>
                    <span>Hosting Environments</span>
                    <Badge variant="secondary" className="ml-2">
                      {(accountHosting || []).length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 border-t pt-3">
                  {(accountHosting || []).map((h) => {
                    const server = hostingServers?.find((s) => s.id === h.server);
                    return (
                      <div
                        key={h.id}
                        className="p-3 border rounded-lg bg-slate-50 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-center">
                            <h4 className="font-semibold text-sm text-slate-900">
                              {h.host}
                            </h4>
                            <Badge
                              variant="secondary"
                              className="text-[10px] uppercase font-bold tracking-wider"
                            >
                              {h.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {server?.name || h.host}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <Label className="text-base font-bold">Contacts</Label>
            {(accountContacts || []).length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No contacts added for this account.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span>
                    Account Contacts{" "}
                    <Badge variant="secondary" className="ml-2">
                      {(accountContacts || []).length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 border-t pt-3">
                  {(accountContacts || []).map((contact) => (
                    <div
                      key={contact.id}
                      onClick={() => setSelectedAccountContact(contact)}
                      className="p-3 border rounded-lg bg-slate-50 relative cursor-pointer hover:bg-slate-100 transition-colors group/contact"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm group-hover/contact:text-indigo-600 transition-colors">
                              {contact.firstName} {contact.lastName}
                            </h4>
                            {contact.isPrimary && (
                              <Badge className="text-[9px] h-4 bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none">
                                Primary
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            {contact.jobTitle}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        {contact.email && (
                          <div className="text-xs flex items-center gap-2">
                            <span className="truncate">{contact.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t">
            <Label className="text-base font-bold">Keyword and Areas Mapping</Label>
            {!mapping ? (
              <p className="text-sm text-slate-500 italic">
                No keyword mapping has been configured for this account yet.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white shadow-sm">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <Map size={16} />
                    </span>
                    <span>View Mapping Details</span>
                    <Badge variant="secondary" className="ml-2">
                      {mapping.keywords.length} Kwd / {mapping.areas.length} Areas
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="mt-4 border-t pt-4">
                  <div className="flex items-stretch gap-6">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          Keywords
                        </span>
                        <Badge variant="secondary" className="h-4 px-1 text-[9px] font-bold">
                          {mapping.keywords.length}
                        </Badge>
                      </div>
                      <div className="border border-slate-100 rounded-xl bg-slate-50/50 overflow-hidden shadow-inner">
                        <div className="p-1 max-h-[180px] overflow-y-auto">
                          {mapping.keywords.map((k, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-2 text-xs font-medium text-slate-600 border-b last:border-0 border-white/50 flex items-center gap-2"
                            >
                              <div className="w-1 h-1 rounded-full bg-indigo-400" />
                              {k}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center pt-6">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-300 shadow-sm border border-slate-100">
                        <ArrowRightLeft size={12} />
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          Areas
                        </span>
                        <Badge variant="secondary" className="h-4 px-1 text-[9px] font-bold">
                          {mapping.areas.length}
                        </Badge>
                      </div>
                      <div className="border border-slate-100 rounded-xl bg-slate-50/50 overflow-hidden shadow-inner">
                        <div className="p-1 max-h-[180px] overflow-y-auto">
                          {mapping.areas.map((a, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-2 text-xs font-medium text-slate-600 border-b last:border-0 border-white/50 flex items-center gap-2"
                            >
                              <div className="w-1 h-1 rounded-full bg-emerald-400" />
                              {a}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t">
            <Label className="text-base font-bold">Ticket History</Label>
            {accountTickets.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No tickets logged for this account yet.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white shadow-sm">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <MessageCircle size={16} />
                    </span>
                    <span>Account Tickets</span>
                    <Badge variant="secondary" className="ml-2">
                      {accountTickets.length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="mt-4 border-t pt-4">
                  <div className="rounded-md border overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2 font-medium">Subject</th>
                          <th className="px-4 py-2 font-medium">Status</th>
                          <th className="px-4 py-2 font-medium">Priority</th>
                          <th className="px-4 py-2 font-medium">Created</th>
                          <th className="px-4 py-2 font-medium">Assign To</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {accountTickets.map((ticket) => {
                          let assigneeName = "Unassigned";
                          if (ticket.assigneeId) {
                            assigneeName = users.find(u => u.id === ticket.assigneeId)?.name || ticket.assigneeId;
                          } else if (ticket.assigneeGroupId) {
                            assigneeName = groups.find(g => g.id === ticket.assigneeGroupId)?.name || ticket.assigneeGroupId;
                          }

                          return (
                            <tr
                              key={ticket.id}
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                              onClick={() => setSelectedTicketId(ticket.id)}
                            >
                              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{ticket.subject}</td>
                              <td className="px-4 py-3">
                                <Badge variant="outline" className={
                                  ticket.status === 'Open' ? 'bg-red-50 text-red-700 hover:bg-red-50/50 border-red-200' :
                                  ticket.status === 'In Progress' ? 'bg-amber-50 text-amber-700 hover:bg-amber-50/50 border-amber-200' :
                                  ticket.status === 'Waiting on Client' ? 'bg-blue-50 text-blue-700 hover:bg-blue-50/50 border-blue-200' :
                                  ticket.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-50/50 border-emerald-200' :
                                  'bg-slate-50 text-slate-700 hover:bg-slate-50/50 border-slate-200'
                                }>
                                  {ticket.status}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`text-xs font-medium ${
                                  ticket.priority === 'Critical' ? 'text-red-600' :
                                  ticket.priority === 'High' ? 'text-orange-500' :
                                  ticket.priority === 'Medium' ? 'text-blue-500' :
                                  'text-slate-500'
                                }`}>
                                  {ticket.priority}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-500">{new Date(ticket.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</td>
                              <td className="px-4 py-3 text-slate-500">{assigneeName}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t">
            <Label className="text-base font-bold">Workflow Cases</Label>
            {accountRequests.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No workflow cases logged for this account yet.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white shadow-sm">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                    <span className="opacity-70">
                      <Server size={16} />
                    </span>
                    <span>Account Workflow Cases</span>
                    <Badge variant="secondary" className="ml-2">
                      {accountRequests.length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="mt-4 border-t pt-4 space-y-3">
                  {(() => {
                    const grouped = accountRequests.reduce((acc, req) => {
                      if (!acc[req.workflowName]) acc[req.workflowName] = [];
                      acc[req.workflowName].push(req);
                      return acc;
                    }, {} as Record<string, WorkflowRequest[]>);

                    return Object.entries(grouped).map(([workflowName, items]) => (
                      <AccountWorkflowCaseGroup
                        key={workflowName}
                        workflowName={workflowName}
                        requests={items}
                        onSelectRequest={setSelectedAccountWorkflowCase}
                      />
                    ));
                  })()}
                </div>
              </details>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <Label className="text-base font-bold">AI Copywriter</Label>
            {accountHistory.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No generated content for this account yet.
              </p>
            ) : (
              <details className="group border rounded-lg p-3 bg-white shadow-sm">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                  <span className="flex items-center gap-2">
                    <Wand2 size={16} className="text-indigo-600" />
                    <span>Generated Content History</span>
                    <Badge variant="secondary" className="ml-2">
                      {accountHistory.length}
                    </Badge>
                  </span>
                  <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                    <ChevronsUpDown size={16} />
                  </span>
                </summary>
                <div className="space-y-3 mt-4 border-t pt-4">
                  {accountHistory.map((item) => (
                    <details
                      key={item.id}
                      className="group border rounded-lg p-3 bg-slate-50/50"
                    >
                      <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                        <span className="flex items-center gap-2">
                          <Cpu size={14} className="text-indigo-600" />
                          <span className="text-xs">
                            {new Date(item.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })} -{" "}
                            {(item.model || "").includes("pro") ? "Gemini Pro" : "Gemini Free"}
                          </span>
                        </span>
                        <span className="transition duration-200 group-open:rotate-180 text-slate-500">
                          <ChevronsUpDown size={14} />
                        </span>
                      </summary>
                      <div className="mt-3 border-t pt-3 space-y-2">
                        <div className="text-[10px] text-slate-500">
                          <span className="font-bold">Keywords:</span>{" "}
                          {(item.keywords || []).join(", ")}
                        </div>
                        <div className="text-xs text-slate-700 bg-white p-2 rounded border max-h-[200px] overflow-y-auto whitespace-pre-wrap font-sans">
                          {item.generatedText}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full h-8 text-xs hover:bg-white border"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            navigator.clipboard.writeText(item.generatedText || "");
                            alert("Copied to clipboard!");
                          }}
                        >
                          <Copy size={12} className="mr-2" /> Copy Content
                        </Button>
                      </div>
                    </details>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button className="bg-indigo-600" onClick={() => onAddOrder(selectedAccount.id)}>
            Create New Order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    {selectedTicketId && (
      <ViewTicketDialog
        open={!!selectedTicketId}
        onOpenChange={(op) => {
          if (!op) setSelectedTicketId(null);
        }}
        ticket={tickets.find(t => t.id === selectedTicketId) || null}
        accountName={selectedAccount.name}
      />
    )}
    {selectedOrderId && (
      <OrderDetailsDialog
        isOpen={!!selectedOrderId}
        onOpenChange={(op) => {
          if (!op) setSelectedOrderId(null);
        }}
        order={allOrders.find(o => o.id === selectedOrderId) || null}
        getCurrencySymbol={getCurrencySymbol}
        branding={branding}
        workflowRequests={workflowRequests}
        currentUser={currentUser}
      />
    )}
    </>
  );
}

function OrderDetailsDialog({
  isOpen,
  onOpenChange,
  order,
  getCurrencySymbol,
  branding,
  workflowRequests,
  currentUser,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  getCurrencySymbol: (currency: string, symbol?: string) => string;
  branding: BrandingSettings;
  workflowRequests: WorkflowRequest[];
  currentUser?: User | null;
}) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("details");
  const [newCommentText, setNewCommentText] = useState("");
  const [isAddingComment, setIsAddingComment] = useState(false);

  if (!order) return null;

  const linkedWorkflow = order.workflowId 
    ? workflowRequests.find(w => w.id === order.workflowId)
    : null;

  const currencySymbol = getCurrencySymbol(
    branding?.defaultCurrency || "GBP",
    branding?.currencySymbol
  );

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !order) return;

    const newComment: OrderComment = {
      id: `comm_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      message: newCommentText.trim(),
      createdAt: new Date().toISOString()
    };

    const newHistory: OrderHistoryEntry = {
      id: `hist_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      timestamp: new Date().toISOString(),
      action: "Comment Added",
      details: `Added new comment: "${newCommentText.trim().substring(0, 40)}${newCommentText.trim().length > 40 ? "..." : ""}"`
    };

    const updatedOrder: Order = {
      ...order,
      comments: [...(order.comments || []), newComment],
      history: [...(order.history || []), newHistory]
    };

    try {
      await ApiService.post("orders", updatedOrder);
      setNewCommentText("");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    } catch (e) {
      console.error("Error adding comment inside account order details:", e);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="pb-2 border-b dark:border-slate-800">
          <DialogTitle className="flex items-center gap-2">
            <span>View Order</span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded">
              #{order.id}
            </span>
          </DialogTitle>
          <DialogDescription>
            View specs, message threads, and change histories for this client order.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden my-2">
          <TabsList className="grid grid-cols-2 w-full bg-slate-100 dark:bg-slate-800/60 p-1 rounded-lg">
            <TabsTrigger value="details" className="flex items-center gap-1.5 text-xs font-semibold">
              <FileText size={14} /> Details
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-1.5 text-xs font-semibold font-sans">
              <History size={14} /> Log ({order.history?.length || 0})
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto py-4 min-h-[320px] max-h-[450px]">
            {/* Details Tab */}
            <TabsContent value="details" className="space-y-4 mt-0 focus-visible:ring-0">
              <div className="grid grid-cols-2 gap-4 border-b pb-4 dark:border-slate-800">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                  <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border-none font-semibold">
                    Completed & Active
                  </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Order Type</p>
                  <Badge className={cn(
                    "font-semibold border-none",
                    order.orderType === "New Order" ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300" : "bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300"
                  )}>
                    {order.orderType}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Booking Date</p>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {order.orderDate}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Renewal Date</p>
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {order.renewalDate || "N/A"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-3 dark:border-slate-800">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Workflow Case</p>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{linkedWorkflow?.workflowName || "N/A"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Workflow Status</p>
                  {linkedWorkflow ? (
                    <Badge variant="outline" className="text-[10px] py-0 h-5 font-semibold">
                      {linkedWorkflow.status}
                    </Badge>
                  ) : (
                    <p className="text-xs text-slate-500">No active case</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contract Value</p>
                <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-sans">
                  {currencySymbol}{order.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tagged Services & Assets</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {order.services?.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No services tagged</span>
                  ) : (
                    order.services?.map(s => (
                      <Badge key={s} variant="secondary" className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none capitalize text-xs">
                        {s}
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              {order.comment && (
                <div className="border-t dark:border-slate-800 pt-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Original Description</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-900/40 border dark:border-slate-800 rounded p-2.5">
                    "{order.comment}"
                  </p>
                </div>
              )}

              <div className="border-t dark:border-slate-800 pt-4 mt-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Conversation</p>
                <div className="space-y-2.5">
                  {(!order.comments || order.comments.length === 0) ? (
                    <div className="text-slate-400 text-xs italic">No comments yet.</div>
                  ) : (
                    order.comments.map((comm) => {
                      const isMe = comm.userEmail === currentUser?.email;
                      return (
                        <div
                          key={comm.id || comm.createdAt}
                          className={cn(
                            "flex flex-col gap-1 max-w-[85%] rounded-lg p-2.5 text-xs shadow-sm border",
                            isMe
                              ? "ml-auto bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 text-slate-900 dark:text-slate-100"
                              : "mr-auto bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                          )}
                        >
                          <div className="flex items-center justify-between gap-4 text-[9px] font-semibold text-slate-400 uppercase tracking-tight pb-0.5 border-b dark:border-slate-800/40">
                            <span className={cn(isMe ? "text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400 font-extrabold")}>
                              {comm.userName}
                            </span>
                            <span>
                              {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap mt-1 text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                            {comm.message}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>

                {isAddingComment && (
                  <div className="flex gap-2 items-end pt-3 mt-3 border-t border-dashed dark:border-slate-800">
                    <div className="flex-1">
                      <Textarea
                        placeholder="Type a group message or comment..."
                        rows={2}
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="bg-white dark:bg-slate-950 resize-none text-xs leading-normal"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddComment();
                          }
                        }}
                      />
                    </div>
                    <Button 
                      onClick={handleAddComment} 
                      className="bg-indigo-600 hover:bg-indigo-700 h-9 px-3 w-9 shadow select-none flex items-center justify-center rounded"
                      disabled={!newCommentText.trim()}
                      title="Send comment"
                    >
                      <Send size={14} className="text-white" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="pt-2 text-[10px] text-slate-400 italic">
                Recorded stamp: {new Date(order.createdAt).toLocaleString()}
              </div>
            </TabsContent>

            {/* Audit Log (History) Tab */}
            <TabsContent value="history" className="space-y-3 mt-0 focus-visible:ring-0">
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {(!order.history || order.history.length === 0) ? (
                  <div className="text-center py-10 text-slate-400 text-xs italic">
                    No change log items found for this order.
                  </div>
                ) : (
                  <div className="relative border-l-2 border-slate-200 dark:border-slate-800 pl-4 ml-2.5 space-y-4 py-1">
                    {order.history.slice().reverse().map((entry) => (
                      <div key={entry.id || entry.timestamp} className="relative">
                        {/* Dot */}
                        <span className="absolute -left-[23px] top-1 flex h-2 w-2 items-center justify-center rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-950" />
                        
                        <div className="bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded p-2.5 text-xs shadow-inner">
                          <div className="flex items-center justify-between gap-2 pb-1 border-b dark:border-slate-800 mb-1.5">
                            <Badge variant="outline" className="px-1.5 py-0 h-4 uppercase text-[9px] bg-slate-100 dark:bg-indigo-950/20 text-slate-600 dark:text-indigo-400 border-none rounded">
                              {entry.action}
                            </Badge>
                            <span className="text-[9px] text-slate-400 font-medium">
                              {new Date(entry.timestamp).toLocaleString()}
                            </span>
                          </div>
                          
                          <p className="text-slate-700 dark:text-slate-300 font-semibold capitalize-first">
                            {entry.details}
                          </p>
                          
                          <div className="flex items-center gap-1 text-[9px] text-slate-400/80 font-medium mt-1.5 pt-1.5 border-t border-dashed dark:border-slate-800/40">
                            <UserIcon size={9} />
                            <span>Actor: {entry.userName} ({entry.userEmail})</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="flex justify-between items-center sm:justify-between border-t pt-2 dark:border-slate-800 w-full mt-2">
          <Button variant="ghost" size="sm" onClick={() => setIsAddingComment(!isAddingComment)} className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950 -ml-2">
            <MessageSquare size={14} /> {isAddingComment ? "Cancel Comment" : "Add Comment"}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { onOpenChange(false); setActiveTab("details"); }}>
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
