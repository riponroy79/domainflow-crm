import React, { useState } from "react";
import { Ticket, User, CalendarEvent, Account } from "../../types";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Search, Filter, Plus, MessageCircle, Settings as SettingsIcon, Download, ChevronRight, ChevronDown, Clock } from "lucide-react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "../../services/apiService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { NewTicketDialog } from "./NewTicketDialog";
import { ViewTicketDialog } from "./ViewTicketDialog";
import { TicketSettingsDialog } from "./TicketSettingsDialog";
import { PrioritySLA } from "../../types";

interface TicketsViewProps {
  currentUser?: User | null;
  sessionIdSettings: any;
  setSessionIdSettings: (s: any) => void;
  events: CalendarEvent[];
  tickets?: Ticket[];
  users?: User[];
  accounts?: Account[];
  groups?: any[];
  slaSettings?: PrioritySLA[];
  hasPermission?: (perm: string) => boolean;
}

export function TicketsView({ 
    currentUser, 
    sessionIdSettings, 
    setSessionIdSettings,
    events,
    tickets: propTickets,
    users: propUsers,
    accounts: propAccounts,
    groups: propGroups,
    slaSettings: propSlaSettings,
    hasPermission: hasPermissionProp
}: TicketsViewProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"running" | "resolved">("running");
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [viewTicketId, setViewTicketId] = useState<string | null>(null);
  const [sortCol, setSortCol] = useState<string>("Created");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(expandedTickets);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedTickets(next);
  };

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  const queryClient = useQueryClient();

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ["tickets"],
    queryFn: () => ApiService.get("tickets"),
    initialData: propTickets,
  });

  const { data: users = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => ApiService.get("users"),
    initialData: propUsers,
  });

  const { data: accounts = [], isLoading: isLoadingAccounts } = useQuery<Account[]>({
    queryKey: ["accounts"],
    queryFn: () => ApiService.get<Account>("accounts"),
    initialData: propAccounts,
  });

  const { data: groups = [], isLoading: isLoadingGroups } = useQuery<any[]>({
    queryKey: ["groups"],
    queryFn: () => ApiService.get("groups"),
    initialData: propGroups,
  });

  const { data: settings = [] } = useQuery<any[]>({
    queryKey: ["settings"],
    queryFn: () => ApiService.get("settings"),
  });

  const slaSettings: PrioritySLA[] = propSlaSettings || (() => {
    const setting = settings.find(s => s.id === "ticket_sla_settings");
    if (setting && setting.value) {
      if (Array.isArray(setting.value)) return setting.value;
      try {
        return JSON.parse(setting.value);
      } catch (e) {}
    }
    return [];
  })();

  const getSlaViolationColor = (ticket: Ticket | any) => {
    if (ticket.status === "Resolved" || ticket.status === "Closed") return null;

    const sla = slaSettings.find((s) => s.priority === ticket.priority);
    if (!sla) return null;

    const createdDate = new Date(ticket.createdAt);
    const now = new Date();
    
    // SLA pauses during 'On Hold' times
    const currentHoldMs = (ticket.status === "On Hold" && ticket.lastHoldStartedAt)
      ? (now.getTime() - new Date(ticket.lastHoldStartedAt).getTime())
      : 0;
    const totalIgnoreHoldMs = (ticket.holdTimeMs || 0) + currentHoldMs;
    const activeElapsedMs = (now.getTime() - createdDate.getTime()) - totalIgnoreHoldMs;
    const diffHours = activeElapsedMs / (1000 * 60 * 60);

    if (diffHours > sla.duration) {
      return sla.violationColor;
    }
    return null;
  };

  const createTicketMutation = useMutation({
    mutationFn: (newTicket: any) => ApiService.post("tickets", newTicket),
    onSuccess: async (_, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setIsNewTicketOpen(false);

      if (variables.assigneeId) {
        await ApiService.post("notifications", {
          id: `notif_${Date.now()}_${Math.random()}`,
          userId: variables.assigneeId,
          title: "Ticket Assigned",
          message: `You have been assigned to a new ticket: ${variables.subject}`,
          type: "Info",
          isRead: false,
          createdAt: new Date().toISOString(),
          link: "/tickets"
        });
      } else if (variables.assigneeGroupId) {
        const groupUsers = users.filter((u: any) => u.groupId === variables.assigneeGroupId);
        for (const u of groupUsers) {
          await ApiService.post("notifications", {
            id: `notif_${Date.now()}_${Math.random()}`,
            userId: u.id,
            title: "Group Ticket Assigned",
            message: `Your group has been assigned to a new ticket: ${variables.subject}`,
            type: "Info",
            isRead: false,
            createdAt: new Date().toISOString(),
            link: "/tickets"
          });
        }
      }
    },
  });

  const getAssigneeName = (ticket: Ticket) => {
    if (ticket.assigneeId) {
      const user = users.find(u => u.id === ticket.assigneeId);
      if (user) return user.name;
      // Fallback for mock IDs or known IDs
      const userFallbacks: Record<string, string> = {
        'u1': 'John Admin',
        'u2': 'Sarah SEO',
        'u3': 'Super Admin',
        'u4': 'Onboarding Rep'
      };
      return userFallbacks[ticket.assigneeId] || ticket.assigneeId;
    } else if (ticket.assigneeGroupId) {
      const group = groups.find(g => g.id === ticket.assigneeGroupId);
      if (group) return group.name;
      const groupFallbacks: Record<string, string> = {
        'g1': 'Administrators',
        'g2': 'SEO Team',
        'g3': 'Onboarding Team'
      };
      return groupFallbacks[ticket.assigneeGroupId] || ticket.assigneeGroupId;
    }
    return "Unassigned";
  };

  const getAccountName = (ticket: Ticket) => {
    return accounts.find(a => a.id === ticket.accountId)?.name || "N/A";
  };

  const filteredTickets = tickets.filter(
    (t) => {
      if (currentUser && currentUser.role === "User") {
        // Customers can only see their own created tickets
        if (t.userId !== currentUser.id) return false;
      }

      const isRunning = t.status !== "Resolved" && t.status !== "Closed";
      const isStatusMatch = activeTab === "running" ? isRunning : !isRunning;
      const isSearchMatch = t.subject.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
      
      const advancedStatusMatch = filterStatus === "All" || t.status === filterStatus;
      const advancedPriorityMatch = filterPriority === "All" || t.priority === filterPriority;
      
      let dateMatch = true;
      if (filterStartDate || filterEndDate) {
        const ticketDateStr = new Date(t.createdAt).toISOString().split('T')[0];
        if (filterStartDate && ticketDateStr < filterStartDate) dateMatch = false;
        if (filterEndDate && ticketDateStr > filterEndDate) dateMatch = false;
      }

      return isStatusMatch && isSearchMatch && advancedStatusMatch && advancedPriorityMatch && dateMatch;
    }
  ).sort((a, b) => {
    let valA: any = "";
    let valB: any = "";

    switch (sortCol) {
      case "id":
        valA = a.id.toLowerCase();
        valB = b.id.toLowerCase();
        break;
      case "Account":
        valA = getAccountName(a).toLowerCase();
        valB = getAccountName(b).toLowerCase();
        break;
      case "Status":
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
        break;
      case "Priority":
        valA = a.priority.toLowerCase();
        valB = b.priority.toLowerCase();
        break;
      case "Created":
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
        break;
      case "Closed At":
        valA = a.closedAt ? new Date(a.closedAt).getTime() : 0;
        valB = b.closedAt ? new Date(b.closedAt).getTime() : 0;
        break;
      case "Assign To":
        valA = getAssigneeName(a).toLowerCase();
        valB = getAssigneeName(b).toLowerCase();
        break;
      default:
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
    }

    if (valA < valB) return sortDir === "asc" ? -1 : 1;
    if (valA > valB) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const SortableHeader = ({ label, sortableCol }: { label: string, sortableCol: string }) => (
    <th className="px-6 py-4 font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort(sortableCol)}>
      <div className="flex items-center gap-1">
        {label}
        {sortCol === sortableCol && (
          <span className="text-indigo-600 text-[10px]">{sortDir === "asc" ? "▲" : "▼"}</span>
        )}
      </div>
    </th>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Open": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "In Progress": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "Waiting on Client": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "Resolved": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "Closed": return "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-400";
      case "On Hold": return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      default: return "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-400";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical": return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400 border border-red-200 dark:border-red-800";
      case "High": return "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-400";
      case "Medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400";
      case "Low": return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const handleExport = () => {
    const headers = ["Ticket ID", "Subject", "Status", "Priority", "Account", "Assignee", "Created At", "Closed At", "Session ID", "Session Status"];
    const csvContent = [
      headers.join(","),
      ...filteredTickets.map(t => {
        const event = events.find(e => e.ticketId === t.id);
        return [
          t.id,
          `"${t.subject.replace(/"/g, '""')}"`,
          t.status,
          t.priority,
          `"${getAccountName(t).replace(/"/g, '""')}"`,
          `"${getAssigneeName(t).replace(/"/g, '""')}"`,
          t.createdAt,
          t.closedAt || "",
          event?.sessionId || "N/A",
          event?.status || "N/A"
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `tickets_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasPermission = (perm: string) => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermissionProp) return hasPermissionProp(perm);
    const userGroup = groups.find(g => g.id === currentUser?.groupId);
    if (!userGroup) return false;
    return userGroup.permissions.includes(perm);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tickets</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage customer support tickets</p>
        </div>
        <div className="flex gap-2 items-center">
          {hasPermission('tickets:settings:manage') && (
            <Button variant="outline" onClick={() => setIsSettingsOpen(true)}>
              <SettingsIcon className="mr-2" size={18} />
              Settings
            </Button>
          )}
          {hasPermission('tickets:create') && (
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setIsNewTicketOpen(true)}>
              <Plus className="mr-2" size={18} />
              New Ticket
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="w-full">
        <TabsList className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-6 inline-flex">
          <TabsTrigger value="running" className="rounded-lg px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm dark:text-slate-400 dark:data-[state=active]:text-white">
            Running
          </TabsTrigger>
          <TabsTrigger value="resolved" className="rounded-lg px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm dark:text-slate-400 dark:data-[state=active]:text-white">
            Resolved
          </TabsTrigger>
        </TabsList>

        <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
          <CardContent className="p-0">
            <div className="flex flex-col sm:flex-row p-4 border-b dark:border-slate-800 gap-4">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <Input
                  placeholder="Search tickets..."
                  className="pl-10 dark:bg-slate-800 dark:border-slate-700"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className={`dark:bg-slate-800 dark:border-slate-700 ${showFilters ? 'bg-slate-100 dark:bg-slate-800' : ''}`} onClick={() => setShowFilters(!showFilters)}>
                  <Filter className="mr-2" size={18} />
                  Filters
                </Button>
                <Button variant="outline" className="dark:bg-slate-800 dark:border-slate-700" onClick={handleExport}>
                  <Download className="mr-2" size={18} />
                  Export
                </Button>
              </div>
            </div>

            {showFilters && (
              <div className="p-4 border-b dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">Status</label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Statuses</SelectItem>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Waiting on Client">Waiting on Client</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">Priority</label>
                  <Select value={filterPriority} onValueChange={setFilterPriority}>
                    <SelectTrigger className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                      <SelectValue placeholder="All Priorities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Priorities</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">From Date</label>
                  <Input 
                    type="date" 
                    value={filterStartDate} 
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">To Date</label>
                  <Input 
                    type="date" 
                    value={filterEndDate} 
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            )}

            <TabsContent value={activeTab} className="mt-0 outline-none">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-800">
                    <tr>
                      <SortableHeader label="Ticket ID" sortableCol="id" />
                      <SortableHeader label="Account" sortableCol="Account" />
                      <th className="px-6 py-4 font-medium">Subject</th>
                      <SortableHeader label="Status" sortableCol="Status" />
                      <SortableHeader label="Priority" sortableCol="Priority" />
                      <SortableHeader label="Created" sortableCol="Created" />
                      {activeTab === "resolved" && (
                        <SortableHeader label="Closed At" sortableCol="Closed At" />
                      )}
                      <SortableHeader label="Assign To" sortableCol="Assign To" />
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-slate-800">
                    {isLoading ? (
                      <tr>
                        <td colSpan={activeTab === "resolved" ? 10 : 9} className="px-6 py-8 text-center text-slate-500">
                          Loading tickets...
                        </td>
                      </tr>
                    ) : filteredTickets.length === 0 ? (
                      <tr>
                        <td colSpan={activeTab === "resolved" ? 10 : 9} className="px-6 py-8 text-center text-slate-500">
                          No {activeTab} tickets found.
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.map((ticket) => {
                        const violationColor = getSlaViolationColor(ticket);
                        const ticketSessions = events.filter(e => e.ticketId === ticket.id);
                        const isExpanded = expandedTickets.has(ticket.id);

                        return (
                          <React.Fragment key={ticket.id}>
                            <tr
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer relative group"
                              onClick={() => setViewTicketId(ticket.id)}
                              style={violationColor ? { backgroundColor: `${violationColor}10`, borderLeft: `2px solid ${violationColor}` } : {}}
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => toggleExpand(ticket.id, e)}
                                    className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 group-hover:text-indigo-600 transition-colors"
                                  >
                                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                  </button>
                                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded text-xs select-all">
                                    {ticket.id}
                                  </span>
                                  {ticketSessions.length > 0 && (
                                    <Badge variant="outline" className="text-[10px] h-5 bg-indigo-50 border-indigo-100 text-indigo-600 px-1.5 font-bold">
                                      {ticketSessions.length}
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">
                                  {isLoadingAccounts ? "Loading..." : (accounts.find(a => a.id === ticket.accountId)?.name || "N/A")}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="font-medium text-slate-900 dark:text-white line-clamp-1">
                                  {ticket.subject}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <Badge className={`${getStatusColor(ticket.status)} border-none shadow-none`}>
                                  {ticket.status}
                                </Badge>
                              </td>
                              <td className="px-6 py-4">
                                <Badge className={`${getPriorityColor(ticket.priority)} border-none shadow-none`}>
                                  {ticket.priority}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                                {new Date(ticket.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                              </td>
                              {activeTab === "resolved" && (
                                <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                                  {ticket.closedAt ? new Date(ticket.closedAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) : "N/A"}
                                </td>
                              )}
                              <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                                {isLoading || isLoadingUsers || isLoadingGroups ? (
                                  <span className="text-xs animate-pulse">Loading...</span>
                                ) : getAssigneeName(ticket)}
                              </td>
                              <td className="px-6 py-4 text-right whitespace-nowrap">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-indigo-600 dark:text-indigo-400 h-8"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewTicketId(ticket.id);
                                  }}
                                >
                                  <MessageCircle size={14} className="mr-1.5" />
                                  View
                                </Button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                                <td colSpan={activeTab === "resolved" ? 10 : 9} className="px-6 py-3">
                                  <div className="flex flex-col gap-2 pl-6 border-l-2 border-indigo-200 dark:border-indigo-900 ml-3">
                                    <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Booked Sessions</h4>
                                    {ticketSessions.length > 0 ? (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {ticketSessions.map(evt => (
                                          <div 
                                            key={evt.id}
                                            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg shadow-sm flex items-center justify-between"
                                          >
                                            <div className="min-w-0">
                                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{evt.title}</p>
                                              <div className="flex items-center gap-1.5 mt-0.5">
                                                <Clock size={10} className="text-slate-400" />
                                                <span className="text-[10px] text-slate-500 italic">
                                                  {new Date(evt.startDate).toLocaleDateString()} {new Date(evt.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                              </div>
                                            </div>
                                            <Badge variant="secondary" className="text-[9px] px-1.5 h-4 uppercase">
                                              {evt.status || 'Upcoming'}
                                            </Badge>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-slate-400 italic">No sessions booked for this ticket yet.</p>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                </tbody>
                </table>
              </div>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>

      <NewTicketDialog
        open={isNewTicketOpen}
        onOpenChange={setIsNewTicketOpen}
        accounts={accounts}
        onSubmit={async (data) => {
          const idSetting = settings.find(s => s.id === "ticket_id_settings");
          const ticketIdSettings = idSetting && idSetting.value ? (typeof idSetting.value === "string" ? JSON.parse(idSetting.value) : idSetting.value) : {
            prefix: "TCK",
            includeYear: true,
            includeMonth: true,
            includeDate: true,
            prefixSeparator: "-",
            dateSeparator: "-",
            zeroCount: 4,
            nextNumber: 1
          };

          const s = ticketIdSettings;
          const now = new Date();
          let datePart = "";
          if (s.includeYear !== false) datePart += now.toISOString().substring(2, 4);
          if (s.includeMonth !== false) datePart += now.toISOString().substring(5, 7);
          if (s.includeDate !== false) datePart += now.toISOString().substring(8, 10);

          let res = s.prefix || "";
          if (res && datePart && s.prefixSeparator) res += s.prefixSeparator;
          res += datePart;
          if (res && s.dateSeparator) res += s.dateSeparator;
          res += String(s.nextNumber).padStart(s.zeroCount || 4, "0");

          const newId = res;

          createTicketMutation.mutate({
            ...data,
            id: newId,
            userId: currentUser?.id,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString()
          });

          // Increment nextNumber
          const updatedSettings = {
            ...ticketIdSettings,
            nextNumber: (ticketIdSettings.nextNumber || 1) + 1
          };
          try {
            await ApiService.put("settings/ticket_id_settings", { value: JSON.stringify(updatedSettings) }).catch(() =>
              ApiService.post("settings", { id: "ticket_id_settings", value: JSON.stringify(updatedSettings) })
            );
            queryClient.invalidateQueries({ queryKey: ["settings"] });
          } catch (e) {
            console.error("Failed to update Ticket ID setting counter:", e);
          }
        }}
      />
      
      <ViewTicketDialog
        open={!!viewTicketId}
        onOpenChange={(open) => !open && setViewTicketId(null)}
        ticket={tickets.find((t) => t.id === viewTicketId) || null}
        accountName={accounts.find(a => a.id === tickets.find(t => t.id === viewTicketId)?.accountId)?.name || "N/A"}
        sessionIdSettings={sessionIdSettings}
        setSessionIdSettings={setSessionIdSettings}
      />

      <TicketSettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
      />
    </div>
  );
}
