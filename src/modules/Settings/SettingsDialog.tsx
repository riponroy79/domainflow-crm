import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import {
  Globe,
  Clock,
  Users,
  UserPlus,
  MoreHorizontal,
  Plus,
  Shield,
  Activity,
  Database,
  Lock,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Edit,
  Trash2,
  XCircle,
  RefreshCw,
  Upload,
  LayoutGrid,
  Server,
} from "lucide-react";
import { ApiService } from "@/services/apiService";
import {
  User,
  Group,
  ActivityLog,
  Backup,
  BrandingSettings,
  SecuritySettings,
  DashboardConfig,
  SMTPConfig,
} from "@/types";
import { CurrencySelector } from "../Pipeline/CurrencySelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  branding: BrandingSettings;
  setBranding: (b: BrandingSettings) => void;
  retention: { reports: number; backups: number; logs: number };
  setRetention: (r: { reports: number; backups: number; logs: number }) => void;
  users: User[];
  setUsers: (u: User[]) => void;
  groups: Group[];
  setGroups: (g: Group[]) => void;
  security: SecuritySettings;
  setSecurity: (s: SecuritySettings) => void;
  logs: ActivityLog[];
  backups: Backup[];
  confirmAction: (title: string, desc: string, onConfirm: () => void) => void;
  setIsUserModalOpen: (open: boolean) => void;
  setEditingUser: (u: Partial<User> | null) => void;
  setIsGroupModalOpen: (open: boolean) => void;
  setEditingGroup: (g: Partial<Group> | null) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
  dashboardConfig: DashboardConfig;
  setDashboardConfig: (d: DashboardConfig) => void;
  systemSmtp: SMTPConfig | null;
  setSystemSmtp: (config: SMTPConfig) => void;
}

export function SettingsDialog({
  isOpen,
  onOpenChange,
  branding,
  setBranding,
  retention,
  setRetention,
  users,
  setUsers,
  groups,
  setGroups,
  security,
  setSecurity,
  logs,
  backups,
  confirmAction,
  setIsUserModalOpen,
  setEditingUser,
  setIsGroupModalOpen,
  setEditingGroup,
  showToast,
  dashboardConfig,
  setDashboardConfig,
  systemSmtp,
  setSystemSmtp,
}: SettingsDialogProps) {
  const [logSearchTerm, setLogSearchTerm] = useState("");

  const [smtpName, setSmtpName] = useState(systemSmtp?.name || "");
  const [smtpHost, setSmtpHost] = useState(systemSmtp?.host || "");
  const [smtpPort, setSmtpPort] = useState(systemSmtp?.port || 587);
  const [smtpUser, setSmtpUser] = useState(systemSmtp?.user || "");
  const [smtpPass, setSmtpPass] = useState(systemSmtp?.pass || "");
  const [smtpFromEmail, setSmtpFromEmail] = useState(
    systemSmtp?.fromEmail || "",
  );
  const [smtpFromName, setSmtpFromName] = useState(systemSmtp?.fromName || "");
  const [smtpEncryption, setSmtpEncryption] = useState<
    "None" | "Auto" | "SSL/TLS" | "STARTTLS"
  >((systemSmtp?.encryption as any) || "Auto");

  useEffect(() => {
    if (systemSmtp) {
      setSmtpName(systemSmtp.name || "");
      setSmtpHost(systemSmtp.host || "");
      setSmtpPort(systemSmtp.port || 587);
      setSmtpUser(systemSmtp.user || "");
      setSmtpPass(systemSmtp.pass || "");
      setSmtpFromEmail(systemSmtp.fromEmail || "");
      setSmtpFromName(systemSmtp.fromName || "");
      setSmtpEncryption((systemSmtp.encryption as any) || "Auto");
    }
  }, [systemSmtp]);

  const handleSaveSMTP = async () => {
    const smtpData: SMTPConfig = {
      id: "system_smtp",
      name: smtpName,
      host: smtpHost,
      port: smtpPort,
      user: smtpUser,
      pass: smtpPass,
      fromEmail: smtpFromEmail,
      fromName: smtpFromName,
      encryption: smtpEncryption,
    };

    try {
      await ApiService.post("settings", { id: "system_smtp", value: smtpData });
      setSystemSmtp(smtpData);
      showToast("System SMTP configuration saved successfully");
    } catch (e) {
      console.error("Failed to save SMTP", e);
      showToast("Failed to save SMTP", "error");
    }
  };
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] sm:max-w-[1000px] max-h-[90vh] overflow-y-auto dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle>System Settings</DialogTitle>
            <DialogDescription>
              Manage your company profile, security, and application
              preferences.
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="branding" className="w-full mt-4">
            <TabsList className="w-full justify-start border-b dark:border-slate-800 rounded-none bg-transparent h-auto p-0 mb-6 flex-wrap font-bold">
              <TabsTrigger
                value="dashboard"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="branding"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Branding & Retention
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Users & Groups
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Security
              </TabsTrigger>
              <TabsTrigger
                value="logs"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Activity Log
              </TabsTrigger>
              <TabsTrigger
                value="backup"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                Backup
              </TabsTrigger>
              <TabsTrigger
                value="smtp"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2 dark:text-slate-400 dark:data-[state=active]:text-white"
              >
                SMTP Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <h3 className="font-bold flex items-center gap-2">
                <LayoutGrid size={18} className="text-indigo-600" /> Dashboard
                Widgets
              </h3>
              <p className="text-sm text-slate-500">
                Toggle the widgets you want to see on your dashboard.
              </p>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Revenue</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showRevenue
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showRevenue: !dashboardConfig.showRevenue,
                      })
                    }
                  >
                    {dashboardConfig.showRevenue ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Leads</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showLeads
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showLeads: !dashboardConfig.showLeads,
                      })
                    }
                  >
                    {dashboardConfig.showLeads ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Domain Sales</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showDomainSales
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showDomainSales: !dashboardConfig.showDomainSales,
                      })
                    }
                  >
                    {dashboardConfig.showDomainSales ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Hosting</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showHosting
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showHosting: !dashboardConfig.showHosting,
                      })
                    }
                  >
                    {dashboardConfig.showHosting ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Revenue Chart</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showRevenueChart
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showRevenueChart: !dashboardConfig.showRevenueChart,
                      })
                    }
                  >
                    {dashboardConfig.showRevenueChart ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Recent Deals</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showRecentDeals
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showRecentDeals: !dashboardConfig.showRecentDeals,
                      })
                    }
                  >
                    {dashboardConfig.showRecentDeals ? "Enabled" : "Disabled"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Pending Comms</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className={
                      dashboardConfig.showPendingComms
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : ""
                    }
                    onClick={() =>
                      setDashboardConfig({
                        ...dashboardConfig,
                        showPendingComms: !dashboardConfig.showPendingComms,
                      })
                    }
                  >
                    {dashboardConfig.showPendingComms ? "Enabled" : "Disabled"}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Workflow Developments</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className={
                        dashboardConfig.showWorkflowDevs
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : ""
                      }
                      onClick={() =>
                        setDashboardConfig({
                          ...dashboardConfig,
                          showWorkflowDevs: !dashboardConfig.showWorkflowDevs,
                        })
                      }
                    >
                      {dashboardConfig.showWorkflowDevs
                        ? "Enabled"
                        : "Disabled"}
                    </Button>
                    {dashboardConfig.showWorkflowDevs && (
                      <div className="flex gap-1">
                        {["pending", "completed", "inProgress"].map((s) => (
                          <Button
                            key={s}
                            variant="outline"
                            size="sm"
                            className={
                              dashboardConfig.trackWorkflowDevsStatus[
                                s as keyof typeof dashboardConfig.trackWorkflowDevsStatus
                              ]
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : ""
                            }
                            onClick={() =>
                              setDashboardConfig({
                                ...dashboardConfig,
                                trackWorkflowDevsStatus: {
                                  ...dashboardConfig.trackWorkflowDevsStatus,
                                  [s]: !dashboardConfig.trackWorkflowDevsStatus[
                                    s as keyof typeof dashboardConfig.trackWorkflowDevsStatus
                                  ],
                                },
                              })
                            }
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show Workflow Inbox</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className={
                        dashboardConfig.showWorkflowInbox
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : ""
                      }
                      onClick={() =>
                        setDashboardConfig({
                          ...dashboardConfig,
                          showWorkflowInbox: !dashboardConfig.showWorkflowInbox,
                        })
                      }
                    >
                      {dashboardConfig.showWorkflowInbox
                        ? "Enabled"
                        : "Disabled"}
                    </Button>
                    {dashboardConfig.showWorkflowInbox && (
                      <div className="flex gap-1">
                        {["pending", "completed", "inProgress"].map((s) => (
                          <Button
                            key={s}
                            variant="outline"
                            size="sm"
                            className={
                              dashboardConfig.trackWorkflowInboxStatus[
                                s as keyof typeof dashboardConfig.trackWorkflowInboxStatus
                              ]
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : ""
                            }
                            onClick={() =>
                              setDashboardConfig({
                                ...dashboardConfig,
                                trackWorkflowInboxStatus: {
                                  ...dashboardConfig.trackWorkflowInboxStatus,
                                  [s]: !dashboardConfig
                                    .trackWorkflowInboxStatus[
                                    s as keyof typeof dashboardConfig.trackWorkflowInboxStatus
                                  ],
                                },
                              })
                            }
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg dark:border-slate-800">
                  <Label>Show All Accounts Status Count</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className={
                        dashboardConfig.showAccountList
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                          : ""
                      }
                      onClick={() =>
                        setDashboardConfig({
                          ...dashboardConfig,
                          showAccountList: !dashboardConfig.showAccountList,
                        })
                      }
                    >
                      {dashboardConfig.showAccountList ? "Enabled" : "Disabled"}
                    </Button>
                    {dashboardConfig.showAccountList && (
                      <div className="flex gap-1">
                        {["active", "inactive", "suspended", "pending"].map(
                          (s) => (
                            <Button
                              key={s}
                              variant="outline"
                              size="sm"
                              className={
                                dashboardConfig.trackAccountStatus[
                                  s as keyof typeof dashboardConfig.trackAccountStatus
                                ]
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                  : ""
                              }
                              onClick={() =>
                                setDashboardConfig({
                                  ...dashboardConfig,
                                  trackAccountStatus: {
                                    ...dashboardConfig.trackAccountStatus,
                                    [s]: !dashboardConfig.trackAccountStatus[
                                      s as keyof typeof dashboardConfig.trackAccountStatus
                                    ],
                                  },
                                })
                              }
                            >
                              {s}
                            </Button>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="branding" className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Globe size={18} className="text-indigo-600" /> Branding
                  </h3>
                  <div className="grid gap-2">
                    <Label>Application Name</Label>
                    <Input
                      value={branding.appName}
                      onChange={(e) =>
                        setBranding({ ...branding, appName: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Tagline</Label>
                    <Input
                      value={branding.tagline}
                      onChange={(e) =>
                        setBranding({ ...branding, tagline: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Theme Color</Label>
                    <div className="flex gap-3 items-center">
                      <Input
                        type="color"
                        value={branding.themeColor}
                        onChange={(e) =>
                          setBranding({
                            ...branding,
                            themeColor: e.target.value,
                          })
                        }
                        className="w-12 h-10 p-1"
                      />
                      <span className="text-sm font-mono">
                        {branding.themeColor}
                      </span>
                    </div>
                  </div>
                  <div className="grid gap-2 pt-2">
                    <Label>Copyright Message (Login Page)</Label>
                    <Textarea
                      placeholder="e.g. © 2024 DomainFlow CRM. All rights reserved."
                      value={branding.copyright || ""}
                      onChange={(e) =>
                        setBranding({
                          ...branding,
                          copyright: e.target.value,
                        })
                      }
                      className="h-20"
                    />
                  </div>
                  <div className="grid gap-2 pt-2">
                    <Label>Company Logo</Label>
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Logo URL (optional)"
                            value={
                              branding.logo?.startsWith("data:")
                                ? "Direct Upload (Base64)"
                                : branding.logo || ""
                            }
                            readOnly={branding.logo?.startsWith("data:")}
                            onChange={(e) =>
                              setBranding({ ...branding, logo: e.target.value })
                            }
                            className="flex-1"
                          />
                          {branding.logo && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 h-10"
                              onClick={() =>
                                setBranding({ ...branding, logo: "" })
                              }
                            >
                              Clear
                            </Button>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full h-9 border-dashed"
                          onClick={() =>
                            document.getElementById("logo-upload")?.click()
                          }
                        >
                          <Upload className="w-4 h-4 mr-2" /> Upload Logo File
                        </Button>
                        <input
                          id="logo-upload"
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 2 * 1024 * 1024) {
                                showToast("Logo must be under 2MB", "error");
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setBranding({
                                  ...branding,
                                  logo: reader.result as string,
                                });
                                showToast("Logo uploaded successfully!");
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </div>
                      <div className="w-24 h-24 border-2 border-dashed rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 overflow-hidden group relative">
                        {branding.logo ? (
                          <img
                            src={branding.logo}
                            alt="Logo"
                            className="max-w-[80%] max-h-[80%] object-contain"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Globe className="w-8 h-8 text-slate-300" />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-2 pt-2">
                    <Label>Default Currency</Label>
                    <CurrencySelector
                      value={branding.defaultCurrency || "GBP"}
                      onChange={(v) =>
                        setBranding({ ...branding, defaultCurrency: v })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Clock size={18} className="text-indigo-600" /> Data
                    Retention
                  </h3>
                  <div className="grid gap-2">
                    <Label>Reports Retention (Days)</Label>
                    <Input
                      type="number"
                      value={retention.reports}
                      onChange={(e) =>
                        setRetention({
                          ...retention,
                          reports: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Backups Retention (Days)</Label>
                    <Input
                      type="number"
                      value={retention.backups}
                      onChange={(e) =>
                        setRetention({
                          ...retention,
                          backups: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Logs Retention (Days)</Label>
                    <Input
                      type="number"
                      value={retention.logs}
                      onChange={(e) =>
                        setRetention({
                          ...retention,
                          logs: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="pt-6 border-t mt-6">
                    <h3 className="font-bold flex items-center gap-2 mb-4">
                      <Database size={18} className="text-indigo-600" /> Data
                      Management
                    </h3>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        onClick={() =>
                          confirmAction(
                            "Delete All Demo Data",
                            "Are you sure you want to delete all demo data? This action is irreversible.",
                            async () => {
                              try {
                                await ApiService.post(
                                  "admin/clear-demo-data",
                                  {},
                                );
                                showToast("Demo data deleted successfully!");
                                window.location.reload();
                              } catch (e) {
                                showToast(
                                  "Failed to delete demo data",
                                  "error",
                                );
                              }
                            },
                          )
                        }
                      >
                        Delete All Data
                      </Button>
                      <Button
                        variant="outline"
                        className="border-emerald-200 text-emerald-700"
                        onClick={() =>
                          confirmAction(
                            "Add Demo Data",
                            "Are you sure you want to add demo data?",
                            async () => {
                              try {
                                await ApiService.post(
                                  "admin/populate-demo-data",
                                  {},
                                );
                                showToast("Demo data added successfully!");
                                window.location.reload();
                              } catch (e) {
                                showToast("Failed to add demo data", "error");
                              }
                            },
                          )
                        }
                      >
                        Add Demo Data
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Users size={18} className="text-indigo-600" /> User
                  Management
                </h3>
                <Button
                  size="sm"
                  className="bg-indigo-600"
                  onClick={() => {
                    setEditingUser({
                      name: "",
                      email: "",
                      role: "User",
                      status: "Active",
                    });
                    setIsUserModalOpen(true);
                  }}
                >
                  <UserPlus size={14} className="mr-2" /> Add User
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Group / Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users
                    .filter(
                      (u, index, self) =>
                        index === self.findIndex((t) => t.id === u.id),
                    )
                    .map((user) => {
                      const group = groups.find((g) => g.id === user.groupId);
                      const effectiveRole = group ? group.role : user.role;
                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold overflow-hidden">
                                {user.avatar ? (
                                  <img
                                    src={user.avatar}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  user.name?.[0] || "?"
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-xs text-slate-500">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge variant="outline" className="w-fit">
                                {effectiveRole}
                              </Badge>
                              {group && (
                                <span className="text-[10px] text-slate-400">
                                  Group: {group.name}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                user.status === "Active"
                                  ? "bg-emerald-500/10 text-emerald-500"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                              }
                            >
                              {user.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal size={14} />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    confirmAction(
                                      "Edit User",
                                      `Are you sure you want to edit user ${user.name}?`,
                                      () => {
                                        // Clone user and strip password so it doesn't show in the edit form
                                        const {
                                          password,
                                          ...userWithoutPassword
                                        } = user;
                                        setEditingUser(userWithoutPassword);
                                        setIsUserModalOpen(true);
                                      },
                                    );
                                  }}
                                >
                                  Edit User
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    const newStatus =
                                      user.status === "Active"
                                        ? "Inactive"
                                        : "Active";
                                    confirmAction(
                                      `${newStatus === "Active" ? "Activate" : "Deactivate"} User`,
                                      `Are you sure you want to ${newStatus === "Active" ? "activate" : "deactivate"} user ${user.name}?`,
                                      async () => {
                                        const updatedUser = {
                                          ...user,
                                          status: newStatus as
                                            | "Active"
                                            | "Inactive",
                                        };
                                        try {
                                          await ApiService.post(
                                            "users",
                                            updatedUser,
                                          );
                                          setUsers(
                                            users.map((u) =>
                                              u.id === user.id
                                                ? updatedUser
                                                : u,
                                            ),
                                          );
                                          showToast(
                                            `User ${updatedUser.status === "Active" ? "activated" : "deactivated"}`,
                                          );
                                        } catch (e) {
                                          showToast(
                                            "Failed to update user status",
                                            "error",
                                          );
                                        }
                                      },
                                    );
                                  }}
                                >
                                  {user.status === "Active"
                                    ? "Deactivate"
                                    : "Activate"}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() =>
                                    confirmAction(
                                      "Delete User",
                                      "Are you sure you want to permanently delete this user?",
                                      async () => {
                                        try {
                                          await ApiService.delete(
                                            "users",
                                            user.id,
                                          );
                                          setUsers(
                                            users.filter(
                                              (u) => u.id !== user.id,
                                            ),
                                          );
                                          showToast(
                                            "User deleted successfully",
                                          );
                                        } catch (e) {
                                          showToast(
                                            "Failed to delete user",
                                            "error",
                                          );
                                        }
                                      },
                                    )
                                  }
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>

              <div className="pt-8 border-t">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Shield size={18} className="text-indigo-600" /> Custom
                    Roles & Permissions
                  </h3>
                  <Button
                    size="sm"
                    className="bg-indigo-600"
                    onClick={() => {
                      setEditingGroup({
                        name: "",
                        role: "User",
                        permissions: [],
                      });
                      setIsGroupModalOpen(true);
                    }}
                  >
                    <Plus size={14} className="mr-2" /> Add Role
                  </Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role Name</TableHead>
                      <TableHead>Base Role</TableHead>
                      <TableHead>Permissions</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groups.map((group) => (
                      <TableRow key={group.id} className="group">
                        <TableCell className="font-bold text-slate-900 dark:text-slate-100">
                          {group.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-none"
                          >
                            {group.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[300px]">
                          <div className="flex flex-wrap gap-1">
                            {group.permissions?.slice(0, 3).map((p) => (
                              <Badge
                                key={p}
                                variant="outline"
                                className="text-[9px] px-1.5 py-0 bg-indigo-50/30 text-indigo-600 border-indigo-100/50"
                              >
                                {p.includes(":")
                                  ? p.split(":")[1].charAt(0).toUpperCase() +
                                    p.split(":")[1].slice(1)
                                  : p
                                      .split("_")
                                      .pop()
                                      ?.charAt(0)
                                      .toUpperCase() +
                                    p.split("_").pop()?.slice(1)}
                              </Badge>
                            ))}
                            {group.permissions &&
                              group.permissions.length > 3 && (
                                <Badge
                                  variant="outline"
                                  className="text-[9px] px-1.5 py-0 text-slate-400"
                                >
                                  +{group.permissions.length - 3} more
                                </Badge>
                              )}
                            {(!group.permissions ||
                              group.permissions.length === 0) && (
                              <span className="text-xs text-slate-400 italic">
                                No permissions
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-indigo-600"
                              onClick={() => {
                                confirmAction(
                                  "Edit Role",
                                  `Are you sure you want to edit the permissions and settings for the "${group.name}" role?`,
                                  () => {
                                    setEditingGroup(group);
                                    setIsGroupModalOpen(true);
                                  },
                                );
                              }}
                            >
                              <Edit size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-red-500"
                              onClick={() =>
                                confirmAction(
                                  "Delete Role",
                                  `Are you sure you want to delete the role "${group.name}"?`,
                                  async () => {
                                    try {
                                      await ApiService.delete(
                                        "groups",
                                        group.id,
                                      );
                                      setGroups(
                                        groups.filter((g) => g.id !== group.id),
                                      );
                                      showToast("Role deleted successfully");
                                    } catch (e) {
                                      showToast(
                                        "Failed to delete group",
                                        "error",
                                      );
                                    }
                                  },
                                )
                              }
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Shield size={18} className="text-indigo-600" /> Brute Force
                    Protection
                  </h3>
                  <div className="grid gap-2">
                    <Label>Failed Login Threshold</Label>
                    <Input
                      type="number"
                      value={security.failedThreshold}
                      onChange={(e) =>
                        setSecurity({
                          ...security,
                          failedThreshold: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Lockout Window (Minutes)</Label>
                    <Input
                      type="number"
                      value={security.lockoutWindow}
                      onChange={(e) =>
                        setSecurity({
                          ...security,
                          lockoutWindow: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Lock size={18} className="text-indigo-600" /> IP Access
                    Control
                  </h3>
                  <div className="flex gap-2">
                    <Input placeholder="Add IP to block..." />
                    <Button size="sm" variant="outline">
                      Block
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Blocked IPs
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {security.blockedIPs.map((ip) => (
                        <Badge
                          key={ip}
                          variant="secondary"
                          className="bg-red-50 text-red-700 border-none"
                        >
                          {ip}{" "}
                          <XCircle size={12} className="ml-1 cursor-pointer" />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="logs" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Activity size={18} className="text-indigo-600" /> Audit Trail
                </h3>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search logs..."
                    className="w-48"
                    value={logSearchTerm}
                    onChange={(e) => setLogSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs
                    .filter(
                      (log) =>
                        log.user
                          .toLowerCase()
                          .includes(logSearchTerm.toLowerCase()) ||
                        log.action
                          .toLowerCase()
                          .includes(logSearchTerm.toLowerCase()) ||
                        log.details
                          .toLowerCase()
                          .includes(logSearchTerm.toLowerCase()),
                    )
                    .map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="text-xs whitespace-nowrap">
                          {log.date}
                        </TableCell>
                        <TableCell className="font-medium">
                          {log.user}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          {log.details}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="backup" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Database size={18} className="text-indigo-600" /> System
                  Backup
                </h3>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <RefreshCw size={14} className="mr-2" /> Restore
                  </Button>
                  <Button size="sm" className="bg-indigo-600">
                    <Upload size={14} className="mr-2" /> Manual Backup
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border dark:border-slate-800 space-y-4">
                <p className="text-sm font-bold">Backup Scheduler</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Frequency</Label>
                    <Select defaultValue="Daily">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Daily">Daily</SelectItem>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Execution Time</Label>
                    <Input type="time" defaultValue="02:00" />
                  </div>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Download</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell>{backup.date}</TableCell>
                      <TableCell>{backup.size}</TableCell>
                      <TableCell>
                        <Badge className="bg-emerald-50 text-emerald-700 border-none">
                          {backup.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Download size={14} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="smtp" className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Server size={18} className="text-indigo-600" /> System SMTP
                  Configuration
                </h3>
                <p className="text-sm text-slate-500">
                  Configure the primary outgoing email server used by the CRM.
                </p>
              </div>

              <div className="grid gap-4 max-w-2xl">
                <div className="grid gap-2">
                  <Label>Configuration Name</Label>
                  <Input
                    placeholder="e.g. Primary System Email"
                    value={smtpName}
                    onChange={(e) => setSmtpName(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>SMTP Host</Label>
                    <Input
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Port</Label>
                    <Input
                      type="number"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Username</Label>
                    <Input
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value={smtpPass}
                      onChange={(e) => setSmtpPass(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>From Name</Label>
                    <Input
                      placeholder="e.g. System Admin"
                      value={smtpFromName}
                      onChange={(e) => setSmtpFromName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>From Email</Label>
                    <Input
                      value={smtpFromEmail}
                      onChange={(e) => setSmtpFromEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Encryption</Label>
                  <Select
                    value={smtpEncryption}
                    onValueChange={(
                      v: "None" | "Auto" | "SSL/TLS" | "STARTTLS",
                    ) => setSmtpEncryption(v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="None">None</SelectItem>
                      <SelectItem value="Auto">Auto</SelectItem>
                      <SelectItem value="SSL/TLS">SSL / TLS</SelectItem>
                      <SelectItem value="STARTTLS">STARTTLS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4 border-t dark:border-slate-800">
                <Button
                  className="bg-indigo-600"
                  onClick={handleSaveSMTP}
                  disabled={!smtpHost}
                >
                  Save SMTP Settings
                </Button>
              </div>
            </TabsContent>
          </Tabs>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t dark:border-slate-800">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button
              className="bg-indigo-600"
              onClick={() => {
                showToast("Settings saved successfully!");
                onOpenChange(false);
              }}
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
