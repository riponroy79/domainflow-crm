import React from "react";
import {
  BarChart3,
  Users,
  Globe,
  Server,
  TrendingUp,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Deal, Campaign, User, BrandingSettings, DashboardConfig, WorkflowRequest, Account, Order } from "@/types";
import { REVENUE_DATA } from "../../mockData";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Edit, Trash2, Eye, FileText, History, MessageSquare, Calendar as CalendarIcon, DollarSign, Clock, Send } from "lucide-react";
import { getCurrencySymbol, cn } from "@/lib/utils";
import { StatCard } from "./StatCard";
import { useQuery } from "@tanstack/react-query";
import { ApiService } from "@/services/apiService";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


interface DashboardViewProps {
  currentUser: User | null;
  theme: "light" | "dark";
  onViewAllDeals: () => void;
  branding: BrandingSettings;
  onViewComms?: () => void;
  dashboardConfig: DashboardConfig;
  onEditOrder?: (order: Order) => void;
  onDeleteOrder?: (order: Order) => void;
  onViewOrder?: (order: Order) => void;
  pipelineSettings?: any;
}

export function DashboardView({
  currentUser,
  theme,
  onViewAllDeals,
  branding,
  onViewComms,
  dashboardConfig,
  onEditOrder,
  onDeleteOrder,
  onViewOrder,
  pipelineSettings,
}: DashboardViewProps) {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = React.useState("Last 30 Days");
  const [customRange, setCustomRange] = React.useState({ start: "", end: "" });
  const [dashboardSelectedOrder, setDashboardSelectedOrder] = React.useState<Order | null>(null);
  const [isDashboardOrderDialogOpen, setIsDashboardOrderDialogOpen] = React.useState(false);
  const [dashboardActiveTab, setDashboardActiveTab] = React.useState("details");
  const [newCommentText, setNewCommentText] = React.useState("");
  const [isAddingComment, setIsAddingComment] = React.useState(false);

  const handleAddComment = async () => {
    if (!dashboardSelectedOrder || !newCommentText.trim()) return;

    const newComment = {
      id: `comm_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      message: newCommentText.trim(),
      createdAt: new Date().toISOString()
    };

    const newHistory = {
      id: `hist_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      timestamp: new Date().toISOString(),
      action: "Comment Added",
      details: `Added new comment: "${newCommentText.trim().substring(0, 40)}${newCommentText.trim().length > 40 ? "..." : ""}"`
    };

    const updatedOrder: Order = {
      ...dashboardSelectedOrder,
      comments: [...(dashboardSelectedOrder.comments || []), newComment],
      history: [...(dashboardSelectedOrder.history || []), newHistory]
    };

    try {
      await ApiService.post("orders", updatedOrder);
      setDashboardSelectedOrder(updatedOrder);
      setNewCommentText("");
    } catch (e) {
      console.error("Error adding comment on dashboard:", e);
    }
  };

  const getWidgetDefault = (value: boolean | undefined) => value === undefined ? true : value;
  const { data: deals = [] } = useQuery({
    queryKey: ["deals"],
    queryFn: () => ApiService.get<Deal>("deals"),
  });
  
  const { data: workflowRequests = [] } = useQuery({
    queryKey: ["workflow_requests"],
    queryFn: () => ApiService.get<WorkflowRequest>("workflow_requests"),
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ["accounts"],
    queryFn: () => ApiService.get<Account>("accounts"),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: () => ApiService.get<Order>("orders"),
  });
  
  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => ApiService.get<Campaign>("campaigns"),
  });

  const { data: leads = [] } = useQuery({
    queryKey: ["leads"],
    queryFn: () => ApiService.get<any>("leads"),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: () => ApiService.get<User>("users"),
  });
  
  const { data: domains = [] } = useQuery({
    queryKey: ["domain_assets"],
    queryFn: () => ApiService.get<any>("domain_assets"),
  });
  
  const { data: hosting = [] } = useQuery({
    queryKey: ["hosting_assets"],
    queryFn: () => ApiService.get<any>("hosting_assets"),
  });

  const dynamicRevenueData = deals.length > 0 ? REVENUE_DATA : [];
  const currencySymbol = getCurrencySymbol(branding?.defaultCurrency || "GBP", branding?.currencySymbol);
  
  const readyCampaigns = campaigns.filter(c => c.status === "Ready");

  const getAccountName = (accountId: string) => {
    return accounts.find((a) => a.id === accountId)?.name || "Unknown Account";
  };

  const getOrderStatus = (renewalDateStr?: string) => {
    if (!renewalDateStr) return "Active";
    const renewalDate = new Date(renewalDateStr);
    if (isNaN(renewalDate.getTime())) return "Active";
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const renewalDateOnly = new Date(renewalDate);
    renewalDateOnly.setHours(0, 0, 0, 0);

    if (renewalDateOnly < today) {
      return "Overdue";
    }

    const diffTime = renewalDateOnly.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays <= 30) {
      return "Upcoming Renewal";
    }

    return "Active";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {currentUser?.name.split(" ")[0] || "User"}
          </h1>
          <p className="text-slate-500 mt-1">
            Here's what's happening with your business today.
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Last 7 Days">Last 7 Days</SelectItem>
              <SelectItem value="Last 15 Days">Last 15 Days</SelectItem>
              <SelectItem value="Last 30 Days">Last 30 Days</SelectItem>
              <SelectItem value="Custom Range">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          {dateRange === "Custom Range" && (
            <div className="flex gap-2">
              <input type="date" className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" value={customRange.start} onChange={e => setCustomRange({...customRange, start: e.target.value})} />
              <input type="date" className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" value={customRange.end} onChange={e => setCustomRange({...customRange, end: e.target.value})} />
            </div>
          )}
          <Button variant="outline" size="sm" onClick={() => {
            const csvData = "Metric,Value\nTotal Revenue,12450\nLeads,124\nDomain Sales,48\nHosting Active,89";
            const blob = new Blob([csvData], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'dashboard_report.csv';
            a.click();
          }}>
            Download Report
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getWidgetDefault(dashboardConfig.showRevenue) && (
          <StatCard
            title="Total Revenue"
            value={`${currencySymbol}${deals
              .filter((d) => d.stage === (pipelineSettings?.wonStage ?? "Closed Won"))
              .reduce((acc, d) => acc + d.value, 0)
              .toLocaleString()}`}
            change="+12.5%"
            trend="up"
            icon={
              <BarChart3
                className="text-indigo-600 dark:text-indigo-400"
                size={20}
              />
            }
          />
        )}
        {getWidgetDefault(dashboardConfig.showLeads) && (
          <StatCard
            title="Active Leads"
            value={leads.filter((l: any) => l.status !== "Rejected" && l.status !== "Closed").length.toString()}
            change=""
            trend="up"
            icon={
              <Users className="text-indigo-600 dark:text-indigo-400" size={20} />
            }
          />
        )}
        {getWidgetDefault(dashboardConfig.showDomainSales) && (
          <StatCard
            title="Domain Sales"
            value={domains.length.toString()}
            change=""
            trend="down"
            icon={
              <Globe className="text-blue-600 dark:text-blue-400" size={20} />
            }
          />
        )}
        {getWidgetDefault(dashboardConfig.showHosting) && (
          <StatCard
            title="Hosting Active"
            value={hosting.filter((h: any) => h.status === "Active").length.toString()}
            change=""
            trend="up"
            icon={
              <Server
                className="text-purple-600 dark:text-purple-400"
                size={20}
              />
            }
          />
        )}
      </div>

      {/* Workflow & Account Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {getWidgetDefault(dashboardConfig.showWorkflowDevs) && (
          <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <CardHeader>
              <CardTitle>Workflow Developments</CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardConfig.trackWorkflowDevsStatus.pending && (
                  <div className="flex justify-between items-center text-sm">
                    <span>Pending:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'Pending').length}</span>
                  </div>
              )}
              {dashboardConfig.trackWorkflowDevsStatus.completed && (
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>Completed:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'Completed').length}</span>
                  </div>
              )}
              {dashboardConfig.trackWorkflowDevsStatus.inProgress && (
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>In Progress:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'In Progress').length}</span>
                  </div>
              )}
            </CardContent>
          </Card>
        )}
        {getWidgetDefault(dashboardConfig.showWorkflowInbox) && (
          <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <CardHeader>
              <CardTitle>Workflow Inbox</CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardConfig.trackWorkflowInboxStatus.pending && (
                  <div className="flex justify-between items-center text-sm">
                    <span>Pending:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'Pending').length}</span>
                  </div>
              )}
              {dashboardConfig.trackWorkflowInboxStatus.completed && (
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>Completed:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'Completed').length}</span>
                  </div>
              )}
              {dashboardConfig.trackWorkflowInboxStatus.inProgress && (
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span>In Progress:</span> <span className="font-bold">{workflowRequests.filter(r => r.status === 'In Progress').length}</span>
                  </div>
              )}
            </CardContent>
          </Card>
        )}
        {getWidgetDefault(dashboardConfig.showAccountList) && (
          <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <CardHeader>
              <CardTitle>All Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(dashboardConfig.trackAccountStatus).filter(([_, enabled]) => enabled).map(([status, _]) => {
                  const statusKey = status.charAt(0).toUpperCase() + status.slice(1);
                  const count = accounts.filter(a => a.status === statusKey).length;
                  return (
                    <div key={status} className="flex justify-between items-center text-sm mb-2">
                      <span className="capitalize">{status}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  );
              })}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Recent Orders table */}
        <Card className="lg:col-span-3 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest orders across all accounts.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-indigo-600 font-bold" onClick={() => navigate("/orders")}>
              View All Orders
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-slate-100 dark:border-slate-800">
                  <TableHead className="w-[120px]">Order ID</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Services</TableHead>
                  <TableHead>Amount ({currencySymbol})</TableHead>
                  <TableHead>Renewal Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-slate-500">
                      No orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.slice(0, 5).map((order) => (
                    <TableRow 
                      key={order.id} 
                      className="cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 group transition-colors"
                      onClick={() => {
                        setDashboardSelectedOrder(order);
                        setIsDashboardOrderDialogOpen(true);
                      }}
                    >
                      <TableCell className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
                        {order.id}
                      </TableCell>
                      <TableCell className="font-bold">
                        {getAccountName(order.accountId)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {order.services.slice(0, 2).map((s) => (
                            <Badge key={s} variant="outline" className="text-[10px] px-1.5 py-0 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 capitalize">
                              {s}
                            </Badge>
                          ))}
                          {order.services.length > 2 && (
                            <span className="text-[10px] text-slate-400 font-medium">+{order.services.length - 2} more</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-black text-indigo-600">
                        {currencySymbol}{order.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {order.renewalDate ? format(new Date(order.renewalDate), "MMM dd, yyyy") : "N/A"}
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-slate-400 hover:text-indigo-600"
                            onClick={() => {
                              setDashboardSelectedOrder(order);
                              setIsDashboardOrderDialogOpen(true);
                            }}
                          >
                            <Eye size={14} />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                <MoreVertical size={14} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-32">
                              <DropdownMenuItem onClick={() => onEditOrder?.(order)} className="cursor-pointer">
                                <Edit size={12} className="mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => onDeleteOrder?.(order)} 
                                className="cursor-pointer text-red-600 focus:text-red-600"
                              >
                                <Trash2 size={12} className="mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        {getWidgetDefault(dashboardConfig.showRevenueChart) && (
          <Card className="lg:col-span-2 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>
                Monthly revenue growth across all services.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dynamicRevenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#4f46e5"
                        stopOpacity={theme === "dark" ? 0.3 : 0.1}
                      />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={
                      theme === "dark"
                        ? "rgba(255,255,255,0.05)"
                        : "var(--border)"
                    }
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: theme === "dark" ? "#64748b" : "var(--muted-foreground)",
                    }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: theme === "dark" ? "#64748b" : "var(--muted-foreground)",
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: theme === "dark" ? "1px solid #1e293b" : "none",
                      boxShadow:
                        theme === "dark"
                          ? "none"
                          : "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      backgroundColor: theme === "dark" ? "#0f172a" : "var(--popover)",
                      color: "var(--popover-foreground)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke={theme === "dark" ? "#6366f1" : "var(--primary)"}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Recent Deals */}
        {getWidgetDefault(dashboardConfig.showRecentDeals) && (
          <Card className={`${dashboardConfig.showRevenueChart ? "" : "lg:col-span-3"} border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800`}>
            <CardHeader>
              <CardTitle>Recent Deals</CardTitle>
              <CardDescription>Latest activity in your pipeline.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {deals.slice(0, 5).map((deal) => (
                  <div key={deal.id} className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        deal.stage === (pipelineSettings?.wonStage ?? "Closed Won")
                          ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400"
                          : "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400"
                      }`}
                    >
                      {deal.stage === (pipelineSettings?.wonStage ?? "Closed Won") ? (
                        <TrendingUp size={18} />
                      ) : (
                        <LayoutGrid size={18} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{deal.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {deal.stage} • {deal.accountId ? (accounts?.find((a: any) => a.id === deal.accountId || a.accountId === deal.accountId)?.name || deal.companyName || "No Company") : deal.companyName || "No Company"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {currencySymbol}{deal.value.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        {deal.createdAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                variant="ghost"
                onClick={onViewAllDeals}
                className="w-full mt-6 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              >
                View all deals <ChevronRight size={16} className="ml-1" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Pending Comms */}
      {getWidgetDefault(dashboardConfig.showPendingComms) && (readyCampaigns || []).length > 0 && (
        <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800 mt-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pending Comms</CardTitle>
              <CardDescription>Campaigns ready to be sent.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onViewComms} className="text-indigo-600">
              Manage Comms
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {readyCampaigns.map(c => (
                <div key={c.id} className="p-4 rounded-xl border border-amber-100 bg-amber-50/50 dark:bg-amber-900/10 dark:border-amber-900/30 flex justify-between items-center transition-all hover:shadow-md">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{c.name}</p>
                    <p className="text-xs text-slate-500">Target: {c.sentTo}</p>
                  </div>
                  <Badge className="bg-amber-100 text-amber-700 border-none">Ready</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* View Order Dialog from Dashboard */}
      <Dialog open={isDashboardOrderDialogOpen} onOpenChange={setIsDashboardOrderDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader className="pb-2 border-b dark:border-slate-800">
            <DialogTitle className="flex items-center gap-2">
              <span>View Order</span>
              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded">
                #{dashboardSelectedOrder?.id}
              </span>
            </DialogTitle>
            <DialogDescription>
              View specs, message threads, and change histories for this client order.
            </DialogDescription>
          </DialogHeader>
          
          {dashboardSelectedOrder && (
            <Tabs value={dashboardActiveTab} onValueChange={setDashboardActiveTab} className="flex-1 flex flex-col overflow-hidden my-2">
              <TabsList className="grid grid-cols-2 w-full bg-slate-100 dark:bg-slate-800/60 p-1 rounded-lg">
                <TabsTrigger value="details" className="flex items-center gap-1.5 text-xs">
                  <FileText size={14} /> Details
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-1.5 text-xs">
                  <History size={14} /> Log ({dashboardSelectedOrder.history?.length || 0})
                </TabsTrigger>
              </TabsList>
              
              <div className="flex-1 overflow-y-auto py-4 min-h-[320px] max-h-[450px]">
                {/* Details Tab */}
                <TabsContent value="details" className="space-y-4 mt-0 focus-visible:ring-0">
                  <div className="grid grid-cols-3 gap-4 border-b pb-4 dark:border-slate-800">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                      {(() => {
                        const status = getOrderStatus(dashboardSelectedOrder.renewalDate);
                        return (
                          <Badge 
                            className={cn(
                              "border-none px-3 py-1 text-[11px] font-semibold rounded-full",
                              status === "Active"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                : status === "Upcoming Renewal"
                                  ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                                  : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                            )}
                          >
                            {status}
                          </Badge>
                        );
                      })()}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Order Type</p>
                      <Badge className={cn(
                        "font-semibold border-none w-full text-center py-1 text-[11px]",
                        dashboardSelectedOrder.orderType === "New Order" ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300" : "bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300"
                      )}>
                        {dashboardSelectedOrder.orderType}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sales Person</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate mt-1">
                        {users.find((u: any) => u.id === dashboardSelectedOrder.salesPersonId)?.name || "Not assigned"}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Client Account</p>
                    <p className="font-semibold text-base text-slate-900 dark:text-slate-100">
                      {getAccountName(dashboardSelectedOrder.accountId)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Booking Date</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {format(new Date(dashboardSelectedOrder.orderDate), "MMMM dd, yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Renewal Date</p>
                      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        {dashboardSelectedOrder.renewalDate ? format(new Date(dashboardSelectedOrder.renewalDate), "MMMM dd, yyyy") : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contract Value</p>
                    <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-sans">
                      {currencySymbol}{dashboardSelectedOrder.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tagged Services & Assets</p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {dashboardSelectedOrder.services.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No services tagged</span>
                      ) : (
                        dashboardSelectedOrder.services.map(s => (
                          <Badge key={s} variant="secondary" className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none capitalize text-xs">
                            {s}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>

                  {dashboardSelectedOrder.comment && (
                    <div className="border-t dark:border-slate-800 pt-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Original Description</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-900/40 border dark:border-slate-800 rounded p-2.5">
                        "{dashboardSelectedOrder.comment}"
                      </p>
                    </div>
                  )}

                  <div className="border-t dark:border-slate-800 pt-4 mt-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Conversation</p>
                    <div className="space-y-2.5">
                      {(!dashboardSelectedOrder.comments || dashboardSelectedOrder.comments.length === 0) ? (
                        <div className="text-slate-400 text-xs italic">No comments yet.</div>
                      ) : (
                        dashboardSelectedOrder.comments.map((comm: any) => {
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
                                  {(() => {
                                    try {
                                      const d = new Date(comm.createdAt);
                                      if (isNaN(d.getTime())) return comm.createdAt;
                                      return format(d, "MMM dd, hh:mm a");
                                    } catch {
                                      return comm.createdAt;
                                    }
                                  })()}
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
                    Recorded stamp: {new Date(dashboardSelectedOrder.createdAt).toLocaleString()}
                  </div>
                </TabsContent>

                {/* Audit log (History) Tab */}
                <TabsContent value="history" className="space-y-3 mt-0 focus-visible:ring-0">
                  <div className="relative pl-6 border-l border-slate-200 dark:border-slate-850 space-y-4 py-2">
                    {(!dashboardSelectedOrder.history || dashboardSelectedOrder.history.length === 0) ? (
                      <p className="text-xs text-slate-400 italic">No activity logs recorded.</p>
                    ) : (
                      dashboardSelectedOrder.history.map((hist: any) => (
                        <div key={hist.id || hist.timestamp} className="relative">
                          <div className="absolute -left-[30px] top-1 bg-white dark:bg-slate-900 p-0.5 border dark:border-slate-800 rounded-full">
                            <Clock size={12} className="text-slate-400" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{hist.action}</p>
                            <p className="text-[11px] text-slate-500 leading-normal mt-0.5">{hist.details}</p>
                            <div className="flex items-center gap-1.5 mt-1 text-[9px] text-slate-400 font-semibold uppercase">
                              <span>{hist.userName}</span>
                              <span>•</span>
                              <span>
                                {(() => {
                                  try {
                                    const d = new Date(hist.timestamp);
                                    if (isNaN(d.getTime())) return hist.timestamp;
                                    return format(d, "MMM dd, yyyy 'at' hh:mm a");
                                  } catch {
                                    return hist.timestamp;
                                  }
                                })()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          )}

          <DialogFooter className="flex justify-between items-center sm:justify-between border-t pt-2 dark:border-slate-800 w-full mt-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAddingComment(!isAddingComment)} className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950 -ml-2">
              <MessageSquare size={14} /> {isAddingComment ? "Cancel Comment" : "Add Comment"}
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { setIsDashboardOrderDialogOpen(false); setDashboardActiveTab("details"); }}>
                Close
              </Button>
              <Button 
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700"
                onClick={() => {
                  setIsDashboardOrderDialogOpen(false);
                  onEditOrder?.(dashboardSelectedOrder!);
                }}
              >
                Edit Order
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
