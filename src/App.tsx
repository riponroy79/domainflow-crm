import React, { useState, useEffect, useCallback } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import { ApiService } from "./services/apiService";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  LayoutGrid,
  Zap,
  BarChart3,
  Mail,
  Settings,
  Plus,
  Search,
  Bell,
  ChevronRight,
  ChevronLeft,
  Globe,
  Server,
  TrendingUp,
  MoreVertical,
  Filter,
  Shield,
  Activity,
  Database,
  Lock,
  UserPlus,
  Globe2,
  Cpu,
  Check,
  ChevronsUpDown,
  Trash2,
  Edit,
  MoreHorizontal,
  AlertCircle,
  FileText,
  Clock,
  Key,
  Layout,
  Upload,
  Download,
  RefreshCw,
  SearchCode,
  Wand2,
  Copy,
  Map,
  ArrowRightLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileJson,
  LineChart as LineChartIcon,
  Sun,
  Moon,
  Send,
  LogIn,
  LogOut,
  Mail as MailIcon,
  Lock as LockIcon,
  User as UserIcon,
  CheckCircle2,
  XCircle,
  X,
  Camera,
  GripVertical,
  Settings2,
  BrainCircuit,
  Workflow as WorkflowIcon,
  PlusCircle,
  Info,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Ticket as TicketIcon,
  Calendar as CalendarIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { DashboardView } from "./modules/Dashboard/DashboardView";
import { LeadsView } from "./modules/Leads/LeadsView";
import { PipelineView } from "./modules/Pipeline/PipelineView";
import { AccountsView } from "./modules/Accounts/AccountsView";
import { DomainsView } from "./modules/Domains/DomainsView";
import { HostingView } from "./modules/Hosting/HostingView";
import { SEOView } from "./modules/SEO/SEOView";
import { AICopywriterView } from "./modules/AICopywriter/AICopywriterView";
import { WorkflowsView } from "./modules/Workflows/WorkflowsView";
import { WorkflowRequestsView } from "./modules/Workflows/WorkflowRequestsView";
import { WorkflowDevelopmentsView } from "./modules/Workflows/WorkflowDevelopmentsView";
import { TemplatesView } from "./modules/Templates/TemplatesView";
import { AnalyticsView } from "./modules/Analytics/AnalyticsView";
import { EmailCommsView } from "./modules/EmailComms/EmailCommsView";
import { TicketsView } from "./modules/Tickets/TicketsView";
import { CalendarView } from "./modules/Calendar/CalendarView";

import { ReportsView } from "./modules/Reports/ReportsView";
import { ReportBuilder } from "./modules/Reports/ReportBuilder";
import { ReportSchedulerView } from "./modules/Reports/ReportScheduler";

// Extracted Components
import { ConfirmationDialog } from "./components/ConfirmationDialog";
import { NavItem } from "./components/NavItem";
import { CurrencySelector } from "./modules/Pipeline/CurrencySelector";
import { SearchableSalesPersonPicker } from "./modules/Pipeline/SearchableSalesPersonPicker";
import { SearchableAccountPicker } from "./modules/Accounts/SearchableAccountPicker";
import { SortableActionItem } from "./modules/Workflows/SortableActionItem";
import {
  cn,
  getCurrencySymbol,
  safeJSONParse,
  interpolateVariables,
  generateOrderId,
} from "./lib/utils";
import { format } from "date-fns";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
  Cell,
} from "recharts";
import {
  MOCK_LEADS,
  MOCK_ACCOUNTS,
  MOCK_DEALS,
  MOCK_WORKFLOWS,
  MOCK_EMAIL_TEMPLATES,
  REVENUE_DATA,
  MOCK_USERS,
  MOCK_GROUPS,
  MOCK_LOGS,
  MOCK_BACKUPS,
  MOCK_DOMAINS,
  MOCK_HOSTING,
  MOCK_SEO,
  MOCK_KEYWORD_PERFORMANCE,
  MOCK_FORMS,
  MOCK_SLAS,
  MOCK_CONTACTS,
  MOCK_CAMPAIGNS,
  MOCK_SMTP,
  FUNNEL_DATA,
} from "./mockData";
import { LeadDetailsDialog } from "./modules/Leads/LeadDetailsDialog";
import { GoogleGenAI } from "@google/genai";
import { NewLeadDialog } from "./modules/Leads/NewLeadDialog";
import { NewAccountDialog } from "./modules/Accounts/NewAccountDialog";
import { PipelineOrderDialog } from "./modules/Pipeline/NewDealDialog";
import { NewCaseDialog } from "./modules/Workflows/NewCaseDialog";
import { WorkflowEditorDialog } from "./modules/Workflows/WorkflowEditorDialog";
import { WorkflowViewerDialog } from "./modules/Workflows/WorkflowViewerDialog";
import { CaseFormDialog } from "./modules/Workflows/CaseFormDialog";
import { ExecutingWorkflowDialog } from "./modules/Workflows/ExecutingWorkflowDialog";
import { WorkflowStepFormDialog } from "./modules/Workflows/WorkflowStepFormDialog";
import { ReviewRequestDialog } from "./modules/Workflows/ReviewRequestDialog";
import { SettingsDialog } from "./modules/Settings/SettingsDialog";
import {
  DeleteAccountConfirmation,
  EditAccountConfirmation,
} from "./modules/Accounts/AccountConfirmDialogs";
import { UserProfileDialog } from "./modules/Users/UserProfileDialog";
import { useSocket } from "./hooks/useSocket";
import { UserModal } from "./modules/Users/UserModal";
import { GroupModal } from "./modules/Users/GroupModal";
import { AddStepDialog } from "./modules/Workflows/AddStepDialog";
import { EmailTemplateEditorDialog } from "./modules/Marketing/EmailTemplateEditorDialog";
import { AccountDetailsDialog } from "./modules/Accounts/AccountDetailsDialog";
import { NewOrderDialog } from "./modules/Accounts/NewOrderDialog";
import { DomainDetailsDialog } from "./modules/Domains/DomainDetailsDialog";
import { ContactDetailsDialog } from "./modules/Contacts/ContactDetailsDialog";
import { WorkflowCaseDetailsDialog } from "./modules/Workflows/WorkflowCaseDetailsDialog";
import { MarketingEditorDialog } from "./modules/Marketing/MarketingEditorDialog";
import { OrdersView } from "./modules/Orders/OrdersView";
import { AccountWorkflowCaseDialog } from "./modules/Accounts/AccountWorkflowCaseDialog";

import { ReportViewer } from "./modules/Reports/ReportViewer";
import {
  Lead,
  LeadSettings,
  Account,
  Deal,
  Workflow,
  DealStage,
  SMTPConfig,
  WorkflowAction,
  User,
  Group,
  ActivityLog,
  Backup,
  DomainAsset,
  HostingAsset,
  SEORanking,
  SEOMapping,
  SEOSettings,
  KeywordPerformance,
  DynamicForm,
  FormField,
  FormRow,
  SLA,
  EmailTemplate,
  WorkflowRequest,
  Contact,
  AICopywriterContent,
  AICopywriterSettings,
  HostingServer,
  DomainLookupSettings,
  BrandingSettings,
  TaskPriority,
  Campaign,
  ReportTemplate,
  ReportScheduler,
  GeneratedReport,
  Order,
  OrderComment,
  OrderHistoryEntry,
  AppNotification,
  WorkflowNode,
  ExecutionStep,
  CalendarEvent,
  PrioritySLA,
} from "./types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function App() {
  const queryClient = useQueryClient();

  // Helper function to safely get steps either from legacy array or new node graph
  const getWorkflowSteps = useCallback((workflow: Workflow | null) => {
    if (!workflow) return [];
    if (workflow.steps && workflow.steps.length > 0) return workflow.steps;

    // Sort nodes based on edges for a more logical execution order in the simulation UI
    const nodes = workflow.nodes || [];
    const edges = workflow.edges || [];
    const orderedNodes: WorkflowNode[] = [];
    const visited = new Set<string>();

    // Find nodes with no incoming edges to start
    const startNodes = nodes.filter(
      (n) => !edges.some((e) => e.target === n.id),
    );

    const visit = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;

      visited.add(nodeId);
      orderedNodes.push(node);

      // Follow outgoing edges
      const outgoing = edges.filter((e) => e.source === nodeId);
      outgoing.forEach((e) => visit(e.target));
    };

    startNodes.forEach((sn) => visit(sn.id));

    // Catch any orphaned nodes
    nodes.filter((n) => !visited.has(n.id)).forEach((n) => visit(n.id));

    return orderedNodes.map((n) => ({
      id: n.id,
      type: n.data.stepConfig.type,
      config: n.data.stepConfig.config,
      formId: (n.data.stepConfig.config as any).formId,
      priority: (n.data.stepConfig.config as any).priority,
      description: n.data.description,
    }));
  }, []);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const user = safeJSONParse("crm_current_user", null);
    const token = localStorage.getItem("crm_auth_token");

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          console.warn("Session expired. Logging out.");
          localStorage.removeItem("crm_auth_token");
          localStorage.removeItem("crm_current_user");
          return null;
        }
      } catch (e) {
        localStorage.removeItem("crm_auth_token");
        return null;
      }
    }
    return user;
  });
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!currentUser && !!localStorage.getItem("crm_auth_token"),
  );
  const [isDataInitialized, setIsDataInitialized] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [isForgotPasswordDialogOpen, setIsForgotPasswordDialogOpen] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    safeJSONParse("crm_theme", "light"),
  );

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("crm_theme", JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("crm_current_user", JSON.stringify(currentUser));
  }, [currentUser]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await ApiService.login(loginForm.email, loginForm.password);
      localStorage.setItem("crm_auth_token", data.token);
      setCurrentUser(data.user);
      setIsLoggedIn(true);
      showToast("Login successful!");
    } catch (error) {
      showToast("Invalid email or password", "error");
    }
  };
  
  const handleForgotPassword = async () => {
    try {
      if (!forgotPasswordEmail || !forgotPasswordEmail.trim()) {
        showToast("Please enter an email address", "error");
        return;
      }
      await ApiService.post("forgot-password", { email: forgotPasswordEmail.trim() });
      showToast("Verification Mail Sent.");
      setIsForgotPasswordDialogOpen(false);
      setForgotPasswordEmail("");
    } catch (e: any) {
      const errMsg = e?.message || "";
      if (errMsg.toLowerCase().includes("user not found")) {
        showToast("User not found", "error");
      } else {
        showToast(errMsg || "Failed to send reset link", "error");
      }
    }
  };

  useEffect(() => {
    const verifySession = async () => {
      if (isLoggedIn) {
        try {
          await ApiService.me();
        } catch (error: any) {
          const errorMessage = error.message || "";
          if (
            errorMessage.includes("401") ||
            errorMessage.includes("403") ||
            errorMessage.includes("Token expired") ||
            errorMessage.includes("Invalid token") ||
            errorMessage.includes("TOKEN_EXPIRED") ||
            errorMessage.includes("Unauthorized")
          ) {
            handleLogout();
          }
        }
      }
    };
    verifySession();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("crm_auth_token");
    setCurrentUser(null);
    setIsLoggedIn(false);
    showToast("Logged out successfully");
  };

  // User Management State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Partial<Group> | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    password: "",
    confirmPassword: "",
    avatar: "",
  });

  const handleSaveUser = async () => {
    if (!editingUser?.name || !editingUser?.email) return;

    if (editingUser.id) {
      const existingUser = users.find((u) => u.id === editingUser.id);
      const updatedUser = {
        ...existingUser,
        ...editingUser,
        // Only update password if a new one was provided, otherwise keep existing
        password: editingUser.password || existingUser?.password,
      } as User;
      try {
        await ApiService.post("users", updatedUser);
        setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
        showToast("User updated");
      } catch (e) {
        showToast("Failed to update user", "error");
      }
    } else {
      const newUser: User = {
        ...(editingUser as User),
        id: Math.random().toString(36).substr(2, 9),
        status: "Active",
        password: editingUser.password || "password123", // Use provided or default
      };
      try {
        await ApiService.post("users", newUser);
        setUsers([...users, newUser]);
        showToast("User created");
      } catch (e) {
        showToast("Failed to create user", "error");
      }
    }
    setIsUserModalOpen(false);
  };

  const handleSaveGroup = async () => {
    if (!editingGroup?.name) return;
    if (editingGroup.id) {
      const updatedGroup = { ...editingGroup } as Group;
      try {
        await ApiService.post("groups", updatedGroup);
        setGroups(
          groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)),
        );
        showToast("Group updated");
      } catch (e) {
        showToast("Failed to update group", "error");
      }
    } else {
      const newGroup: Group = {
        ...(editingGroup as Group),
        id: Math.random().toString(36).substr(2, 9),
        permissions: editingGroup.permissions || [],
      };
      try {
        await ApiService.post("groups", newGroup);
        setGroups([...groups, newGroup]);
        showToast("Group created");
      } catch (e) {
        showToast("Failed to create group", "error");
      }
    }
    setIsGroupModalOpen(false);
  };

  const handleUpdateProfile = async () => {
    if (
      profileForm.password &&
      profileForm.password !== profileForm.confirmPassword
    ) {
      showToast("Passwords do not match", "error");
      return;
    }
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        name: profileForm.name,
        avatar: profileForm.avatar,
        password: profileForm.password || currentUser.password,
      };
      try {
        await ApiService.post("users", updatedUser);
        setCurrentUser(updatedUser);
        setUsers(users.map((u) => (u.id === currentUser.id ? updatedUser : u)));
        showToast("Profile updated");
        setIsProfileModalOpen(false);
      } catch (e) {
        showToast("Failed to update profile", "error");
      }
    }
  };

  // Contact States moved to App scope for global accessibility
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [newContactForm, setNewContactForm] = useState<Partial<Contact>>({});
  const [selectedContactForDetail, setSelectedContactForDetail] =
    useState<Contact | null>(null);
  const [isContactDetailOpen, setIsContactDetailOpen] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Persistence State
  const [leads, setLeads] = useState<Lead[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [backups, setBackups] = useState<Backup[]>([]);
  const [domains, setDomains] = useState<DomainAsset[]>([]);
  const [hosting, setHosting] = useState<HostingAsset[]>([]);
  const [seoRankings, setSeoRankings] = useState<SEORanking[]>([]);
  const [keywordPerformance, setKeywordPerformance] = useState<
    KeywordPerformance[]
  >([]);
  const [seoMappings, setSeoMappings] = useState<SEOMapping[]>([]);
  const [forms, setForms] = useState<DynamicForm[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [slas, setSlas] = useState<SLA[]>([]);
  const [workflowRequests, setWorkflowRequests] = useState<WorkflowRequest[]>(
    [],
  );
  const [aiCopywriterHistory, setAiCopywriterHistory] = useState<
    AICopywriterContent[]
  >([]);
  const [reportTemplates, setReportTemplates] = useState<ReportTemplate[]>([]);
  const [reportSchedulers, setReportSchedulers] = useState<ReportScheduler[]>(
    [],
  );
  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>(
    [],
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  // Permission Helper
  const hasPermission = (permissionPath: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === "Admin") return true;

    const userGroup = groups.find((g) => g.id === currentUser.groupId);
    if (!userGroup) {
      // Fallback for demo users without a group
      if (currentUser.role === "SEO" && permissionPath.startsWith("seo:"))
        return true;
      if (
        currentUser.role === "Sales" &&
        (permissionPath.startsWith("pipeline:") ||
          permissionPath.startsWith("leads:"))
      )
        return true;
      if (
        currentUser.role === "Support" &&
        (permissionPath.startsWith("accounts:") ||
          permissionPath.startsWith("hosting:"))
      )
        return true;
      if (permissionPath === "dashboard:view" || permissionPath === "calendar:view") return true; // Everyone can see dashboard and calendar by default
      return false;
    }

    return userGroup.permissions.includes(permissionPath);
  };

  // Real-time updates handler
  useSocket((data) => {
    const { entity, action, id, data: payload } = data;

    if (action === "upsert") {
      switch (entity) {
        case "leads":
          setLeads((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "accounts":
          setAccounts((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "contacts":
          setContacts((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "deals":
          setDeals((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "workflows":
          setWorkflows((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "workflow_requests":
          setWorkflowRequests((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "orders":
          setOrders((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "users":
          setUsers((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "groups":
          setGroups((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
        case "tickets":
          queryClient.invalidateQueries({ queryKey: ["tickets"] });
          break;
        case "ticket_messages":
          queryClient.invalidateQueries({ queryKey: ["ticket_messages"] });
          break;
        case "notifications":
          setNotifications((prev) =>
            prev.some((it) => it.id === id)
              ? prev.map((it) => (it.id === id ? payload : it))
              : [...prev, payload],
          );
          break;
      }
    } else if (action === "delete") {
      switch (entity) {
        case "leads":
          setLeads((prev) => prev.filter((it) => it.id !== id));
          break;
        case "accounts":
          setAccounts((prev) => prev.filter((it) => it.id !== id));
          break;
        case "contacts":
          setContacts((prev) => prev.filter((it) => it.id !== id));
          break;
        case "deals":
          setDeals((prev) => prev.filter((it) => it.id !== id));
          break;
        case "workflows":
          setWorkflows((prev) => prev.filter((it) => it.id !== id));
          break;
        case "workflow_requests":
          setWorkflowRequests((prev) => prev.filter((it) => it.id !== id));
          break;
        case "orders":
          setOrders((prev) => prev.filter((it) => it.id !== id));
          break;
        case "notifications":
          setNotifications((prev) => prev.filter((it) => it.id !== id));
          break;
      }
    } else if (action === "batch") {
      // For batch updates, it's safer to re-fetch if we don't have the payload
      // But for small updates, we could just ignore or wait for next fetch
      console.log(`Batch update for ${entity} - background refresh suggested`);
    }
  });

  const [seoSettings, setSeoSettings] = useState<SEOSettings>(() =>
    safeJSONParse("seo_settings", {
      defaultTool: "Proxy",
      searchDepth: 1,
      ukLocalization: true,
      proxyRotation: ["CORSProxy", "AllOrigins", "Codetabs"],
    }),
  );

  const [pipelineSettings, setPipelineSettings] = useState(() =>
    safeJSONParse("pipeline_settings", {
      stages: ["Lead", "Discovery", "Proposal", "Negotiation", "Closed Won", "Closed Lost"],
      lostReasons: ["Price", "Competitor", "No Need", "Not Responsive", "Project Cancelled"],
    }),
  );

  const [dashboardConfig, setDashboardConfig] = useState(() =>
    safeJSONParse("crm_dashboard_config", {
      showRevenue: true,
      showLeads: true,
      showDomainSales: true,
      showHosting: true,
      showRevenueChart: true,
      showRecentDeals: true,
      showPendingComms: true,
      showWorkflowDevs: false,
      trackWorkflowDevsStatus: {
        pending: true,
        completed: true,
        inProgress: true,
      },
      showWorkflowInbox: false,
      trackWorkflowInboxStatus: {
        pending: true,
        completed: true,
        inProgress: true,
      },
      showAccountList: false,
      trackAccountStatus: {
        active: true,
        inactive: false,
        suspended: false,
        pending: false,
      },
    }),
  );

  useEffect(() => {
    localStorage.setItem(
      "crm_dashboard_config",
      JSON.stringify(dashboardConfig),
    );
  }, [dashboardConfig]);

  const [sessionTypes, setSessionTypes] = useState<string[]>(() => 
    safeJSONParse("crm_session_types", ["Technical Session", "Meeting", "Call", "Internal"])
  );

  useEffect(() => {
    localStorage.setItem("crm_session_types", JSON.stringify(sessionTypes));
  }, [sessionTypes]);

  // Initial Load & Bootstrapping
  useEffect(() => {
    if (!isLoggedIn) return;
    const initData = async () => {
      try {
        const [
          dbLeads,
          dbAccounts,
          dbContacts,
          dbDeals,
          dbWorkflows,
          dbUsers,
          dbGroups,
          dbLogs,
          dbBackups,
          dbDomains,
          dbHosting,
          dbSeo,
          dbKeywordPerf,
          dbSeoMap,
          dbForms,
          dbTemplates,
          dbSlas,
          dbRequests,
          dbAiHistory,
          dbSettings,
          dbReportTemplates,
          dbReportSchedulers,
          dbGeneratedReports,
          dbOrders,
          dbNotifications,
          dbSmtps,
          dbCampaigns,
          dbEvents,
        ] = await Promise.all([
          ApiService.get<Lead>("leads"),
          ApiService.get<Account>("accounts"),
          ApiService.get<Contact>("contacts"),
          ApiService.get<Deal>("deals"),
          ApiService.get<Workflow>("workflows"),
          ApiService.get<User>("users"),
          ApiService.get<Group>("groups"),
          ApiService.get<ActivityLog>("activity_logs"),
          ApiService.get<Backup>("backups"),
          ApiService.get<DomainAsset>("domain_assets"),
          ApiService.get<HostingAsset>("hosting_assets"),
          ApiService.get<SEORanking>("seo_rankings"),
          ApiService.get<KeywordPerformance>("keyword_performance"),
          ApiService.get<SEOMapping>("seo_mappings"),
          ApiService.get<DynamicForm>("dynamic_forms"),
          ApiService.get<EmailTemplate>("email_templates"),
          ApiService.get<SLA>("slas"),
          ApiService.get<WorkflowRequest>("workflow_requests"),
          ApiService.get<AICopywriterContent>("ai_copywriter_history"),
          ApiService.get<{ id: string; value: any }>("settings"),
          ApiService.get<ReportTemplate>("report_templates"),
          ApiService.get<ReportScheduler>("report_schedulers"),
          ApiService.get<GeneratedReport>("generated_reports"),
          ApiService.get<Order>("orders"),
          ApiService.get<AppNotification>("notifications"),
          ApiService.get<SMTPConfig>("smtp_configs"),
          ApiService.get<Campaign>("campaigns"),
          ApiService.get<CalendarEvent>("calendar_events"),
        ]);

        // Apply settings
        dbSettings.forEach((s) => {
          if (s.id === "branding") setBranding(s.value);
          if (s.id === "security") setSecurity(s.value);
          if (s.id === "retention") setRetention(s.value);
          if (s.id === "services") setAvailableServices(s.value);
          if (s.id === "statuses") setAvailableStatuses(s.value);
          if (s.id === "hosting_servers") setHostingServers(s.value);
          if (s.id === "lookup_settings") setLookupSettings(s.value);
          if (s.id === "ai_copywriter_settings")
            setAiCopywriterSettings(s.value);
          if (s.id === "account_id_settings") setAccountIdSettings(s.value);
          if (s.id === "workflow_case_id_settings")
            setWorkflowCaseIdSettings(s.value);
          if (s.id === "order_id_settings") setOrderIdSettings(s.value);
          if (s.id === "lead_settings") setLeadSettings(s.value);
          if (s.id === "seo_settings") setSeoSettings(s.value);
          if (s.id === "system_smtp") setSystemSmtp(s.value);
          if (s.id === "pipeline_settings") setPipelineSettings(s.value);
        });

        // Add some sample notifications if none exist
        if (dbNotifications.length === 0 && currentUser) {
          const sampleNotifications: AppNotification[] = [
            {
              id: "n1",
              userId: currentUser.id,
              title: "Welcome to DomainFlow",
              message: "Check out your dashboard to see latest activities.",
              type: "Info",
              isRead: false,
              createdAt: new Date().toISOString(),
            },
            {
              id: "n2",
              userId: currentUser.id,
              title: "Task Assigned",
              message: "A new SEO audit task has been assigned to you.",
              type: "Task",
              isRead: false,
              createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
            },
          ];
          await ApiService.batch("notifications", sampleNotifications);
          setNotifications(sampleNotifications);
        } else {
          setNotifications(dbNotifications);
        }
        setLeads(dbLeads);
        setAccounts(dbAccounts);
        setContacts(dbContacts);
        setDeals(dbDeals);
        setWorkflows(dbWorkflows);
        setUsers(dbUsers);
        setGroups(dbGroups);
        setLogs(dbLogs);
        setBackups(dbBackups);
        setDomains(dbDomains);
        setHosting(dbHosting);
        setSeoRankings(dbSeo);
        setKeywordPerformance(dbKeywordPerf);
        setSeoMappings(dbSeoMap);
        setForms(dbForms);
        setEmailTemplates(dbTemplates);
        setSlas(dbSlas);
        setWorkflowRequests(dbRequests);
        setAiCopywriterHistory(dbAiHistory);
        setReportTemplates(dbReportTemplates);
        setReportSchedulers(dbReportSchedulers);
        setGeneratedReports(dbGeneratedReports);
        setOrders(dbOrders || []);
        setEvents(dbEvents || []);
        setSmtpConfigs(dbSmtps);
        setCampaigns(dbCampaigns);
        setIsDataInitialized(true);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        if (
          errorMessage.includes("401") ||
          errorMessage.includes("403") ||
          errorMessage.includes("Token expired") ||
          errorMessage.includes("Invalid token") ||
          errorMessage.includes("TOKEN_EXPIRED") ||
          errorMessage === "Unauthorized"
        ) {
          handleLogout();
        } else {
          console.error("Failed to initialize data:", error);
        }
      }
    };
    initData();
  }, [isLoggedIn]);

  const [ticketSlaSettings, setTicketSlaSettings] = useState<PrioritySLA[]>(() =>
    safeJSONParse("crm_ticket_sla_settings", [
      { priority: "Critical", duration: 4, violationColor: "#ef4444" },
      { priority: "High", duration: 12, violationColor: "#f97316" },
      { priority: "Medium", duration: 24, violationColor: "#eab308" },
      { priority: "Low", duration: 72, violationColor: "#22c55e" },
    ]),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "ticket_sla_settings",
      value: ticketSlaSettings,
    }).catch((err) => console.error("Failed to auto-save ticket SLA settings:", err));
    localStorage.setItem("crm_ticket_sla_settings", JSON.stringify(ticketSlaSettings));
  }, [ticketSlaSettings, isLoggedIn, isDataInitialized]);

  const [aiCopywriterSettings, setAiCopywriterSettings] =
    useState<AICopywriterSettings>(() =>
      safeJSONParse("crm_ai_copywriter_settings", {
        defaultModel: "gemini-3-flash-preview",
      }),
    );

  useEffect(() => {
    if (aiCopywriterHistory.length > 0 && isLoggedIn) {
      ApiService.post("settings", {
        id: "ai_copywriter_history_count",
        value: aiCopywriterHistory.length,
      });
    }
  }, [aiCopywriterHistory, isLoggedIn]);

  const [branding, setBranding] = useState<BrandingSettings>(() =>
    safeJSONParse("crm_branding", {
      appName: "DomainFlow CRM",
      tagline: "Streamline your digital assets",
      logo: "",
      themeColor: "#4f46e5",
      copyright: "© 2024 DomainFlow CRM. All rights reserved.",
      defaultCurrency: "USD",
      currencySymbol: "$",
    }),
  );

  const [lookupSettings, setLookupSettings] = useState<DomainLookupSettings>(
    () =>
      safeJSONParse("crm_lookup_settings", {
        registrarExpiryHours: 24,
        registrarBucketRange: 10,
        registrarWaitMinutes: 5,
        mxRecordsMinutes: 10,
        dnsRecordMinutes: 10,
        nameserverMinutes: 10,
      }),
  );

  const [retention, setRetention] = useState(() =>
    safeJSONParse("crm_retention", {
      reports: 30,
      backups: 90,
      logs: 365,
    }),
  );

  const [security, setSecurity] = useState(() =>
    safeJSONParse("crm_security", {
      failedThreshold: 5,
      lockoutWindow: 30,
      blockedIPs: ["192.168.1.100"],
      whitelistedIPs: ["127.0.0.1"],
    }),
  );

  const [availableServices, setAvailableServices] = useState<string[]>(() =>
    safeJSONParse("crm_services", ["Domain", "Hosting", "SEO"]),
  );

  const [availableStatuses, setAvailableStatuses] = useState<string[]>(() =>
    safeJSONParse("crm_statuses", [
      "Active",
      "Suspended",
      "Transfer Away",
      "Expired",
    ]),
  );

  const [hostingServers, setHostingServers] = useState<HostingServer[]>(() =>
    safeJSONParse("crm_hosting_servers", [
      {
        id: "s1",
        name: "Primary UK Node",
        host: "185.23.44.11",
        apiKey: "sk_live_v2_f83h",
      },
      { id: "s2", name: "US Backup Cluster", host: "192.99.10.45" },
    ]),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "ai_copywriter_settings",
      value: aiCopywriterSettings,
    }).catch((err) => console.error("Failed to auto-save AI settings:", err));
  }, [aiCopywriterSettings, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "lookup_settings",
      value: lookupSettings,
    }).catch((err) =>
      console.error("Failed to auto-save lookup settings:", err),
    );
  }, [lookupSettings, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", { id: "branding", value: branding }).catch(
      (err) => console.error("Failed to auto-save branding:", err),
    );
  }, [branding, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", { id: "security", value: security }).catch(
      (err) => console.error("Failed to auto-save security:", err),
    );
  }, [security, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", { id: "retention", value: retention }).catch(
      (err) => console.error("Failed to auto-save retention:", err),
    );
  }, [retention, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "services",
      value: availableServices,
    }).catch((err) => console.error("Failed to auto-save services:", err));
  }, [availableServices, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "statuses",
      value: availableStatuses,
    }).catch((err) => console.error("Failed to auto-save statuses:", err));
  }, [availableStatuses, isLoggedIn, isDataInitialized]);

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "hosting_servers",
      value: hostingServers,
    }).catch((err) =>
      console.error("Failed to auto-save hosting servers:", err),
    );
  }, [hostingServers, isLoggedIn, isDataInitialized]);

  // Toast State
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Confirmation Dialog State
  const [confirmation, setConfirmation] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const confirmAction = (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => {
    setConfirmation({ isOpen: true, title, description, onConfirm });
  };
  const [isAddStepDialogOpen, setIsAddStepDialogOpen] = useState(false);
  const [isEmailSearchOpen, setIsEmailSearchOpen] = useState(false);
  const [newStepType, setNewStepType] =
    useState<WorkflowAction["type"]>("Email");
  const [newStepConfig, setNewStepConfig] = useState("");
  const [newStepPriority, setNewStepPriority] =
    useState<TaskPriority>("Medium");

  const handleAddStep = () => {
    if (selectedWorkflow) {
      const config: any = {};
      if (newStepType === "Email")
        config.template = newStepConfig || "Welcome Email";
      else if (newStepType === "Wait")
        config.duration = newStepConfig || "1 day";
      else if (newStepType === "Task")
        config.title = newStepConfig || "New Task";
      else if (newStepType === "AssignTo") {
        const [type, id] = newStepConfig.split(":");
        config.assignType = type || "User";
        config.assigneeId = id || "";
      } else if (newStepType === "Condition") {
        config.logicalOperator = "AND";
        config.rules = [
          { field: "status", operator: "equals", value: "Qualified" },
        ];
      } else if (newStepType === "UserInteraction") {
        config.interactionType = "FormSubmission";
        config.instruction = "Please review findings and submit.";
      } else if (newStepType === "Form") {
        config.formId = newStepConfig || "";
      } else config.status = newStepConfig || "Qualified";

      const newAction: WorkflowAction = {
        id: Math.random().toString(36).substr(2, 9),
        type: newStepType,
        config,
        priority: newStepType === "Task" ? newStepPriority : undefined,
        formId: newStepType === "Form" ? newStepConfig || "" : undefined,
      };

      if (newStepType === "Condition") {
        newAction.yesActions = [];
        newAction.noActions = [];
      }

      setSelectedWorkflow({
        ...selectedWorkflow,
        steps: [...(selectedWorkflow.steps || []), newAction],
      });
      setIsAddStepDialogOpen(false);
      setNewStepConfig("");
      showToast(`Added ${newStepType} step`);
    }
  };

  const handleSaveWorkflow = (updated?: Workflow) => {
    const wToSave = updated || selectedWorkflow;
    if (wToSave) {
      if (!wToSave.name || wToSave.name.trim() === "") {
        showToast("Workflow Name cannot be empty.", "error");
        return;
      }

      // If we published, we might need to deactivate old versions in the state
      if (!wToSave.isDraft && wToSave.isActive) {
        setWorkflows((prev) =>
          prev.map((w) =>
            w.canonicalId === wToSave.canonicalId && w.id !== wToSave.id
              ? { ...w, isActive: false }
              : w,
          ),
        );
      }

      if (workflows.find((w) => w.id === wToSave.id)) {
        setWorkflows((prev) =>
          prev.map((w) => (w.id === wToSave.id ? wToSave : w)),
        );
        showToast("Workflow updated successfully!");
      } else {
        setWorkflows((prev) => [wToSave, ...prev]);
        showToast("Workflow saved successfully!");
      }

      // Final persistence
      ApiService.post("workflows", wToSave).catch((e) =>
        console.error("Persistence failed", e),
      );
    }
    setIsWorkflowEditorOpen(false);
  };
  const [accountIdSettings, setAccountIdSettings] = useState(() =>
    safeJSONParse("account_id_settings", {
      prefix: "ACC",
      includeYear: true,
      includeMonth: true,
      includeDate: true,
      prefixSeparator: "-",
      dateSeparator: "-",
      zeroCount: 3,
      nextNumber: 1,
    }),
  );

  const [sessionIdSettings, setSessionIdSettings] = useState(() =>
    safeJSONParse("session_id_settings", {
      prefix: "SESS",
      includeYear: true,
      includeMonth: true,
      includeDate: true,
      prefixSeparator: "-",
      dateSeparator: "-",
      zeroCount: 3,
      nextNumber: 1,
    }),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "account_id_settings",
      value: accountIdSettings,
    }).catch((err) =>
      console.error("Failed to auto-save account ID settings:", err),
    );
    ApiService.post("settings", {
      id: "session_id_settings",
      value: sessionIdSettings,
    }).catch((err) =>
      console.error("Failed to auto-save session ID settings:", err),
    );
  }, [accountIdSettings, sessionIdSettings, isLoggedIn, isDataInitialized]);

  const [workflowCaseIdSettings, setWorkflowCaseIdSettings] = useState(() =>
    safeJSONParse("workflow_case_id_settings", {
      prefix: "CAS",
      includeYear: true,
      includeMonth: true,
      includeDate: true,
      prefixSeparator: "-",
      dateSeparator: "-",
      zeroCount: 3,
      nextNumber: 1,
    }),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "workflow_case_id_settings",
      value: workflowCaseIdSettings,
    }).catch((err) =>
      console.error("Failed to auto-save workflow case ID settings:", err),
    );
  }, [workflowCaseIdSettings, isLoggedIn, isDataInitialized]);

  const generateWorkflowCaseId = () => {
    const s = workflowCaseIdSettings;
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const date = now.getDate().toString().padStart(2, "0");

    let id = s.prefix || "CAS";
    if (s.includeYear || s.includeMonth || s.includeDate) {
      id += s.prefixSeparator || "";
      if (s.includeYear) id += year;
      if (s.includeMonth) id += month;
      if (s.includeDate) id += date;
      id += s.dateSeparator || "";
    } else if (s.prefixSeparator) {
      id += s.prefixSeparator;
    }

    id += s.nextNumber.toString().padStart(s.zeroCount || 3, "0");
    return id;
  };

  const [orderIdSettings, setOrderIdSettings] = useState(() =>
    safeJSONParse("order_id_settings", {
      prefix: "ORD",
      includeYear: true,
      includeMonth: true,
      includeDate: true,
      prefixSeparator: "-",
      dateSeparator: "-",
      zeroCount: 3,
      nextNumber: 1,
    }),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "order_id_settings",
      value: orderIdSettings,
    }).catch((err) =>
      console.error("Failed to auto-save order ID settings:", err),
    );
  }, [orderIdSettings, isLoggedIn, isDataInitialized]);

  const generateAccountId = () => {
    const s = accountIdSettings;
    const now = new Date();
    let datePart = "";
    if (s.includeYear !== false) datePart += now.toISOString().substring(2, 4);
    if (s.includeMonth !== false) datePart += now.toISOString().substring(5, 7);
    if (s.includeDate !== false) datePart += now.toISOString().substring(8, 10);

    let res = s.prefix || "";
    if (res && datePart && s.prefixSeparator) res += s.prefixSeparator;
    res += datePart;
    if (res && s.dateSeparator) res += s.dateSeparator;
    res += String(s.nextNumber).padStart(s.zeroCount || 3, "0");
    return res;
  };

  const [leadSettings, setLeadSettings] = useState<LeadSettings>(() =>
    safeJSONParse("lead_settings", {
      statuses: ["New", "Contacted", "Qualified", "Disqualified"],
      sources: ["Website", "Referral", "Cold Call", "LinkedIn", "Other"],
    }),
  );

  useEffect(() => {
    if (!isLoggedIn || !isDataInitialized) return;
    ApiService.post("settings", {
      id: "lead_settings",
      value: leadSettings,
    }).catch((err) => console.error("Failed to auto-save lead settings:", err));
  }, [leadSettings, isLoggedIn, isDataInitialized]);

  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    source: leadSettings.sources[0] || "Website",
  });
  const [newAccountForm, setNewAccountForm] = useState<{
    accountId: string;
    name: string;
    services: string[];
    status: string;
    salesPersonId?: string;
  }>({ accountId: "", name: "", services: [], status: "Active", salesPersonId: "" });
  const [newDealForm, setNewDealForm] = useState({
    title: "",
    company: "",
    value: "",
    stage: "Lead",
    salesPersonId: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const handleAddLead = async () => {
    const newLead: Lead = {
      id: Math.random().toString(36).substr(2, 9),
      ...newLeadForm,
      status: leadSettings.statuses[0] || "New",
      createdAt: new Date().toISOString().split("T")[0],
      activities: [
        {
          id: Math.random().toString(36).substr(2, 9),
          action: "Lead Created",
          user: currentUser?.name || "System",
          timestamp: new Date().toLocaleString(),
        },
      ],
    };
    try {
      await ApiService.post("leads", newLead);
      setLeads([newLead, ...leads]);
      setIsNewLeadDialogOpen(false);
      setNewLeadForm({
        name: "",
        email: "",
        company: "",
        source: leadSettings.sources[0] || "Website",
      });
      showToast("Lead added successfully!");
    } catch (e) {
      showToast("Failed to save lead", "error");
    }
  };

  const handleAddClient = async () => {
    if (selectedAccount) {
      // Edit existing account
      const updatedAccount = {
        ...selectedAccount,
        accountId: newAccountForm.accountId || selectedAccount.accountId,
        name: newAccountForm.name,
        services: newAccountForm.services,
        status: newAccountForm.status,
        salesPersonId: newAccountForm.salesPersonId,
      };
      try {
        await ApiService.post("accounts", updatedAccount);
        setAccounts(
          accounts.map((acc) =>
            acc.id === updatedAccount.id ? updatedAccount : acc,
          ),
        );
        showToast("Account updated successfully!");
      } catch (e) {
        showToast("Failed to update account", "error");
      }
    } else {
      // Add new account
      const generatedId = generateAccountId();
      const newAccount: Account = {
        id: Math.random().toString(36).substr(2, 9),
        accountId: generatedId,
        name: newAccountForm.name,
        services: newAccountForm.services || [],
        totalSpent: 0,
        lastContacted: new Date().toISOString().split("T")[0],
        status: newAccountForm.status || "Active",
        salesPersonId: newAccountForm.salesPersonId,
      };
      try {
        await ApiService.post("accounts", newAccount);
        setAccounts([newAccount, ...accounts]);
        setAccountIdSettings((prev: any) => ({
          ...prev,
          nextNumber: prev.nextNumber + 1,
        }));
        showToast("Account added successfully!");
      } catch (e) {
        showToast("Failed to save account", "error");
      }
    }
    setIsNewAccountDialogOpen(false);
    setNewAccountForm({
      accountId: "",
      name: "",
      services: [],
      status: "Active",
      salesPersonId: "",
    });
    setSelectedAccount(null);
  };

  const handleAddDeal = async () => {
    if (!newDealForm.title || !newDealForm.value) {
      showToast("Please fill in all fields", "error");
      return;
    }

    if (selectedDeal) {
      const existingDeal = deals.find((d) => d.id === selectedDeal);
      if (!existingDeal) return;

      const changes: string[] = [];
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
      const symbol = getCurrencySymbol(
        branding?.defaultCurrency || "GBP",
        branding?.currencySymbol,
      );

      if (existingDeal.title !== newDealForm.title) {
        changes.push(
          `• Title: "${existingDeal.title || "—"}" ➔ "${newDealForm.title || "—"}"`,
        );
      }

      const newCo = newDealForm.company || "";
      const oldCo = existingDeal.companyName || "";
      if (oldCo !== newCo) {
        changes.push(`• Company Name: "${oldCo || "—"}" ➔ "${newCo || "—"}"`);
      }

      const newVal = Number(newDealForm.value) || 0;
      const oldVal = existingDeal.value || 0;
      if (oldVal !== newVal) {
        changes.push(
          `• Value: ${symbol}${oldVal.toLocaleString()} ➔ ${symbol}${newVal.toLocaleString()}`,
        );
      }

      if (existingDeal.stage !== newDealForm.stage) {
        changes.push(
          `• Pipeline Stage: "${existingDeal.stage || "—"}" ➔ "${newDealForm.stage || "—"}"`,
        );
      }

      if (existingDeal.accountId !== newDealForm.accountId) {
        const oldAccName =
          accounts.find((a) => a.id === existingDeal.accountId)?.name ||
          "No Account";
        const newAccName =
          accounts.find((a) => a.id === newDealForm.accountId)?.name ||
          "No Account";
        changes.push(`• Link to Account: "${oldAccName}" ➔ "${newAccName}"`);
      }

      if (existingDeal.salesPersonId !== newDealForm.salesPersonId) {
        const oldSalesName =
          users.find((u) => u.id === existingDeal.salesPersonId)?.name ||
          "Unassigned";
        const newSalesName =
          users.find((u) => u.id === newDealForm.salesPersonId)?.name ||
          "Unassigned";
        changes.push(`• Sales Person: "${oldSalesName}" ➔ "${newSalesName}"`);
      }

      if (
        (existingDeal.contactName || "") !== (newDealForm.contactName || "")
      ) {
        changes.push(
          `• Contact Name: "${existingDeal.contactName || "—"}" ➔ "${newDealForm.contactName || "—"}"`,
        );
      }

      if (
        (existingDeal.contactEmail || "") !== (newDealForm.contactEmail || "")
      ) {
        changes.push(
          `• Contact Email: "${existingDeal.contactEmail || "—"}" ➔ "${newDealForm.contactEmail || "—"}"`,
        );
      }

      if (
        (existingDeal.contactPhone || "") !== (newDealForm.contactPhone || "")
      ) {
        changes.push(
          `• Contact Phone: "${existingDeal.contactPhone || "—"}" ➔ "${newDealForm.contactPhone || "—"}"`,
        );
      }

      const actionText =
        changes.length > 0
          ? `Deal updated:\n${changes.join("\n")}`
          : "Deal updated (no fields changed)";

      const updatedDeal = {
        ...existingDeal,
        title: newDealForm.title,
        companyName: newDealForm.company,
        value: Number(newDealForm.value),
        stage: newDealForm.stage,
        accountId: newDealForm.accountId,
        salesPersonId: newDealForm.salesPersonId,
        contactName: newDealForm.contactName,
        contactEmail: newDealForm.contactEmail,
        contactPhone: newDealForm.contactPhone,
        activities: [
          ...(existingDeal.activities || []),
          {
            id: Math.random().toString(36).substr(2, 9),
            action: actionText,
            user: currentUser?.name || "Unknown User",
            timestamp: new Date().toLocaleString(),
          },
        ],
      };

      if (newDealForm.stage === (pipelineSettings?.lostStage ?? "Closed Lost") && existingDeal.stage !== (pipelineSettings?.lostStage ?? "Closed Lost")) {
        setDealToMarkLost(updatedDeal);
        setIsLostDialogOpen(true);
        setIsNewDealDialogOpen(false);
        return;
      }

      try {
        await ApiService.post("deals", updatedDeal);
        setDeals((prev) =>
          prev.map((d) => (d.id === selectedDeal ? updatedDeal : d)),
        );
        queryClient.invalidateQueries({ queryKey: ["deals"] });
        showToast("Deal updated successfully!");
      } catch (e) {
        showToast("Failed to update deal", "error");
      }
    } else {
      const newDeal: Deal = {
        id: Math.random().toString(36).substr(2, 9),
        title: newDealForm.title,
        companyName: newDealForm.company,
        value: Number(newDealForm.value),
        stage: newDealForm.stage as any,
        accountId: newDealForm.accountId,
        salesPersonId: newDealForm.salesPersonId,
        contactName: newDealForm.contactName,
        contactEmail: newDealForm.contactEmail,
        contactPhone: newDealForm.contactPhone,
        leadId: "1", // Mock lead ID
        createdAt: new Date().toISOString().split("T")[0],
        activities: [
          {
            id: Math.random().toString(36).substr(2, 9),
            action: "Deal created",
            user: currentUser?.name || "Unknown User",
            timestamp: new Date().toLocaleString(),
          },
        ],
      };

      if (newDeal.stage === (pipelineSettings?.lostStage ?? "Closed Lost")) {
        setDealToMarkLost(newDeal);
        setIsLostDialogOpen(true);
        setIsNewDealDialogOpen(false);
        return;
      }

      try {
        await ApiService.post("deals", newDeal);
        setDeals((prev) => [newDeal, ...prev]);
        queryClient.invalidateQueries({ queryKey: ["deals"] });
        showToast("Deal created successfully!");
      } catch (e) {
        showToast("Failed to save deal", "error");
      }
    }
    setIsNewDealDialogOpen(false);
    setSelectedDeal(null);
    setNewDealForm({
      title: "",
      company: "",
      value: "",
      stage: "Lead",
      salesPersonId: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
    });
  };

  const handleUpdateLead = async (updatedLead: Lead) => {
    try {
      const originalLead = leads.find((l) => l.id === updatedLead.id);
      let finalLead = { ...updatedLead };

      if (originalLead) {
        const newActivities = [...(updatedLead.activities || [])];
        const changes: string[] = [];

        if (originalLead.name !== updatedLead.name)
          changes.push(`Name: ${originalLead.name} -> ${updatedLead.name}`);
        if (originalLead.company !== updatedLead.company)
          changes.push(
            `Company: ${originalLead.company} -> ${updatedLead.company}`,
          );
        if (originalLead.email !== updatedLead.email)
          changes.push(`Email: ${originalLead.email} -> ${updatedLead.email}`);
        if (originalLead.phone !== updatedLead.phone)
          changes.push(
            `Phone: ${originalLead.phone || "N/A"} -> ${updatedLead.phone || "N/A"}`,
          );
        if (originalLead.status !== updatedLead.status)
          changes.push(
            `Status: ${originalLead.status} -> ${updatedLead.status}`,
          );
        if (originalLead.source !== updatedLead.source)
          changes.push(
            `Source: ${originalLead.source} -> ${updatedLead.source}`,
          );

        const oldCommentsLength = originalLead.comments?.length || 0;
        const newCommentsLength = updatedLead.comments?.length || 0;
        if (newCommentsLength > oldCommentsLength) {
          changes.push(
            `Added ${newCommentsLength - oldCommentsLength} comment(s)`,
          );
        }

        if (changes.length > 0) {
          newActivities.push({
            id: Math.random().toString(36).substr(2, 9),
            action: `Updated: ${changes.join(", ")}`,
            user: currentUser?.name || "System",
            timestamp: new Date().toLocaleString(),
          });
          finalLead.activities = newActivities;
        }
      }

      await ApiService.post("leads", finalLead);
      setLeads((prev) =>
        prev.map((l) => (l.id === finalLead.id ? finalLead : l)),
      );
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      showToast("Lead updated successfully!");
    } catch (e) {
      showToast("Failed to update lead", "error");
    }
  };

  const handleConvertToDeal = async (lead: Lead) => {
    const qualifiedLead = { ...lead, status: "Qualified" };
    const newActivities = [...(qualifiedLead.activities || [])];
    newActivities.push({
      id: Math.random().toString(36).substr(2, 9),
      action: "Converted to Deal and moved to Pipeline",
      user: currentUser?.name || "System",
      timestamp: new Date().toLocaleString(),
    });
    qualifiedLead.activities = newActivities;

    // Create new deal
    const newDeal: Deal = {
      id: Math.random().toString(36).substr(2, 9),
      title: `${lead.company} - New Deal`,
      value: 0,
      stage: "Lead",
      leadId: lead.id,
      contactName: lead.name,
      contactEmail: lead.email,
      contactPhone: lead.phone,
      companyName: lead.company,
      createdAt: new Date().toISOString().split("T")[0],
      activities: [
        {
          id: Math.random().toString(36).substr(2, 9),
          action: "Converted from Lead",
          user: currentUser?.name || "System",
          timestamp: new Date().toLocaleString(),
        },
      ],
    };

    try {
      await Promise.all([
        ApiService.post("leads", qualifiedLead),
        ApiService.post("deals", newDeal),
      ]);

      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? qualifiedLead : l)),
      );
      setDeals((prev) => [newDeal, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      showToast("Lead qualified and moved to Pipeline!");
    } catch (e) {
      showToast("Failed to convert lead to deal", "error");
    }
  };

  // Helper constants
  const getCurrencySymbol = (currency: string, customSymbol?: string) => {
    if (customSymbol) return customSymbol;
    switch (currency) {
      case "USD":
        return "$";
      case "EUR":
        return "€";
      case "GBP":
        return "£";
      default:
        return "£";
    }
  };

  const handleEditDealInPipeline = (deal: Deal) => {
    setNewDealForm({
      title: deal.title,
      company: deal.companyName || "", // Default or look up if possible
      value: (deal.value || 0).toString(),
      stage: deal.stage,
      accountId: deal.accountId || "",
      salesPersonId: deal.salesPersonId || "",
      contactName: deal.contactName || "",
      contactEmail: deal.contactEmail || "",
      contactPhone: deal.contactPhone || "",
    });
    setSelectedDeal(deal.id);
    setIsNewDealDialogOpen(true);
  };
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isLeadDialogOpen, setIsLeadDialogOpen] = useState(false);
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const [selectedAccountDomain, setSelectedAccountDomain] =
    useState<DomainAsset | null>(null);
  const [selectedAccountContact, setSelectedAccountContact] =
    useState<Contact | null>(null);
  const [selectedAccountWorkflowCase, setSelectedAccountWorkflowCase] =
    useState<WorkflowRequest | null>(null);

  // New States for missing functionality
  const [isNewLeadDialogOpen, setIsNewLeadDialogOpen] = useState(false);
  const [isNewCaseDialogOpen, setIsNewCaseDialogOpen] = useState(false);
  const [caseSearchQuery, setCaseSearchQuery] = useState("");
  const filteredWorkflows = workflows.filter(
    (w) =>
      w.isActive &&
      w.name.toLowerCase().includes(caseSearchQuery.toLowerCase()),
  );
  const [isNewAccountDialogOpen, setIsNewAccountDialogOpen] = useState(false);
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = useState(false);
  const [selectedOrderToEdit, setSelectedOrderToEdit] = useState<Order | null>(
    null,
  );

  const [preselectedOrderAccountId, setPreselectedOrderAccountId] = useState<
    string | undefined
  >(undefined);
  const [isNewDealDialogOpen, setIsNewDealDialogOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<string | null>(null);
  const [isLostDialogOpen, setIsLostDialogOpen] = useState(false);
  const [dealToMarkLost, setDealToMarkLost] = useState<Deal | null>(null);
  const [pendingLostReason, setPendingLostReason] = useState("");
  const availableDealStages: DealStage[] = [
    "Lead",
    "Discovery",
    "Proposal",
    "Negotiation",
    "Closed Won",
    "Closed Lost",
  ];
  const [isWorkflowExecutionOpen, setIsWorkflowExecutionOpen] = useState(false);
  const [isWorkflowEditorOpen, setIsWorkflowEditorOpen] = useState(false);
  const [isWorkflowViewerOpen, setIsWorkflowViewerOpen] = useState(false);
  const [viewingWorkflow, setViewingWorkflow] = useState<Workflow | null>(null);
  const [executingWorkflow, setExecutingWorkflow] = useState<Workflow | null>(
    null,
  );
  const [executionSteps, setExecutionSteps] = useState<ExecutionStep[]>([]);
  const [currentActionIndex, setCurrentActionIndex] = useState<number>(-1);
  const [currentWorkflowRequestId, setCurrentWorkflowRequestId] = useState<
    string | null
  >(null);
  const completeStep = useCallback(
    (comment?: string) => {
      setExecutionSteps((prev) =>
        prev.map((s, i) => {
          if (i === currentActionIndex) {
            return {
              ...s,
              status: "completed",
              completedAt: new Date().toISOString(),
              comment: comment || s.comment,
            };
          }
          if (i === currentActionIndex + 1) {
            return { ...s, startedAt: new Date().toISOString() };
          }
          return s;
        }),
      );

      if (
        currentActionIndex ===
        getWorkflowSteps(executingWorkflow).length - 1
      ) {
        showToast(
          `Workflow "${executingWorkflow?.name}" completed successfully!`,
          "success",
        );
        if (currentWorkflowRequestId) {
          setWorkflowRequests((prev) =>
            prev.map((r) =>
              r.id === currentWorkflowRequestId
                ? {
                    ...r,
                    status: "Completed",
                    completedAt: new Date().toISOString(),
                  }
                : r,
            ),
          );
        }
        setCurrentActionIndex(-1);
        setTimeout(() => {
          setIsWorkflowExecutionOpen(false);
        }, 1500);
      } else {
        setCurrentActionIndex((prev) => prev + 1);
      }
    },
    [
      currentActionIndex,
      executingWorkflow,
      currentWorkflowRequestId,
      getWorkflowSteps,
    ],
  );

  const [activeStepForm, setActiveStepForm] = useState<DynamicForm | null>(
    null,
  );
  const [isStepFormOpen, setIsStepFormOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [activeReviewInstructions, setActiveReviewInstructions] = useState<
    string | undefined
  >(undefined);

  const [isCaseFormOpen, setIsCaseFormOpen] = useState(false);
  const [activeCaseForm, setActiveCaseForm] = useState<DynamicForm | null>(
    null,
  );
  const [caseFormData, setCaseFormData] = useState<Record<string, any>>({});
  const [caseFormErrors, setCaseFormErrors] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    if (currentWorkflowRequestId && executionSteps.length > 0) {
      setWorkflowRequests((prev) => {
        const req = prev.find((r) => r.id === currentWorkflowRequestId);
        if (!req) return prev;

        const updated = prev.map((r) =>
          r.id === currentWorkflowRequestId
            ? {
                ...r,
                executionSteps: executionSteps,
                currentStepIndex:
                  currentActionIndex !== -1
                    ? currentActionIndex
                    : r.currentStepIndex,
              }
            : r,
        );

        const target = updated.find((r) => r.id === currentWorkflowRequestId);
        if (target) {
          ApiService.post("workflow_requests", target).catch((e) =>
            console.error("Sync workflow steps failed", e),
          );
        }

        return updated;
      });
    }
  }, [executionSteps, currentWorkflowRequestId, currentActionIndex]);

  const validateCaseForm = () => {
    const errors: Record<string, string> = {};
    activeCaseForm?.rows.forEach((row) => {
      row.fields.forEach((field) => {
        const value = caseFormData[field.id];
        if (field.required && !value) {
          errors[field.id] = `${field.label} is required`;
        }
        if (
          value &&
          field.type === "email" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          errors[field.id] = "Invalid email address";
        }
        if (value && field.type === "number" && isNaN(Number(value))) {
          errors[field.id] = "Must be a number";
        }
      });
    });
    setCaseFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRunWorkflow = (workflow: Workflow, initialSteps?: any[]) => {
    setExecutingWorkflow(workflow);

    const stepsArray =
      initialSteps ||
      getWorkflowSteps(workflow).map((a) => ({
        id: a.id,
        type: a.type,
        status: "pending",
        formId: a.formId,
        description: a.description,
      }));

    setExecutionSteps(stepsArray);
    setCurrentActionIndex(-1);
    setCaseFormData({});
    setCaseFormErrors({});

    if (workflow.formId) {
      const form = forms.find((f) => f.id === workflow.formId);
      if (form) {
        setCaseFormData({});
        setActiveCaseForm(form);
        setIsCaseFormOpen(true);
        setIsNewCaseDialogOpen(false);
      }
    } else {
      setIsWorkflowExecutionOpen(true);
      setIsNewCaseDialogOpen(false);
      setCurrentActionIndex(0);
    }
  };

  useEffect(() => {
    if (
      !executingWorkflow ||
      currentActionIndex === -1 ||
      currentActionIndex >= getWorkflowSteps(executingWorkflow).length
    ) {
      return;
    }

    const wSteps = getWorkflowSteps(executingWorkflow);
    const currentAction = wSteps[currentActionIndex];

    const req = workflowRequests.find((r) => r.id === currentWorkflowRequestId);
    const formData = req?.formData || {};

    const processedAction = { ...currentAction };
    if (processedAction.config) {
      const newConfig = { ...processedAction.config };
      for (const [key, val] of Object.entries(newConfig)) {
        if (typeof val === "string") {
          newConfig[key] = interpolateVariables(val, formData);
        }
      }
      processedAction.config = newConfig;
    }

    const pauseTypes = ["UserInteraction", "Task"];
    if (pauseTypes.includes(processedAction.type)) {
      const updatedSteps = executionSteps.map((s, i) =>
        i === currentActionIndex ? { ...s, status: "paused" } : s,
      );
      setExecutionSteps(updatedSteps as any);

      if (currentWorkflowRequestId) {
        setWorkflowRequests((prev) =>
          prev.map((r) =>
            r.id === currentWorkflowRequestId
              ? {
                  ...r,
                  currentStepIndex: currentActionIndex,
                  status: "In Progress",
                  executionSteps: updatedSteps as any,
                }
              : r,
          ),
        );
      }

      setCurrentActionIndex(-1);
      // Auto-hide the dialog when it enters a paused state
      setTimeout(() => {
        setIsWorkflowExecutionOpen(false);
      }, 1000);
      return;
    }

    // Mark as running
    setExecutionSteps((prev) =>
      prev.map((s, i) =>
        i === currentActionIndex ? { ...s, status: "running" } : s,
      ),
    );

    if (processedAction.type === "RequestReview") {
      const updatedSteps = executionSteps.map((s, i) =>
        i === currentActionIndex ? { ...s, status: "running" } : s,
      );
      setExecutionSteps(updatedSteps as any);

      if (currentWorkflowRequestId) {
        setWorkflowRequests((prev) =>
          prev.map((r) =>
            r.id === currentWorkflowRequestId
              ? {
                  ...r,
                  currentStepIndex: currentActionIndex,
                  status: "In Progress",
                  executionSteps: updatedSteps as any,
                }
              : r,
          ),
        );
      }

      // Check if current user can review
      const routedTo = processedAction.config?.routedTo;
      let canReview = false;
      if (routedTo === "System Admin" && currentUser?.role === "Admin")
        canReview = true;
      if (routedTo === "Initiating User" && req?.userName === currentUser?.name)
        canReview = true;
      if (routedTo === "Immediate Manager") canReview = true; // Approx

      if (canReview) {
        setActiveReviewInstructions(processedAction.config?.instructions || "");
        setIsReviewDialogOpen(true);
      } else {
        setExecutionSteps((prev) =>
          prev.map((s, i) =>
            i === currentActionIndex ? { ...s, status: "paused" } : s,
          ),
        );
        setCurrentActionIndex(-1);
        setTimeout(() => setIsWorkflowExecutionOpen(false), 1000);
      }
      return; // wait for approve/send back
    }

    if (processedAction.type === "Condition") {
      const rules =
        processedAction.config.rules ||
        (processedAction.config.field
          ? [
              {
                field: processedAction.config.field,
                operator: processedAction.config.operator || "equals",
                value: processedAction.config.value || "",
              },
            ]
          : []);
      const logicalOperator = processedAction.config.logicalOperator || "AND";

      const results = rules.map((rule: any) => {
        const actualValue = formData[rule.field] || "";
        const targetValue = rule.value || "";

        switch (rule.operator) {
          case "equals":
            return (
              String(actualValue).toLowerCase() ===
              String(targetValue).toLowerCase()
            );
          case "not_equals":
            return (
              String(actualValue).toLowerCase() !==
              String(targetValue).toLowerCase()
            );
          case "contains":
            return String(actualValue)
              .toLowerCase()
              .includes(String(targetValue).toLowerCase());
          case "not_contains":
            return !String(actualValue)
              .toLowerCase()
              .includes(String(targetValue).toLowerCase());
          case "greater_than":
            return Number(actualValue) > Number(targetValue);
          case "less_than":
            return Number(actualValue) < Number(targetValue);
          default:
            return false;
        }
      });

      const isMet =
        logicalOperator === "AND"
          ? results.length > 0
            ? results.every((r: boolean) => r)
            : true
          : results.length > 0
            ? results.some((r: boolean) => r)
            : false;

      // Node/Edge Logic Support
      const edges = executingWorkflow.edges || [];
      const handleId = isMet ? "yes" : "no";
      const targetEdge = edges.find(
        (e) => e.source === currentAction.id && e.sourceHandle === handleId,
      );

      const nextSteps = isMet
        ? processedAction.yesActions || []
        : processedAction.noActions || [];

      if (targetEdge) {
        const targetNode = executingWorkflow.nodes?.find(
          (n) => n.id === targetEdge.target,
        );
        if (targetNode) {
          const nodeStep = {
            id: targetNode.id,
            type: targetNode.data.stepConfig.type,
            config: targetNode.data.stepConfig.config,
            formId: (targetNode.data.stepConfig.config as any).formId,
            description: targetNode.data.description,
          };

          setExecutionSteps((prev) => {
            const newSteps = [...prev];
            newSteps.splice(currentActionIndex + 1, 0, {
              id: nodeStep.id,
              type: nodeStep.type as any,
              status: "pending",
              formId: nodeStep.formId,
              description: nodeStep.description,
            });
            return newSteps;
          });
        }
      } else if (nextSteps.length > 0) {
        setExecutionSteps((prev) => {
          const newSteps = [...prev];
          const injectedSteps = nextSteps.map((s) => ({
            id: s.id,
            type: s.type,
            status: "pending" as const,
            formId: s.formId,
            description: (s as any).description,
          }));
          newSteps.splice(currentActionIndex + 1, 0, ...injectedSteps);
          return newSteps;
        });
      }

      const timer = setTimeout(() => {
        completeStep();
      }, 1000);
      return () => clearTimeout(timer);
    }

    // If there's a form, we wait
    if (processedAction.formId) {
      const form = forms.find((f) => f.id === processedAction.formId);
      if (form) {
        setActiveStepForm(form);
        setIsStepFormOpen(true);
        // Wait for user interaction
        return;
      }
    }

    // Normal progression delay
    const timer = setTimeout(() => {
      completeStep();
    }, 1500);

    return () => clearTimeout(timer);
  }, [
    currentActionIndex,
    executingWorkflow,
    currentWorkflowRequestId,
    forms,
    completeStep,
  ]);

  const handleResumeWorkflow = (req: WorkflowRequest) => {
    const workflow = workflows.find((w) => w.id === req.workflowId);
    if (!workflow) {
      showToast("Workflow not found", "error");
      return;
    }
    setExecutingWorkflow(workflow);
    setCurrentWorkflowRequestId(req.id);

    const stepsArray =
      workflow.steps ||
      (workflow.nodes || []).map((n) => ({
        id: n.id,
        type: n.data.stepConfig.type,
        config: n.data.stepConfig.config,
        formId: (n.data.stepConfig.config as any).formId,
      }));

    setExecutionSteps(
      stepsArray.map((a, i) => ({
        id: a.id,
        type: a.type,
        status:
          i < (req.currentStepIndex || 0)
            ? "completed"
            : i === req.currentStepIndex
              ? "paused"
              : ("pending" as const),
        formId: a.formId,
      })),
    );

    // Setup form if current step has one
    const currentStep = stepsArray[req.currentStepIndex || 0];
    if (currentStep?.formId) {
      const form = forms.find((f) => f.id === currentStep.formId);
      if (form) setActiveStepForm(form);
    }

    setCurrentActionIndex(-1); // Do not run automatically
    setIsWorkflowExecutionOpen(true);
  };

  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(
    null,
  );
  const [isMarketingEditorOpen, setIsMarketingEditorOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isScoring, setIsScoring] = useState(false);

  const handleScoreLead = async (leadId: string) => {
    setIsScoring(true);
    try {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) return;

      const engagement = lead.engagementData || {
        lastEmailOpened: new Date(Date.now() - 86400000 * 2).toISOString(),
        websiteVisits: Math.floor(Math.random() * 10) + 1,
        replies: Math.floor(Math.random() * 3),
      };

      const prompt = `
        You are a highly accurate AI sales analyst. Score this lead from 0 to 100 based on their profile and engagement data.
        
        Lead Details:
        - Name: ${lead.name}
        - Company: ${lead.company}
        - Lead Status: ${lead.status}
        - Source: ${lead.source}
        
        Engagement Metrics:
        - Website Visits: ${engagement.websiteVisits}
        - Email Replies: ${engagement.replies}
        - Last Email Interaction: ${engagement.lastEmailOpened}
        
        Requirements:
        - High weight on website visits and replies.
        - Low weight on older leads.
        - Output MUST be a valid JSON object only.
        
        Response Format:
        {
          "score": number,
          "reason": "short explanation under 15 words"
        }
      `;

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const result = JSON.parse(response.text || "{}");

      const updatedLead = {
        ...lead,
        aiScore: result.score,
        scoringReason: result.reason,
        engagementData: engagement,
      };

      await ApiService.post("leads", updatedLead);
      setLeads(leads.map((l) => (l.id === leadId ? updatedLead : l)));
      showToast(`Lead scored: ${result.score}/100`, "success");
    } catch (error) {
      console.error("Scoring error:", error);
      showToast("AI Scoring failed", "error");
    } finally {
      setIsScoring(false);
    }
  };

  const [smtpConfigs, setSmtpConfigs] = useState<SMTPConfig[]>([]);
  const [systemSmtp, setSystemSmtp] = useState<SMTPConfig | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead);
    setIsLeadDialogOpen(true);
  };

  const handleAccountClick = (account: Account) => {
    setSelectedAccount(account);
    setIsAccountDialogOpen(true);
  };

  const handleEditWorkflow = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setIsWorkflowViewerOpen(false);
    setIsWorkflowEditorOpen(true);
  };

  const handleViewWorkflow = (workflow: Workflow) => {
    setViewingWorkflow(workflow);
    setIsWorkflowViewerOpen(true);
  };

  const handleCreateWorkflow = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newWorkflow: Workflow = {
      id,
      name: "New Workflow",
      trigger: "Manual",
      steps: [],
      nodes: [],
      edges: [],
      isActive: false,
      version: 1,
      isDraft: true,
      canonicalId: id,
    };
    setSelectedWorkflow(newWorkflow);
    setIsWorkflowEditorOpen(true);
  };

  const [isDeleteAccountDialogOpen, setIsDeleteAccountDialogOpen] =
    useState(false);
  const [isEditAccountConfirmOpen, setIsEditAccountConfirmOpen] =
    useState(false);
  const [accountToAction, setAccountToAction] = useState<Account | null>(null);

  const handleDeleteAccount = async () => {
    if (accountToAction) {
      try {
        await ApiService.delete("accounts", accountToAction.id);
        setAccounts(accounts.filter((c) => c.id !== accountToAction.id));
        showToast("Account deleted successfully!");
        setIsDeleteAccountDialogOpen(false);
        setAccountToAction(null);
      } catch (e) {
        showToast("Failed to delete account", "error");
      }
    }
  };

  const handleConfirmEditAccount = () => {
    if (accountToAction) {
      setSelectedAccount(accountToAction);
      setNewAccountForm({
        accountId: accountToAction.accountId,
        name: accountToAction.name,
        services: accountToAction.services,
        status: accountToAction.status,
        salesPersonId: accountToAction.salesPersonId || "",
      });
      setIsNewAccountDialogOpen(true);
      setIsEditAccountConfirmOpen(false);
    }
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrderToEdit(order);
    setIsNewOrderDialogOpen(true);
  };

  const handleUpdateOrder = async (updatedOrder: Order) => {
    try {
      const oldOrder = orders.find((o) => o.id === updatedOrder.id);
      const detailsList: string[] = [];
      if (oldOrder) {
        if (oldOrder.orderType !== updatedOrder.orderType) {
          detailsList.push(
            `Type changed from "${oldOrder.orderType}" to "${updatedOrder.orderType}"`,
          );
        }
        if (Number(oldOrder.orderValue) !== Number(updatedOrder.orderValue)) {
          detailsList.push(
            `Value changed from ${oldOrder.orderValue} to ${updatedOrder.orderValue}`,
          );
        }
        if (oldOrder.orderDate !== updatedOrder.orderDate) {
          detailsList.push(
            `Date changed from "${oldOrder.orderDate}" to "${updatedOrder.orderDate}"`,
          );
        }
        if (oldOrder.renewalDate !== updatedOrder.renewalDate) {
          detailsList.push(
            `Renewal Date changed from "${oldOrder.renewalDate || "N/A"}" to "${updatedOrder.renewalDate || "N/A"}"`,
          );
        }
        if (
          JSON.stringify(oldOrder.services || []) !==
          JSON.stringify(updatedOrder.services || [])
        ) {
          detailsList.push(
            `Services changed from [${(oldOrder.services || []).join(", ")}] to [${(updatedOrder.services || []).join(", ")}]`,
          );
        }
        if (oldOrder.comment !== updatedOrder.comment) {
          detailsList.push(`Base comment updated`);
        }
      }

      const details =
        detailsList.length > 0
          ? detailsList.join("; ")
          : "Saved without direct field changes";

      const newHistory: OrderHistoryEntry = {
        id: `hist_${Date.now()}`,
        userName: currentUser?.name || "System",
        userEmail: currentUser?.email || "system@base.com",
        timestamp: new Date().toISOString(),
        action: "Order Modified",
        details: details,
      };

      const finalOrder: Order = {
        ...updatedOrder,
        history: [...(updatedOrder.history || []), newHistory],
      };

      await ApiService.post("orders", finalOrder);
      setOrders((prev) =>
        prev.map((o) => (o.id === finalOrder.id ? finalOrder : o)),
      );
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      showToast("Order updated successfully!");
    } catch (e) {
      showToast("Failed to update order", "error");
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    confirmAction(
      "Delete Order",
      `Are you sure you want to delete order ${order.id}? This action cannot be undone.`,
      async () => {
        try {
          await ApiService.delete("orders", order.id);
          setOrders((prev) => prev.filter((o) => o.id !== order.id));
          queryClient.invalidateQueries({ queryKey: ["orders"] });
          showToast("Order deleted successfully!");
        } catch (e) {
          showToast("Failed to delete order", "error");
        }
      },
    );
  };

  const handleConvertToOrder = async (
    deal: Deal,
    orderData: {
      orderDate: string;
      orderType: "New Order" | "Renewal Order";
      services: string[];
      workflowId?: string;
    },
  ) => {
    try {
      if (!deal.accountId) {
        showToast(
          "Deal must be linked with an Account to convert to an Order. Please edit the deal to link an account.",
          "error",
        );
        return;
      }

      if (!deal.salesPersonId) {
        showToast(
          "Sales Person Name is mandatory to convert a deal to an Order. Please edit the deal to assign a sales person.",
          "error",
        );
        return;
      }

      const { finalId, nextNumUsed } = generateOrderId(orders, orderIdSettings);

      // Calculate renewal date
      const rDate = (() => {
        if (!orderData.orderDate) return "";
        const date = new Date(orderData.orderDate);
        date.setFullYear(date.getFullYear() + 1);
        return date.toISOString().split("T")[0];
      })();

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
      const symbol = getCurrencySymbol(
        branding?.defaultCurrency || "GBP",
        branding?.currencySymbol,
      );

      // Map Deal activities to Order history entries
      const mappedHistory: OrderHistoryEntry[] = (deal.activities || []).map(
        (activity) => ({
          id: `hist_mig_${activity.id || Math.random().toString(36).substr(2, 9)}`,
          userName: activity.user || "System",
          userEmail: users.find((u) => u.name === activity.user)?.email || "",
          timestamp: activity.timestamp || new Date().toLocaleString(),
          action: activity.action,
          details: activity.action,
        }),
      );

      // Add a final entry for the conversion
      mappedHistory.push({
        id: `hist_conv_${Date.now()}`,
        userName: currentUser?.name || "System",
        userEmail: currentUser?.email || "",
        timestamp: new Date().toISOString(),
        action: "Deal Converted to Order",
        details: `Converted from Deal "${deal.title}" (Original Value: ${symbol}${deal.value.toLocaleString()})`,
      });

      // Map Deal comments to Order comments
      const mappedComments: OrderComment[] = (deal.comments || []).map(
        (comment) => ({
          id: `comm_mig_${comment.id || Math.random().toString(36).substr(2, 9)}`,
          userName: comment.user || "System",
          userEmail: users.find((u) => u.name === comment.user)?.email || "",
          message: comment.text || "",
          createdAt: comment.timestamp || new Date().toISOString(),
        }),
      );

      const newOrder: Order = {
        id: Math.random().toString(36).substr(2, 9),
        orderId: finalId,
        accountId: deal.accountId,
        orderType: orderData.orderType,
        orderValue: deal.value,
        workflowId: orderData.workflowId || undefined,
        comment: `Converted from Deal: ${deal.title}`,
        createdAt: new Date().toISOString(),
        orderDate: orderData.orderDate,
        renewalDate: rDate,
        services: orderData.services,
        comments: mappedComments,
        history: mappedHistory,
        salesPersonId: deal.salesPersonId,
      };

      // Save order
      await ApiService.post("orders", newOrder);
      setOrders((prev) => [newOrder, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      // Increment Order ID counter
      setOrderIdSettings((prev: any) => ({
        ...prev,
        nextNumber: Math.max(prev.nextNumber, nextNumUsed) + 1,
      }));

      // Also append an activity history entry to the Deal indicating conversion
      const updatedDeal = {
        ...deal,
        isConverted: true,
        activities: [
          ...(deal.activities || []),
          {
            id: `act_${Date.now()}`,
            action: `Converted to Order #${finalId}`,
            user: currentUser?.name || "System",
            timestamp: new Date().toLocaleString(),
          },
        ],
      };

      await ApiService.post("deals", updatedDeal);
      setDeals((prev) => prev.map((d) => (d.id === deal.id ? updatedDeal : d)));
      queryClient.invalidateQueries({ queryKey: ["deals"] });

      // Trigger Workflow if applicable
      const workflow = workflows.find((w) => w.id === orderData.workflowId);
      const account = accounts.find((a) => a.id === deal.accountId);

      if (workflow) {
        const initialSteps = getWorkflowSteps(workflow).map((a, i) => ({
          id: a.id,
          type: a.type,
          status: i === 0 ? "running" : "pending",
          formId: a.formId,
          description: a.description,
        }));

        const newCaseId = generateWorkflowCaseId();
        const newRequest: WorkflowRequest = {
          id: Math.random().toString(36).substr(2, 9),
          caseId: newCaseId,
          workflowId: workflow.id,
          workflowName: workflow.name,
          userName: currentUser?.name || "System",
          accountName: account?.name || "Unknown Account",
          status: "In Progress",
          createdAt: new Date().toISOString(),
          currentStepIndex: 0,
          accountId: deal.accountId,
          executionSteps: initialSteps,
          formData: {
            orderId: newOrder.id,
            orderType: newOrder.orderType,
            orderValue: newOrder.orderValue.toString(),
            comment: newOrder.comment || "",
          },
        };

        setWorkflowCaseIdSettings((prev) => ({
          ...prev,
          nextNumber: prev.nextNumber + 1,
        }));

        await ApiService.post("workflow_requests", newRequest);
        setWorkflowRequests((prev) => [newRequest, ...prev]);

        // Start execution in UI
        setCurrentWorkflowRequestId(newRequest.id);
        handleRunWorkflow(workflow, initialSteps);
        setCurrentActionIndex(0);
      }

      showToast(`Deal converted to Order #${finalId}!`);
    } catch (e) {
      console.error(e);
      showToast("Failed to convert deal to order", "error");
    }
  };

  const handleCreateOrder = async (orderData: Partial<Order>) => {
    try {
      const { finalId, nextNumUsed } = generateOrderId(orders);
      const newOrder: Order = {
        id: Math.random().toString(36).substr(2, 9),
        orderId: finalId,
        accountId: orderData.accountId || "",
        orderType: (orderData.orderType as any) || "New Order",
        orderValue: orderData.orderValue || 0,
        workflowId: orderData.workflowId,
        comment: orderData.comment,
        createdAt: new Date().toISOString(),
        orderDate:
          orderData.orderDate || new Date().toISOString().split("T")[0],
        renewalDate: orderData.renewalDate || "",
        services: orderData.services || [],
        comments: orderData.comment
          ? [
              {
                id: `comm_${Date.now()}`,
                userName: currentUser?.name || "System",
                userEmail: currentUser?.email || "system@base.com",
                message: orderData.comment,
                createdAt: new Date().toISOString(),
              },
            ]
          : [],
        history: [
          {
            id: `hist_${Date.now()}`,
            userName: currentUser?.name || "System",
            userEmail: currentUser?.email || "system@base.com",
            timestamp: new Date().toISOString(),
            action: "Order Created",
            details: `Order created with values: Type=${orderData.orderType || "New Order"}, Value=${orderData.orderValue || 0}, Services=[${(orderData.services || []).join(", ")}]`,
          },
        ],
        salesPersonId: orderData.salesPersonId,
      };

      // Save order
      await ApiService.post("orders", newOrder);
      setOrders((prev) => [newOrder, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      // Increment Order ID counter
      setOrderIdSettings((prev: any) => ({
        ...prev,
        nextNumber: Math.max(prev.nextNumber, nextNumUsed) + 1,
      }));

      // Trigger Workflow
      const workflow = workflows.find((w) => w.id === orderData.workflowId);
      const account = accounts.find((a) => a.id === orderData.accountId);

      if (workflow) {
        // Create a workflow request
        const initialSteps = getWorkflowSteps(workflow).map((a, i) => ({
          id: a.id,
          type: a.type,
          status: i === 0 ? "running" : "pending",
          formId: a.formId,
          description: a.description,
        }));

        const newCaseId = generateWorkflowCaseId();
        const newRequest: WorkflowRequest = {
          id: Math.random().toString(36).substr(2, 9),
          caseId: newCaseId,
          workflowId: workflow.id,
          workflowName: workflow.name,
          userName: currentUser?.name || "System",
          accountName: account?.name || "Unknown Account",
          status: "In Progress",
          createdAt: new Date().toISOString(),
          currentStepIndex: 0,
          accountId: orderData.accountId!,
          executionSteps: initialSteps,
          formData: {
            orderId: newOrder.id,
            orderType: newOrder.orderType,
            orderValue: newOrder.orderValue.toString(),
            comment: newOrder.comment || "",
          },
        };

        setWorkflowCaseIdSettings((prev) => ({
          ...prev,
          nextNumber: prev.nextNumber + 1,
        }));

        await ApiService.post("workflow_requests", newRequest);
        setWorkflowRequests((prev) => [newRequest, ...prev]);

        // Start execution in UI
        setCurrentWorkflowRequestId(newRequest.id);
        handleRunWorkflow(workflow, initialSteps);
        setCurrentActionIndex(0);
        setIsWorkflowExecutionOpen(true);

        showToast("Order created and workflow triggered!", "success");
      } else {
        showToast("Order created, but workflow not found", "error");
      }
    } catch (e: any) {
      console.error("Failed to create order", e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      showToast(`Failed to create order: ${errorMessage}`, "error");

      if (
        errorMessage.includes("401") ||
        errorMessage === "Invalid token" ||
        errorMessage === "Unauthorized"
      ) {
        handleLogout();
      }
    }
  };

  const [isReportViewerOpen, setIsReportViewerOpen] = useState(false);
  const [viewingReportData, setViewingReportData] = useState<{
    report: GeneratedReport;
    template: ReportTemplate;
    account: Account;
  } | null>(null);

  const handleGenerateReport = async (
    accountId: string,
    templateId: string,
    id?: string,
  ) => {
    try {
      // Check if report already exists for this account and template (only for new reports)
      if (!id) {
        const existing = generatedReports.find(
          (r) => r.accountId === accountId && r.templateId === templateId,
        );
        if (existing) {
          showToast(
            "A report with this template already exists for this client.",
            "error",
          );
          return;
        }
      }

      if (id) {
        const duplicate = generatedReports.find(
          (r) =>
            r.id !== id &&
            r.accountId === accountId &&
            r.templateId === templateId,
        );
        if (duplicate) {
          showToast(
            "A report with this template already exists for this client.",
            "error",
          );
          return;
        }
        const updatedReport = {
          ...generatedReports.find((r) => r.id === id)!,
          accountId,
          templateId,
          date: new Date().toISOString().split("T")[0],
        };
        await ApiService.post("generated_reports", updatedReport);
        setGeneratedReports(
          generatedReports.map((r) => (r.id === id ? updatedReport : r)),
        );
        showToast("Report updated successfully!", "success");
        return;
      }
      const newReport: GeneratedReport = {
        id: Math.random().toString(36).substr(2, 9),
        accountId,
        templateId,
        date: new Date().toISOString().split("T")[0],
        status: "Draft",
      };
      await ApiService.post("generated_reports", newReport);
      setGeneratedReports([newReport, ...generatedReports]);
      showToast("Report generated successfully!", "success");
    } catch (e) {
      showToast("Failed to generate report", "error");
    }
  };

  const navigate = useNavigate();
  const location = useLocation();

  const renderView = () => {
    return (
      <Routes>
        <Route
          path="/dashboard"
          element={
            <DashboardView
              currentUser={currentUser}
              theme={theme}
              onViewAllDeals={() => navigate("/pipeline")}
              onViewComms={() => navigate("/email_comms")}
              branding={branding}
              dashboardConfig={dashboardConfig}
              onEditOrder={handleEditOrder}
              onDeleteOrder={handleDeleteOrder}
              onViewOrder={(order) => {
                // We'll reuse the dialog or just go to orders page
                navigate("/orders");
              }}
              pipelineSettings={pipelineSettings}
            />
          }
        />
        <Route
          path="/pipeline"
          element={
            <PipelineView
              deals={deals}
              setDeals={setDeals}
              currentUser={currentUser}
              users={users}
              pipelineSettings={pipelineSettings}
              setPipelineSettings={setPipelineSettings}
              onAddDeal={() => {
                setSelectedDeal(null);
                setNewDealForm({
                  title: "",
                  company: "",
                  value: "",
                  stage: "Lead",
                  salesPersonId: "",
                  contactName: "",
                  contactEmail: "",
                  contactPhone: "",
                });
                setIsNewDealDialogOpen(true);
              }}
              onEditDeal={handleEditDealInPipeline}
              confirmAction={confirmAction}
              showToast={showToast}
              branding={branding}
              accounts={accounts}
              workflows={workflows}
              availableServices={availableServices}
              onConvertToOrder={handleConvertToOrder}
              onMarkLost={(deal) => {
                setDealToMarkLost(deal);
                setIsLostDialogOpen(true);
              }}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/leads"
          element={
            <LeadsView
              onLeadClick={handleLeadClick}
              onAddLead={() => setIsNewLeadDialogOpen(true)}
              confirmAction={confirmAction}
              leadSettings={leadSettings}
              setLeadSettings={setLeadSettings}
              currentUser={currentUser}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/accounts"
          element={
            <AccountsView
              accounts={accounts}
              domains={domains}
              contacts={contacts}
              setContacts={setContacts}
              accountIdSettings={accountIdSettings}
              setAccountIdSettings={setAccountIdSettings}
              orderIdSettings={orderIdSettings}
              setOrderIdSettings={setOrderIdSettings}
              onAccountClick={handleAccountClick}
              onAddAccount={() => {
                setSelectedAccount(null);
                setIsNewAccountDialogOpen(true);
              }}
              onEditAccount={(account) => {
                setAccountToAction(account);
                setIsEditAccountConfirmOpen(true);
              }}
              onDeleteAccount={(account) => {
                setAccountToAction(account);
                setIsDeleteAccountDialogOpen(true);
              }}
              availableServices={availableServices}
              availableStatuses={availableStatuses}
              setAvailableServices={setAvailableServices}
              setAvailableStatuses={setAvailableStatuses}
              confirmAction={confirmAction}
              workflowRequests={workflowRequests}
              isAddContactOpen={isAddContactOpen}
              setIsAddContactOpen={setIsAddContactOpen}
              newContactForm={newContactForm}
              setNewContactForm={setNewContactForm}
              selectedContactForDetail={selectedContactForDetail}
              setSelectedContactForDetail={setSelectedContactForDetail}
              isContactDetailOpen={isContactDetailOpen}
              setIsContactDetailOpen={setIsContactDetailOpen}
              branding={branding}
              workflows={workflows}
              onCreateOrder={handleCreateOrder}
              currentUser={currentUser}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/orders"
          element={
            <OrdersView
              orders={orders}
              accounts={accounts}
              branding={branding}
              currentUser={currentUser}
              onAddOrder={() => {
                setSelectedOrderToEdit(null);
                setIsNewOrderDialogOpen(true);
              }}
              onEditOrder={handleEditOrder}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
              users={users}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/tickets"
          element={
            <TicketsView 
              currentUser={currentUser} 
              sessionIdSettings={sessionIdSettings} 
              setSessionIdSettings={setSessionIdSettings} 
              events={events}
              users={users}
              accounts={accounts}
              groups={groups}
              slaSettings={ticketSlaSettings}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/calendar"
          element={
            <CalendarView
              currentUser={currentUser}
              sessionIdSettings={sessionIdSettings}
              setSessionIdSettings={setSessionIdSettings}
              sessionTypes={sessionTypes}
              setSessionTypes={setSessionTypes}
              events={events}
              setEvents={setEvents}
              hasPermission={hasPermission}
            />
          }
        />
        <Route
          path="/analytics"
          element={
            <AnalyticsView
              deals={deals}
              accounts={accounts}
              leads={leads}
              theme={theme}
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ReportsView
              reports={generatedReports}
              accounts={accounts}
              templates={reportTemplates}
              contacts={contacts}
              smtpConfigs={smtpConfigs}
              onAddReport={() => navigate("/report_builder")}
              onGenerateReport={handleGenerateReport}
              onViewReport={(report) => {
                const template = reportTemplates.find(
                  (t) => t.id === report.templateId,
                );
                const account = accounts.find((a) => a.id === report.accountId);
                if (template && account) {
                  setViewingReportData({ report, template, account });
                  setIsReportViewerOpen(true);
                } else {
                  showToast(
                    "Template or Account not found for this report",
                    "error",
                  );
                }
              }}
              onUpdateReport={async (report) => {
                try {
                  await ApiService.post("generated_reports", report);
                  setGeneratedReports(
                    generatedReports.map((r) =>
                      r.id === report.id ? report : r,
                    ),
                  );
                  showToast("Report updated");
                } catch (e) {
                  showToast("Failed to update report", "error");
                }
              }}
              onDeleteReport={(id) => {
                confirmAction(
                  "Delete Report",
                  "Are you sure you want to delete this generated report? This action cannot be undone.",
                  async () => {
                    try {
                      await ApiService.delete("generated_reports", id);
                      setGeneratedReports(
                        generatedReports.filter((r) => r.id !== id),
                      );
                      showToast("Report deleted");
                    } catch (e) {
                      showToast("Failed to delete", "error");
                    }
                  },
                );
              }}
              onBulkDeleteReports={(ids) => {
                confirmAction(
                  "Bulk Delete Reports",
                  `Are you sure you want to delete ${ids.length} reports? This action cannot be undone.`,
                  async () => {
                    try {
                      // Delete all sequentially from DB
                      for (const id of ids) {
                        await ApiService.delete("generated_reports", id);
                      }
                      setGeneratedReports(
                        generatedReports.filter((r) => !ids.includes(r.id)),
                      );
                      showToast(`Successfully deleted ${ids.length} reports`);
                    } catch (e) {
                      showToast("Failed to delete all reports", "error");
                    }
                  },
                );
              }}
              showToast={showToast}
              confirmAction={confirmAction}
            />
          }
        />
        <Route
          path="/report_builder"
          element={
            <ReportBuilder
              templates={reportTemplates}
              onSaveTemplate={async (template) => {
                const exists = reportTemplates.find(
                  (t) => t.id === template.id,
                );
                if (exists) {
                  await ApiService.post("report_templates", template);
                  setReportTemplates(
                    reportTemplates.map((t) =>
                      t.id === template.id ? template : t,
                    ),
                  );
                } else {
                  await ApiService.post("report_templates", template);
                  setReportTemplates([...reportTemplates, template]);
                }
              }}
              onDeleteTemplate={(id) => {
                confirmAction(
                  "Delete Template",
                  "Are you sure you want to delete this report template?",
                  async () => {
                    try {
                      await ApiService.delete("report_templates", id);
                      setReportTemplates(
                        reportTemplates.filter((t) => t.id !== id),
                      );
                      showToast("Template deleted");
                    } catch (e) {
                      showToast("Failed to delete", "error");
                    }
                  },
                );
              }}
              showToast={showToast}
              confirmAction={confirmAction}
            />
          }
        />
        <Route
          path="/report_scheduler"
          element={
            <ReportSchedulerView
              schedulers={reportSchedulers}
              templates={reportTemplates}
              accounts={accounts}
              contacts={contacts}
              smtpConfigs={smtpConfigs}
              onSaveScheduler={(scheduler) => {
                const exists = reportSchedulers.find(
                  (s) => s.id === scheduler.id,
                );
                if (exists) {
                  setReportSchedulers(
                    reportSchedulers.map((s) =>
                      s.id === scheduler.id ? scheduler : s,
                    ),
                  );
                } else {
                  setReportSchedulers([...reportSchedulers, scheduler]);
                }
              }}
              onDeleteScheduler={(id) => {
                confirmAction(
                  "Delete Schedule",
                  "Are you sure you want to delete this automation schedule?",
                  async () => {
                    try {
                      await ApiService.delete("report_schedulers", id);
                      setReportSchedulers(
                        reportSchedulers.filter((s) => s.id !== id),
                      );
                      showToast("Schedule deleted");
                    } catch (e) {
                      showToast("Failed to delete", "error");
                    }
                  },
                );
              }}
              showToast={showToast}
            />
          }
        />
        <Route
          path="/workflow_developments"
          element={
            <WorkflowDevelopmentsView
              requests={workflowRequests}
              slas={slas}
              forms={forms}
              accounts={accounts}
              workflows={workflows}
              users={users}
              groups={groups}
              onResumeWorkflow={handleResumeWorkflow}
            />
          }
        />
        <Route
          path="/workflow_requests"
          element={
            <WorkflowRequestsView
              requests={workflowRequests.filter((req) => {
                if (req.userName === currentUser?.name) return true;
                if (currentUser?.role === "Admin") return true;

                const workflow = workflows.find((w) => w.id === req.workflowId);
                if (workflow && req.currentStepIndex !== undefined) {
                  const currentStep =
                    getWorkflowSteps(workflow)[req.currentStepIndex];
                  if (
                    currentStep &&
                    (currentStep.type === "UserInteraction" ||
                      currentStep.type === "AssignTo" ||
                      currentStep.type === "RequestReview")
                  ) {
                    const userId = currentStep.config?.userId;
                    if (
                      userId === currentUser?.id ||
                      userId === `group_${currentUser?.groupId}`
                    ) {
                      return true;
                    }

                    // For Request Review
                    if (currentStep.type === "RequestReview") {
                      const routedTo = currentStep.config?.routedTo;
                      if (
                        routedTo === "System Admin" &&
                        currentUser?.role === "Admin"
                      )
                        return true;
                      if (
                        routedTo === "Initiating User" &&
                        req.userId === currentUser?.id
                      )
                        return true;
                      // Approximate Immediate Manager
                      if (routedTo === "Immediate Manager") return true;
                    }
                  }
                }
                return false;
              })}
              slas={slas}
              forms={forms}
              accounts={accounts}
              workflows={workflows}
              users={users}
              groups={groups}
              onResumeWorkflow={handleResumeWorkflow}
            />
          }
        />
        <Route
          path="/workflows"
          element={
            <WorkflowsView
              workflows={workflows}
              setWorkflows={setWorkflows}
              slas={slas}
              setSlas={setSlas}
              workflowCaseIdSettings={workflowCaseIdSettings}
              setWorkflowCaseIdSettings={setWorkflowCaseIdSettings}
              onEdit={handleEditWorkflow}
              onCreate={handleCreateWorkflow}
              confirmAction={confirmAction}
              onDelete={(id) =>
                setWorkflows(workflows.filter((w) => w.id !== id))
              }
              onView={handleViewWorkflow}
            />
          }
        />
        <Route
          path="/templates"
          element={
            <TemplatesView
              forms={forms}
              setForms={setForms}
              slas={slas}
              setSlas={setSlas}
              emailTemplates={emailTemplates}
              setEmailTemplates={setEmailTemplates}
              confirmAction={confirmAction}
            />
          }
        />
        <Route
          path="/seo"
          element={
            <SEOView
              rankings={seoRankings}
              setRankings={setSeoRankings}
              mappings={seoMappings}
              setMappings={setSeoMappings}
              settings={seoSettings}
              setSettings={setSeoSettings}
              keywordPerformance={keywordPerformance}
              setKeywordPerformance={setKeywordPerformance}
              accounts={accounts}
              confirmAction={confirmAction}
              theme={theme}
              domains={domains}
            />
          }
        />
        <Route
          path="/ai_copywriter"
          element={
            <AICopywriterView
              accounts={accounts}
              history={aiCopywriterHistory}
              setHistory={setAiCopywriterHistory}
              settings={aiCopywriterSettings}
              setSettings={setAiCopywriterSettings}
              seoRankings={seoRankings}
              mappings={seoMappings}
              confirmAction={confirmAction}
              theme={theme}
            />
          }
        />
        <Route
          path="/domains"
          element={
            <DomainsView
              domains={domains}
              setDomains={setDomains}
              accounts={accounts}
              lookupSettings={lookupSettings}
              setLookupSettings={setLookupSettings}
              theme={theme}
            />
          }
        />
        <Route
          path="/hosting"
          element={
            <HostingView
              hosting={hosting}
              setHosting={setHosting}
              accounts={accounts}
              domains={domains}
              servers={hostingServers}
              setServers={setHostingServers}
              theme={theme}
            />
          }
        />
        <Route
          path="/email_comms"
          element={
            <EmailCommsView
              smtpConfigs={smtpConfigs}
              setSmtpConfigs={setSmtpConfigs}
              campaigns={campaigns}
              setCampaigns={setCampaigns}
              onEdit={() => navigate("/templates")}
              leads={leads}
              accounts={accounts}
              deals={deals}
            />
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    );
  };

  if (!isLoggedIn) {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300`}
      >
        <style
          dangerouslySetInnerHTML={{
            __html: `
          :root {
            --primary: ${branding.themeColor};
          }
          .bg-indigo-600 { background-color: var(--primary) !important; }
          .text-indigo-600 { color: var(--primary) !important; }
          .border-indigo-600 { border-color: var(--primary) !important; }
          .hover\\:bg-indigo-700:hover { filter: brightness(0.9); }
          .bg-indigo-100 { background-color: color-mix(in srgb, var(--primary), white 80%); }
          .dark .bg-indigo-100 { background-color: color-mix(in srgb, var(--primary), black 80%); }
        `,
          }}
        />

        <div className="absolute top-4 right-4 z-50">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 border dark:border-slate-800"
          >
            {theme === "light" ? (
              <Moon size={20} className="text-slate-600" />
            ) : (
              <Sun size={20} className="text-amber-400" />
            )}
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="border-none shadow-2xl overflow-hidden dark:bg-card">
            <div className="h-2 bg-indigo-600 w-full" />
            <CardHeader className="space-y-1 pt-8 text-center">
              <div className="mx-auto w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6 transition-colors border-2 border-white dark:border-slate-800 shadow-sm">
                {branding.logo ? (
                  <img
                    src={branding.logo}
                    alt="Logo"
                    className="w-10 h-10 object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Zap size={32} fill="currentColor" />
                )}
              </div>
              <CardTitle className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {branding.appName}
              </CardTitle>
              <CardDescription className="dark:text-slate-400 font-medium">
                {branding.tagline}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 pb-8">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="dark:text-slate-300 font-semibold text-sm"
                  >
                    Email Address
                  </Label>
                  <div className="relative">
                    <MailIcon
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@domainflow.com"
                      className="pl-10 h-12 dark:bg-slate-900 dark:border-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      value={loginForm.email}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, email: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="password"
                      className="dark:text-slate-300 font-semibold text-sm"
                    >
                      Password
                    </Label>
                    <Button
                      variant="link"
                      className="px-0 h-auto text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:no-underline"
                      onClick={() => setIsForgotPasswordDialogOpen(true)}
                    >
                      Forgot password?
                    </Button>
                  </div>
                  <div className="relative">
                    <LockIcon
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 h-12 dark:bg-slate-900 dark:border-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg transition-all shadow-lg active:scale-[0.98] mt-4"
                >
                  Sign In to Dashboard
                </Button>
              </form>
            </CardContent>
            <div className="p-5 bg-slate-50 dark:bg-slate-900/50 border-t dark:border-slate-800 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                Authorized Personnel Only.{" "}
                <Button
                  variant="link"
                  className="px-0 h-auto text-xs text-indigo-600 dark:text-indigo-400 font-bold"
                >
                  Request Support
                </Button>
              </p>
            </div>
          </Card>
          <div className="mt-8 text-center space-y-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold">
              {branding.copyright ||
                `© ${new Date().getFullYear()} ${branding.appName}. All rights reserved.`}
            </p>
            <div className="flex items-center justify-center gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
              <Shield size={12} className="text-emerald-500" />
              <Globe size={12} className="text-blue-500" />
              <Key size={12} className="text-amber-500" />
            </div>
          </div>
        </motion.div>

        {/* Forgot Password Dialog */}
        <Dialog open={isForgotPasswordDialogOpen} onOpenChange={setIsForgotPasswordDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Forgot Password</DialogTitle>
              <DialogDescription>
                Enter your full email address and we'll send you a verification link to reset your password.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input
                type="email"
                placeholder="admin@domainflow.com"
                value={forgotPasswordEmail}
                onChange={(e) => setForgotPasswordEmail(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button onClick={handleForgotPassword}>Send Verification Link</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className={`fixed bottom-8 right-8 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border ${
                toast.type === "success"
                  ? "bg-white border-emerald-100 text-emerald-950 dark:bg-slate-900 dark:border-emerald-950 dark:text-emerald-100"
                  : "bg-white border-red-100 text-red-950 dark:bg-slate-900 dark:border-red-950 dark:text-red-100"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="text-emerald-500" size={24} />
              ) : (
                <XCircle className="text-red-500" size={24} />
              )}
              <p className="font-bold">{toast.message}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen bg-background text-foreground font-sans ${theme}`}
    >
      <ConfirmationDialog
        isOpen={confirmation?.isOpen || false}
        title={confirmation?.title || ""}
        description={confirmation?.description || ""}
        onConfirm={confirmation?.onConfirm || (() => {})}
        onClose={() => setConfirmation(null)}
      />
      <style
        dangerouslySetInnerHTML={{
          __html: `
        :root {
          --primary: ${branding.themeColor};
        }
        .bg-indigo-600 { background-color: var(--primary) !important; }
        .text-indigo-600 { color: var(--primary) !important; }
        .border-indigo-600 { border-color: var(--primary) !important; }
        .hover\\:bg-indigo-700:hover { filter: brightness(0.9); }
        .data-\\[state\\=active\\]\\:border-indigo-600[data-state=active] { border-color: var(--primary) !important; }
      `,
        }}
      />
      {/* Sidebar */}
      <aside className="w-64 border-r bg-sidebar flex flex-col">
        <div className="p-6 flex items-center gap-3 border-bottom">
          {branding.logo ? (
            <img
              src={branding.logo}
              alt="Logo"
              className="w-8 h-8 object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: branding.themeColor }}
            >
              {branding.appName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
          )}
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight leading-none">
              {branding.appName}
            </span>
            {branding.tagline && (
              <span className="text-[10px] text-slate-400 font-medium">
                {branding.tagline}
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {hasPermission("dashboard:view") && (
            <NavItem
              icon={<LayoutDashboard size={20} />}
              label="Dashboard"
              to="/dashboard"
            />
          )}
          {hasPermission("leads:view") && (
            <NavItem icon={<Users size={20} />} label="Leads" to="/leads" />
          )}
          {hasPermission("pipeline:view") && (
            <NavItem
              icon={<LayoutGrid size={20} />}
              label="Pipeline"
              to="/pipeline"
            />
          )}
          {hasPermission("accounts:view") && (
            <NavItem
              icon={<Users size={20} />}
              label="Accounts"
              to="/accounts"
            />
          )}
          {hasPermission("pipeline:view") && (
            <NavItem
              icon={<FileText size={20} />}
              label="Orders"
              to="/orders"
            />
          )}
          {hasPermission("tickets:view") && (
            <NavItem
              icon={<TicketIcon size={20} />}
              label="Ticketing"
              to="/tickets"
            />
          )}
          {hasPermission("calendar:view") && (
            <NavItem
              icon={<CalendarIcon size={20} />}
              label="Calendar"
              to="/calendar"
            />
          )}
          {hasPermission("workflows:inbox:view") && (
            <NavItem
              icon={<Zap size={20} />}
              label="My Inbox"
              to="/workflow_requests"
            />
          )}
          {hasPermission("workflows:cases:manage") && (
            <NavItem
              icon={<Activity size={20} />}
              label="Global Workflows"
              to="/workflow_developments"
            />
          )}
          {hasPermission("workflows:edit") && (
            <NavItem
              icon={<Zap size={20} />}
              label="Workflows Builder"
              to="/workflows"
            />
          )}
          {(hasPermission("templates:email:manage") ||
            hasPermission("templates:forms:manage") ||
            hasPermission("templates:sla:manage")) && (
            <NavItem
              icon={<FileText size={20} />}
              label="Templates"
              to="/templates"
            />
          )}
          {(hasPermission("seo:rankings:view") ||
            hasPermission("ai:generate") ||
            hasPermission("hosting:lookup:dns") ||
            hasPermission("hosting:view")) && (
            <>
              <div className="pt-4 pb-2 px-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Services
                </p>
              </div>
              {hasPermission("seo:rankings:view") && (
                <NavItem
                  icon={<LineChartIcon size={20} />}
                  label="SEO & Perf"
                  to="/seo"
                />
              )}
              {hasPermission("ai:generate") && (
                <NavItem
                  icon={<Cpu size={20} />}
                  label="AI Copywriter"
                  to="/ai_copywriter"
                />
              )}
              {hasPermission("hosting:lookup:dns") && (
                <NavItem
                  icon={<Globe2 size={20} />}
                  label="Domains"
                  to="/domains"
                />
              )}
              {hasPermission("hosting:view") && (
                <NavItem
                  icon={<Server size={20} />}
                  label="Hosting"
                  to="/hosting"
                />
              )}
            </>
          )}
          {(hasPermission("reports:view") ||
            hasPermission("reports:builder:manage") ||
            hasPermission("reports:scheduler:manage") ||
            hasPermission("reports:smtp:manage") ||
            hasPermission("dashboard:view")) && (
            <>
              <div className="pt-4 pb-2 px-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Reporting
                </p>
              </div>
              {hasPermission("dashboard:view") && (
                <NavItem
                  icon={<BarChart3 size={20} />}
                  label="Analytics"
                  to="/analytics"
                />
              )}
              {hasPermission("reports:view") && (
                <NavItem
                  icon={<FileText size={20} />}
                  label="Reports"
                  to="/reports"
                />
              )}
              {hasPermission("reports:builder:manage") && (
                <NavItem
                  icon={<Layout size={20} />}
                  label="Report Builder"
                  to="/report_builder"
                />
              )}
              {hasPermission("reports:scheduler:manage") && (
                <NavItem
                  icon={<Clock size={20} />}
                  label="Report Scheduler"
                  to="/report_scheduler"
                />
              )}
              {hasPermission("marketing:campaigns:manage") && (
                <NavItem
                  icon={<Mail size={20} />}
                  label="Email Comms"
                  to="/email_comms"
                />
              )}
            </>
          )}
        </nav>

        <div className="p-4 border-t space-y-1">
          <NavItem
            icon={<Settings size={20} />}
            label="Settings"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              setIsSettingsOpen(true);
            }}
          />
          <div className="mt-4 p-1 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="w-full justify-start p-2 h-auto hover:bg-white dark:hover:bg-slate-800 text-left rounded-md cursor-pointer">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-medium text-xs overflow-hidden">
                      {currentUser?.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        currentUser?.name[0]
                      )}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-medium truncate">
                        {currentUser?.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {currentUser?.email}
                      </p>
                    </div>
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem
                  onClick={() => {
                    setProfileForm({
                      name: currentUser?.name || "",
                      password: "",
                      confirmPassword: "",
                      avatar: currentUser?.avatar || "",
                    });
                    setIsProfileModalOpen(true);
                  }}
                >
                  <Users size={14} className="mr-2" /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={handleLogout}
                >
                  <XCircle size={14} className="mr-2" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-background flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <Input
              placeholder="Search leads, deals, or workflows..."
              className="pl-10 bg-muted border-none focus-visible:ring-1 focus-visible:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative font-bold"
                >
                  <Bell size={20} />
                  {notifications.filter(
                    (n) =>
                      !n.isRead &&
                      (n.userId === currentUser?.id || n.userId === "all"),
                  ).length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background"></span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl border-slate-200"
                align="end"
              >
                <div className="p-4 border-b bg-slate-50/50 flex items-center justify-between">
                  <h3 className="font-bold text-sm">Notifications</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-[11px] font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                    onClick={async () => {
                      const unread = notifications.filter(
                        (n) =>
                          !n.isRead &&
                          (n.userId === currentUser?.id || n.userId === "all"),
                      );
                      await Promise.all(
                        unread.map((n) =>
                          ApiService.post("notifications", {
                            ...n,
                            isRead: true,
                          }),
                        ),
                      );
                      showToast("All marked as read");
                    }}
                  >
                    Mark all read
                  </Button>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.filter(
                    (n) => n.userId === currentUser?.id || n.userId === "all",
                  ).length === 0 ? (
                    <div className="p-12 text-center">
                      <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                        <Bell className="text-slate-300" size={24} />
                      </div>
                      <p className="text-xs font-bold text-slate-400">
                        No notifications yet
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {notifications
                        .filter(
                          (n) =>
                            n.userId === currentUser?.id || n.userId === "all",
                        )
                        .sort(
                          (a, b) =>
                            new Date(b.createdAt).getTime() -
                            new Date(a.createdAt).getTime(),
                        )
                        .map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "p-4 hover:bg-slate-50 transition-colors cursor-pointer group relative",
                              !n.isRead && "bg-indigo-50/30",
                            )}
                            onClick={async () => {
                              if (!n.isRead) {
                                await ApiService.post("notifications", {
                                  ...n,
                                  isRead: true,
                                });
                              }
                              if (n.link) {
                                // Logic to navigate to link if applicable
                                // For now we just show toast or alert
                              }
                            }}
                          >
                            <div className="flex gap-3">
                              <div
                                className={cn(
                                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
                                  n.type === "Task"
                                    ? "bg-amber-50 text-amber-600 border-amber-100"
                                    : n.type === "Deal"
                                      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                      : n.type === "Workflow"
                                        ? "bg-indigo-50 text-indigo-600 border-indigo-100"
                                        : "bg-slate-50 text-slate-600 border-slate-100",
                                )}
                              >
                                {n.type === "Task" ? (
                                  <CheckCircle2 size={16} />
                                ) : n.type === "Deal" ? (
                                  <TrendingUp size={16} />
                                ) : n.type === "Workflow" ? (
                                  <Zap size={16} />
                                ) : (
                                  <Info size={16} />
                                )}
                              </div>
                              <div className="flex-1 space-y-1">
                                <p className="text-xs font-bold text-slate-900">
                                  {n.title}
                                </p>
                                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                  {n.message}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-1">
                                  {format(
                                    new Date(n.createdAt),
                                    "MMM d, h:mm a",
                                  )}
                                </p>
                              </div>
                              {!n.isRead && (
                                <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-rose-500"
                              onClick={(e) => {
                                e.stopPropagation();
                                ApiService.delete("notifications", n.id);
                              }}
                            >
                              <X size={12} />
                            </Button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => setIsNewCaseDialogOpen(true)}
            >
              <Plus size={18} className="mr-2" />
              New Case
            </Button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>

        <ReportViewer
          isOpen={isReportViewerOpen}
          onOpenChange={setIsReportViewerOpen}
          report={viewingReportData?.report || null}
          template={viewingReportData?.template || null}
          account={viewingReportData?.account || null}
          branding={branding}
        />

        <UserProfileDialog
          isOpen={isProfileModalOpen}
          onOpenChange={setIsProfileModalOpen}
          user={currentUser}
          groups={groups}
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          onSave={handleUpdateProfile}
        />

        <UserModal
          isOpen={isUserModalOpen}
          onOpenChange={setIsUserModalOpen}
          user={editingUser}
          setUser={setEditingUser}
          onSave={handleSaveUser}
          groups={groups}
        />

        <GroupModal
          isOpen={isGroupModalOpen}
          onOpenChange={setIsGroupModalOpen}
          group={editingGroup}
          setGroup={setEditingGroup}
          onSave={handleSaveGroup}
        />

        <NewLeadDialog
          isOpen={isNewLeadDialogOpen}
          onOpenChange={setIsNewLeadDialogOpen}
          newLeadForm={newLeadForm}
          setNewLeadForm={setNewLeadForm}
          onSave={handleAddLead}
          sources={leadSettings.sources}
        />

        {/* New Case Dialog */}
        <NewCaseDialog
          isOpen={isNewCaseDialogOpen}
          onOpenChange={setIsNewCaseDialogOpen}
          caseSearchQuery={caseSearchQuery}
          setCaseSearchQuery={setCaseSearchQuery}
          filteredWorkflows={filteredWorkflows}
          onRunWorkflow={handleRunWorkflow}
        />

        {/* Workflow Editor Dialog */}
        <WorkflowEditorDialog
          isOpen={isWorkflowEditorOpen}
          onOpenChange={setIsWorkflowEditorOpen}
          selectedWorkflow={selectedWorkflow}
          setSelectedWorkflow={setSelectedWorkflow}
          onSave={handleSaveWorkflow}
          setIsAddStepDialogOpen={setIsAddStepDialogOpen}
          forms={forms}
          slas={slas}
          users={users}
          groups={groups}
          emailTemplates={emailTemplates}
          confirmAction={confirmAction}
          theme={theme}
        />

        <WorkflowViewerDialog
          isOpen={isWorkflowViewerOpen}
          onOpenChange={setIsWorkflowViewerOpen}
          viewingWorkflow={viewingWorkflow}
          forms={forms}
          slas={slas}
          users={users}
          groups={groups}
          confirmAction={confirmAction}
          setWorkflows={setWorkflows}
          workflows={workflows}
          handleEditWorkflow={handleEditWorkflow}
        />

        {/* Add Account Dialog */}
        <NewAccountDialog
          isOpen={isNewAccountDialogOpen}
          onOpenChange={(open) => {
            setIsNewAccountDialogOpen(open);
            if (!open) setSelectedAccount(null);
          }}
          selectedAccount={selectedAccount}
          newAccountForm={newAccountForm}
          setNewAccountForm={setNewAccountForm}
          availableStatuses={availableStatuses}
          availableServices={availableServices}
          onSave={handleAddClient}
          generateAccountId={generateAccountId}
          users={users}
        />

        {/* Add Deal Dialog */}
        <PipelineOrderDialog
          isOpen={isNewDealDialogOpen}
          onOpenChange={(open) => {
            setIsNewDealDialogOpen(open);
            if (!open) setSelectedDeal(null);
          }}
          selectedDeal={
            selectedDeal
              ? deals.find((d) => d.id === selectedDeal) || null
              : null
          }
          newDealForm={newDealForm}
          setNewDealForm={setNewDealForm}
          accounts={accounts}
          availableDealStages={pipelineSettings?.stages || availableDealStages}
          onSave={handleAddDeal}
          users={users}
          branding={branding}
          pipelineSettings={pipelineSettings}
        />

        <AccountDetailsDialog
          isOpen={isAccountDialogOpen}
          onOpenChange={setIsAccountDialogOpen}
          selectedAccount={selectedAccount}
          currentUser={currentUser}
          getCurrencySymbol={getCurrencySymbol}
          branding={branding}
          domains={domains}
          hosting={hosting}
          hostingServers={hostingServers}
          contacts={contacts}
          seoMappings={seoMappings}
          workflowRequests={workflowRequests}
          aiCopywriterHistory={aiCopywriterHistory}
          setSelectedAccountDomain={setSelectedAccountDomain}
          setSelectedAccountContact={setSelectedAccountContact}
          setSelectedAccountWorkflowCase={setSelectedAccountWorkflowCase}
          onAddOrder={(accountId) => {
            setPreselectedOrderAccountId(accountId);
            setIsNewOrderDialogOpen(true);
          }}
        />

        {/* Selected Domain pop up inside Account Details context */}
        <DomainDetailsDialog
          isOpen={!!selectedAccountDomain}
          onOpenChange={(open) => {
            if (!open) setSelectedAccountDomain(null);
          }}
          domain={selectedAccountDomain}
          accounts={accounts}
          onClose={() => setSelectedAccountDomain(null)}
        />

        <ContactDetailsDialog
          isOpen={!!selectedAccountContact}
          onOpenChange={(open) => {
            if (!open) setSelectedAccountContact(null);
          }}
          contact={selectedAccountContact}
          accounts={accounts}
          onClose={() => setSelectedAccountContact(null)}
        />

        <AccountWorkflowCaseDialog
          isOpen={!!selectedAccountWorkflowCase}
          onOpenChange={(open) => {
            if (!open) setSelectedAccountWorkflowCase(null);
          }}
          workflowCase={selectedAccountWorkflowCase}
          onClose={() => setSelectedAccountWorkflowCase(null)}
        />

        <AddStepDialog
          isOpen={isAddStepDialogOpen}
          onOpenChange={setIsAddStepDialogOpen}
          newStepType={newStepType}
          setNewStepType={setNewStepType}
          newStepConfig={newStepConfig}
          setNewStepConfig={setNewStepConfig}
          newStepPriority={newStepPriority}
          setNewStepPriority={setNewStepPriority}
          emailTemplates={emailTemplates}
          users={users}
          groups={groups}
          slas={slas}
          forms={forms}
          isEmailSearchOpen={isEmailSearchOpen}
          setIsEmailSearchOpen={setIsEmailSearchOpen}
          onSave={handleAddStep}
        />

        <MarketingEditorDialog
          isOpen={isMarketingEditorOpen}
          onOpenChange={setIsMarketingEditorOpen}
          onClose={() => setIsMarketingEditorOpen(false)}
          onSave={() => setIsMarketingEditorOpen(false)}
        />

        <SettingsDialog
          isOpen={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
          branding={branding}
          setBranding={setBranding}
          retention={retention}
          setRetention={setRetention}
          users={users}
          setUsers={setUsers}
          groups={groups}
          setGroups={setGroups}
          security={security}
          setSecurity={setSecurity}
          logs={logs}
          backups={backups}
          systemSmtp={systemSmtp}
          setSystemSmtp={setSystemSmtp}
          confirmAction={confirmAction}
          setIsUserModalOpen={setIsUserModalOpen}
          setEditingUser={setEditingUser}
          setIsGroupModalOpen={setIsGroupModalOpen}
          setEditingGroup={setEditingGroup}
          showToast={showToast}
          dashboardConfig={dashboardConfig}
          setDashboardConfig={setDashboardConfig}
        />

        <LeadDetailsDialog
          isOpen={isLeadDialogOpen}
          onClose={() => setIsLeadDialogOpen(false)}
          lead={selectedLead}
          onUpdateLead={handleUpdateLead}
          onConvertToDeal={handleConvertToDeal}
          leadSettings={leadSettings}
          currentUserName={currentUser?.name}
          confirmAction={confirmAction}
        />
      </main>

      {/* Account Confirmation Dialogs */}
      <DeleteAccountConfirmation
        isOpen={isDeleteAccountDialogOpen}
        onOpenChange={setIsDeleteAccountDialogOpen}
        accountName={accountToAction?.name}
        onConfirm={handleDeleteAccount}
      />

      <EditAccountConfirmation
        isOpen={isEditAccountConfirmOpen}
        onOpenChange={setIsEditAccountConfirmOpen}
        accountName={accountToAction?.name}
        onConfirm={handleConfirmEditAccount}
      />

      {/* Case Form Dialog */}
      <CaseFormDialog
        isOpen={isCaseFormOpen}
        onOpenChange={setIsCaseFormOpen}
        activeCaseForm={activeCaseForm}
        caseFormData={caseFormData}
        setCaseFormData={setCaseFormData}
        caseFormErrors={caseFormErrors}
        accounts={accounts}
        slas={slas}
        onSubmit={() => {
          if (!validateCaseForm()) return;

          setIsCaseFormOpen(false);
          if (executingWorkflow) {
            const clientFieldId = activeCaseForm?.rows
              .flatMap((r) => r.fields)
              .find((f) => f.type === "account")?.id;
            const selectedClientId = clientFieldId
              ? caseFormData[clientFieldId]
              : undefined;

            // Generate Case ID
            const newCaseId = generateWorkflowCaseId();
            const extendedFormData = { ...caseFormData, caseId: newCaseId };

            // Create Workflow Request
            const highestPriority = getWorkflowSteps(executingWorkflow).reduce(
              (acc, action) => {
                if (action.type === "Task" && action.priority) {
                  const weights: Record<string, number> = {
                    High: 3,
                    Medium: 2,
                    Low: 1,
                  };
                  if (weights[action.priority] > weights[acc])
                    return action.priority;
                }
                return acc;
              },
              "Low" as TaskPriority,
            );

            const initialSteps: ExecutionStep[] = getWorkflowSteps(
              executingWorkflow,
            ).map((a, i) => ({
              id: a.id,
              type: a.type,
              status: i === 0 ? "running" : "pending",
              formId: a.formId,
              description: (a as any).description,
              startedAt: i === 0 ? new Date().toISOString() : undefined,
            }));

            const newRequest: WorkflowRequest = {
              id: Math.random().toString(36).substr(2, 9),
              caseId: newCaseId,
              workflowId: executingWorkflow.id,
              workflowName: executingWorkflow.alias || executingWorkflow.name,
              userName: currentUser.name,
              status: "In Progress",
              priority: highestPriority,
              createdAt: new Date().toISOString(),
              formData: extendedFormData,
              accountId: selectedClientId || "",
              accountName:
                accounts.find((a) => a.id === selectedClientId)?.name ||
                "Unknown",
              executionSteps: initialSteps,
              currentStepIndex: 0,
            };
            setWorkflowCaseIdSettings((prev) => ({
              ...prev,
              nextNumber: prev.nextNumber + 1,
            }));
            setWorkflowRequests([newRequest, ...workflowRequests]);
            setExecutionSteps(initialSteps);
            setCurrentWorkflowRequestId(newRequest.id);
            setCurrentActionIndex(0);
            setIsWorkflowExecutionOpen(true);

            // Persist immediately
            ApiService.post("workflow_requests", newRequest).catch(
              console.error,
            );
          }
        }}
      />
      <ExecutingWorkflowDialog
        isOpen={isWorkflowExecutionOpen}
        onOpenChange={setIsWorkflowExecutionOpen}
        executingWorkflowName={executingWorkflow?.name}
        executionSteps={executionSteps as any}
        onOpenStepForm={() => setIsStepFormOpen(true)}
        accountName={
          workflowRequests.find((r) => r.id === currentWorkflowRequestId)
            ?.accountName
        }
        onCompleteStep={() => {
          const pausedIndex = executionSteps.findIndex(
            (s) => s.status === "paused",
          );
          if (pausedIndex !== -1) {
            const pausedStep = executionSteps[pausedIndex];
            // If it's a RequestReview, we should show the review dialog instead of skipping it
            if (pausedStep.type === "RequestReview") {
              const stepConfig =
                getWorkflowSteps(executingWorkflow)[pausedIndex]?.config;
              setActiveReviewInstructions(stepConfig?.instructions || "");
              setIsReviewDialogOpen(true);
              return;
            }

            completeStep();
          }
        }}
      />

      {/* Workflow Step Form Dialog */}
      <WorkflowStepFormDialog
        isOpen={isStepFormOpen}
        onOpenChange={setIsStepFormOpen}
        activeStepForm={activeStepForm}
        accounts={accounts}
        onSave={(data) => {
          setIsStepFormOpen(false);
          // Advance execution
          let targetIndex =
            currentActionIndex !== -1
              ? currentActionIndex
              : executionSteps.findIndex((s) => s.status === "paused");
          if (executingWorkflow && targetIndex !== -1) {
            // Update workflow request with new form data
            if (currentWorkflowRequestId) {
              setWorkflowRequests((prev) =>
                prev.map((r) =>
                  r.id === currentWorkflowRequestId
                    ? {
                        ...r,
                        formData: { ...(r.formData || {}), ...data },
                      }
                    : r,
                ),
              );
            }

            setExecutionSteps((prev) =>
              prev.map((s, i) =>
                i === targetIndex ? { ...s, status: "completed" } : s,
              ),
            );
            if (
              targetIndex ===
              getWorkflowSteps(executingWorkflow).length - 1
            ) {
              showToast(
                `Workflow "${executingWorkflow.name}" completed successfully!`,
                "success",
              );
              if (currentWorkflowRequestId) {
                setWorkflowRequests((prev) =>
                  prev.map((r) =>
                    r.id === currentWorkflowRequestId
                      ? {
                          ...r,
                          status: "Completed",
                          completedAt: new Date().toISOString(),
                        }
                      : r,
                  ),
                );
              }
              setCurrentActionIndex(-1);
              setTimeout(() => setIsWorkflowExecutionOpen(false), 1500);
            } else {
              setCurrentActionIndex(targetIndex + 1);
            }
          }
        }}
      />

      <ReviewRequestDialog
        isOpen={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
        instructions={activeReviewInstructions}
        onApprove={(comment) => {
          showToast(
            "Review Approved" + (comment ? `: ${comment}` : ""),
            "success",
          );
          // Advance execution
          let targetIndex =
            currentActionIndex !== -1
              ? currentActionIndex
              : executionSteps.findIndex((s) => s.status === "paused");
          if (executingWorkflow && targetIndex !== -1) {
            const currentStepId = executionSteps[targetIndex].id;
            const approveEdge = executingWorkflow.edges?.find(
              (e) => e.source === currentStepId && e.sourceHandle === "approve",
            );

            if (approveEdge) {
              const targetNode = executingWorkflow.nodes?.find(
                (n) => n.id === approveEdge.target,
              );
              if (targetNode) {
                setExecutionSteps((prev) => {
                  const newSteps = [...prev];
                  newSteps[targetIndex] = {
                    ...newSteps[targetIndex],
                    status: "completed",
                    completedAt: new Date().toISOString(),
                    comment: comment,
                  };
                  newSteps.splice(targetIndex + 1, 0, {
                    id: targetNode.id,
                    type: targetNode.data.stepConfig.type as any,
                    status: "pending",
                    formId: (targetNode.data.stepConfig.config as any).formId,
                    description: targetNode.data.description,
                    startedAt: new Date().toISOString(),
                  });
                  return newSteps;
                });
                setCurrentActionIndex(targetIndex + 1);
                return;
              }
            }

            completeStep(comment);
          }
        }}
        onSendBack={(comment, destination) => {
          showToast(
            `Review Sent Back to ${destination}` +
              (comment ? ` with comment: ${comment}` : ""),
            "success",
          );
          let targetIndex =
            currentActionIndex !== -1
              ? currentActionIndex
              : executionSteps.findIndex((s) => s.status === "paused");
          if (executingWorkflow && targetIndex !== -1) {
            const currentStepId = executionSteps[targetIndex].id;
            const sendBackEdge = executingWorkflow.edges?.find(
              (e) =>
                e.source === currentStepId && e.sourceHandle === "sendBack",
            );

            if (sendBackEdge) {
              const targetNode = executingWorkflow.nodes?.find(
                (n) => n.id === sendBackEdge.target,
              );
              if (targetNode) {
                setExecutionSteps((prev) => {
                  const newSteps = [...prev];
                  newSteps[targetIndex] = {
                    ...newSteps[targetIndex],
                    status: "sent_back",
                    completedAt: new Date().toISOString(),
                    comment: comment,
                  };
                  newSteps.splice(targetIndex + 1, 0, {
                    id: targetNode.id,
                    type: targetNode.data.stepConfig.type as any,
                    status: "pending",
                    formId: (targetNode.data.stepConfig.config as any).formId,
                    description: targetNode.data.description,
                    startedAt: new Date().toISOString(),
                  });
                  return newSteps;
                });
                setCurrentActionIndex(targetIndex + 1);
                return;
              }
            }

            setExecutionSteps((prev) =>
              prev.map((s, i) => {
                if (i === targetIndex) {
                  return {
                    ...s,
                    status: "sent_back",
                    completedAt: new Date().toISOString(),
                    comment: comment || s.comment,
                  };
                }
                return s;
              }),
            );
            setCurrentActionIndex(-1);
            setTimeout(() => {
              setIsWorkflowExecutionOpen(false);
            }, 1500);
          }
        }}
      />

      <NewOrderDialog
        isOpen={isNewOrderDialogOpen}
        onClose={() => {
          setIsNewOrderDialogOpen(false);
          setPreselectedOrderAccountId(undefined);
          setSelectedOrderToEdit(null);
        }}
        accounts={accounts}
        workflows={workflows}
        availableServices={availableServices}
        onCreateOrder={handleCreateOrder}
        onUpdateOrder={handleUpdateOrder}
        preselectedAccountId={preselectedOrderAccountId}
        existingOrder={selectedOrderToEdit}
        branding={branding}
        users={users}
      />

      <MarkAsLostDialog
        isOpen={isLostDialogOpen}
        onClose={() => setIsLostDialogOpen(false)}
        deal={dealToMarkLost}
        reasons={pipelineSettings.lostReasons}
        onConfirm={async (reason: string) => {
          if (dealToMarkLost) {
            const updated = {
              ...dealToMarkLost,
              stage: pipelineSettings?.lostStage ?? 'Closed Lost' as any,
              status: 'Lost' as const,
              lostReason: reason,
              lostAt: new Date().toISOString(),
              activities: [
                ...(dealToMarkLost.activities || []),
                {
                  id: Math.random().toString(36).substring(2, 9),
                  action: `Marked as Lost. Reason: ${reason}`,
                  user: currentUser?.name || "Unknown User",
                  timestamp: new Date().toLocaleString(),
                },
              ],
            };
            try {
              await ApiService.post("deals", updated);
              setDeals((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
              queryClient.invalidateQueries({ queryKey: ["deals"] });
              showToast(`Deal "${updated.title}" marked as Lost`, "success");
            } catch (e) {
              showToast("Failed to mark deal as lost", "error");
            }
            setIsLostDialogOpen(false);
            setDealToMarkLost(null);
          }
        }}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-8 right-8 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border ${
              toast.type === "success"
                ? "bg-white border-emerald-100 text-emerald-900"
                : "bg-white border-red-100 text-red-900"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="text-emerald-500" size={24} />
            ) : (
              <XCircle className="text-red-500" size={24} />
            )}
            <p className="font-bold">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MarkAsLostDialog({ isOpen, onClose, deal, reasons, onConfirm }: any) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) setReason("");
  }, [isOpen]);

  if (!deal) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Mark Deal as Lost</DialogTitle>
          <DialogDescription>
            Please provide a reason why "{deal.title}" was lost.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label>Lost Reason</Label>
          <Select value={reason} onValueChange={setReason}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select a reason" />
            </SelectTrigger>
            <SelectContent>
              {reasons?.map((r: string) => (
                <SelectItem key={r} value={r}>{r}</SelectItem>
              ))}
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
              className="bg-red-600 hover:bg-red-700 text-white" 
              onClick={() => onConfirm(reason)}
              disabled={!reason}
          >
            Confirm Lost
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
