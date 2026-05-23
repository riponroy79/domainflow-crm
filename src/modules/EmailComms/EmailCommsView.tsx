import React, { useState } from "react";
import {
  Plus,
  Mail,
  Edit,
  Server,
} from "lucide-react";
import {
  SMTPConfig,
  Campaign,
  Lead,
  Account,
  Deal,
} from "@/types";
import { ApiService } from "@/services/apiService";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface EmailCommsViewProps {
  smtpConfigs: SMTPConfig[];
  setSmtpConfigs: (configs: SMTPConfig[]) => void;
  campaigns: Campaign[];
  setCampaigns: (campaigns: Campaign[]) => void;
  onEdit: () => void;
  leads: Lead[];
  accounts: Account[];
  deals: Deal[];
}

export function EmailCommsView({
  smtpConfigs,
  setSmtpConfigs,
  campaigns,
  setCampaigns,
  onEdit,
  leads,
  accounts,
  deals,
}: EmailCommsViewProps) {
  const [activeTab, setActiveTab] = useState<"templates" | "campaigns" | "smtp">(
    "campaigns",
  );

  const [isNewSMTPDialogOpen, setIsNewSMTPDialogOpen] = useState(false);
  const [editingSMTP, setEditingSMTP] = useState<SMTPConfig | null>(null);

  const [isNewCampaignDialogOpen, setIsNewCampaignDialogOpen] = useState(false);

  // States for New Campaign:
  const [campaignName, setCampaignName] = useState("");
  const [campaignMailer, setCampaignMailer] = useState("");
  const [campaignSentTo, setCampaignSentTo] = useState<
    "Sales Pipeline" | "Leads" | "Accounts"
  >("Sales Pipeline");
  const [campaignStatusFilter, setCampaignStatusFilter] = useState("All");

  // States for New SMTP:
  const [smtpName, setSmtpName] = useState("");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpFromEmail, setSmtpFromEmail] = useState("");
  const [smtpFromName, setSmtpFromName] = useState("");
  const [smtpEncryption, setSmtpEncryption] = useState<
    "None" | "Auto" | "SSL/TLS" | "STARTTLS"
  >("Auto");

  const handleSaveSMTP = async () => {
    const smtpData: SMTPConfig = editingSMTP 
      ? {
          ...editingSMTP,
          name: smtpName,
          host: smtpHost,
          port: smtpPort,
          user: smtpUser,
          pass: smtpPass,
          fromEmail: smtpFromEmail,
          fromName: smtpFromName,
          encryption: smtpEncryption,
        }
      : {
          id: "smtp_" + Date.now(),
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
      await ApiService.post("smtp_configs", smtpData);
      if (editingSMTP) {
        setSmtpConfigs(smtpConfigs.map((c) => (c.id === editingSMTP.id ? smtpData : c)));
      } else {
        setSmtpConfigs([...smtpConfigs, smtpData]);
      }
      setIsNewSMTPDialogOpen(false);
    } catch (e) {
      console.error("Failed to save SMTP", e);
    }
  };

  const handleSaveCampaign = async (isWelcome = false) => {
    const newCampaign: Campaign = {
      id: "camp_" + Date.now(),
      name: isWelcome ? "Welcome Campaign" : campaignName,
      subject: isWelcome ? "Welcome!" : "Campaign subject",
      sentCount: 0,
      openRate: 0,
      mailerId: campaignMailer,
      sentTo: campaignSentTo,
      accountStatusFilter: campaignStatusFilter,
      createdAt: new Date().toLocaleDateString(),
      status: isWelcome ? "Ready" : "Draft",
    };
    try {
      await ApiService.post("campaigns", newCampaign);
      setCampaigns([newCampaign, ...campaigns]);
      setIsNewCampaignDialogOpen(false);
    } catch (e) {
      console.error("Failed to save campaign", e);
    }
  };

  const handleRunCampaign = async (id: string) => {
    const camp = campaigns.find(c => c.id === id);
    if (!camp) return;
    const updated = { ...camp, status: "Sent" as const };
    try {
      await ApiService.post("campaigns", updated);
      setCampaigns(campaigns.map((c) => (c.id === id ? updated : c)));
    } catch (e) {
      console.error("Failed to update campaign status", e);
    }
  };

  const handleDeleteSMTP = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this SMTP server?")) return;
    try {
      await ApiService.delete("smtp_configs", id);
      setSmtpConfigs(smtpConfigs.filter(c => c.id !== id));
    } catch (e) {
      console.error("Failed to delete SMTP", e);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this campaign?")) return;
    try {
      await ApiService.delete("campaigns", id);
      setCampaigns(campaigns.filter(c => c.id !== id));
    } catch (e) {
      console.error("Failed to delete campaign", e);
    }
  };

  const templates = [
    {
      id: "t1",
      name: "Welcome Email",
      subject: "Welcome to DomainFlow!",
      lastUsed: "2 hours ago",
      opens: "85%",
    },
    {
      id: "t2",
      name: "Service Renewal",
      subject: "Your hosting is expiring soon",
      lastUsed: "1 day ago",
      opens: "92%",
    },
    {
      id: "t3",
      name: "SEO Tips Newsletter",
      subject: "Boost your rankings this month",
      lastUsed: "3 days ago",
      opens: "45%",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email Comms</h1>
          <p className="text-slate-500 mt-1">
            Manage your communications, campaigns and automated email templates.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)}>
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 mb-6 flex-wrap">
          <TabsTrigger
            value="campaigns"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            Campaigns
          </TabsTrigger>
          <TabsTrigger
            value="templates"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            Templates
          </TabsTrigger>
          <TabsTrigger
            value="smtp"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            SMTP Servers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6 mt-0">
          <div className="flex justify-end">
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={onEdit}
            >
              <Plus size={16} className="mr-2" /> New Template
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card
                key={template.id}
                className="border-none shadow-sm dark:bg-card"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg">
                      <Mail size={20} />
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-none"
                    >
                      {template.opens} Open Rate
                    </Badge>
                  </div>
                  <CardTitle className="mt-4">{template.name}</CardTitle>
                  <CardDescription>{template.subject}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2">
                    <span>Last used: {template.lastUsed}</span>
                    <div className="flex gap-2">
                      {template.name === "Welcome Email" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-emerald-600 dark:text-emerald-400 font-bold"
                          onClick={() => {
                            handleSaveCampaign(true);
                            setActiveTab("campaigns");
                          }}
                        >
                          Trigger
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-indigo-600 dark:text-indigo-400"
                        onClick={onEdit}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6 mt-0">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">All Campaigns</h2>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => setIsNewCampaignDialogOpen(true)}
            >
              <Plus size={16} className="mr-2" /> New Campaign
            </Button>
          </div>
          <Card className="border-none shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign Name</TableHead>
                    <TableHead>Mailer</TableHead>
                    <TableHead>Sent To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        No campaigns yet. Create one!
                      </TableCell>
                    </TableRow>
                  ) : (
                    campaigns.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell>
                          {smtpConfigs.find((s) => s.id === c.mailerId)?.name ||
                            "Unknown Mailer"}
                        </TableCell>
                        <TableCell>
                          {c.sentTo} ({c.accountStatusFilter || "All"})
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "border-none",
                              c.status === "Sent"
                                ? "bg-emerald-50 text-emerald-700"
                                : c.status === "Ready"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-indigo-50 text-indigo-700",
                            )}
                          >
                            {c.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-500 text-sm">
                          {c.createdAt}
                        </TableCell>
                        <TableCell className="text-right flex items-center justify-end gap-2">
                          {c.status === "Ready" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white border-none h-8"
                              onClick={() => handleRunCampaign(c.id)}
                            >
                              Go / Run
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-red-500"
                            onClick={() => handleDeleteCampaign(c.id)}
                          >
                            <Plus className="rotate-45 h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="smtp" className="space-y-6 mt-0">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">SMTP Configurations</h2>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => {
                setEditingSMTP(null);
                setSmtpName("");
                setSmtpHost("");
                setSmtpPort(587);
                setSmtpUser("");
                setSmtpPass("");
                setSmtpFromEmail("");
                setSmtpFromName("");
                setSmtpEncryption("Auto");
                setIsNewSMTPDialogOpen(true);
              }}
            >
              <Plus size={16} className="mr-2" /> Add Server
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {smtpConfigs.map((smtp) => (
              <Card key={smtp.id} className="border border-slate-200">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{smtp.name}</CardTitle>
                      <CardDescription>
                        {smtp.host}:{smtp.port}
                      </CardDescription>
                    </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingSMTP(smtp);
                            setSmtpName(smtp.name);
                            setSmtpHost(smtp.host);
                            setSmtpPort(smtp.port);
                            setSmtpUser(smtp.user);
                            setSmtpPass(smtp.pass);
                            setSmtpFromEmail(smtp.fromEmail);
                            setSmtpFromName(smtp.fromName || "");
                            setSmtpEncryption(smtp.encryption);
                            setIsNewSMTPDialogOpen(true);
                          }}
                        >
                          <Edit size={14} className="text-slate-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-slate-400 hover:text-red-500"
                          onClick={() => handleDeleteSMTP(smtp.id || "")}
                        >
                          <Plus className="rotate-45 h-4 w-4" />
                        </Button>
                      </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm space-y-1 text-slate-600">
                    <p>
                      <span className="font-semibold">From Name:</span>{" "}
                      {smtp.fromName}
                    </p>
                    <p>
                      <span className="font-semibold">From Email:</span>{" "}
                      {smtp.fromEmail}
                    </p>
                    <p>
                      <span className="font-semibold">User:</span> {smtp.user}
                    </p>
                    <p>
                      <span className="font-semibold">Encryption:</span>{" "}
                      {smtp.encryption}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {smtpConfigs.length === 0 && (
            <div className="text-center py-12 p-8 border border-dashed rounded-xl border-slate-300 text-slate-500">
              <Server size={32} className="mx-auto mb-3 opacity-50" />
              <p>
                No SMTP Servers configured. Add one to start sending campaigns.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog
        open={isNewCampaignDialogOpen}
        onOpenChange={setIsNewCampaignDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Campaign</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Campaign Name</Label>
              <Input
                placeholder="e.g. March Flash Sale"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Select Mailer (SMTP)</Label>
              <Select value={campaignMailer} onValueChange={setCampaignMailer}>
              <SelectTrigger>
                <SelectValue>
                  {campaignMailer
                    ? (() => {
                        const s = smtpConfigs.find((c) => c.id === campaignMailer);
                        return s ? `${s.name} (${s.fromEmail})` : "Select an SMTP Server";
                      })()
                    : "Select an SMTP Server"}
                </SelectValue>
              </SelectTrigger>
                <SelectContent>
                  {smtpConfigs.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.fromEmail})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Sent To</Label>
              <Select
                value={campaignSentTo}
                onValueChange={(v: any) => setCampaignSentTo(v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sales Pipeline">Sales Pipeline</SelectItem>
                  <SelectItem value="Leads">Leads</SelectItem>
                  <SelectItem value="Accounts">Accounts</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Target Status Filter</Label>
              <Select
                value={campaignStatusFilter}
                onValueChange={setCampaignStatusFilter}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All statuses</SelectItem>
                  <SelectItem value="Active">Active / Qualified</SelectItem>
                  <SelectItem value="Suspended">Suspended / Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsNewCampaignDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-indigo-600"
              onClick={() => handleSaveCampaign()}
              disabled={!campaignName || !campaignMailer}
            >
              Create Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewSMTPDialogOpen} onOpenChange={setIsNewSMTPDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingSMTP ? "Edit SMTP Server" : "Add SMTP Server"}
            </DialogTitle>
            <DialogDescription>
              Configure details to connect to your mailer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Connection Name</Label>
              <Input
                placeholder="e.g. Primary Postmark"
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
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>From Name</Label>
                <Input
                  placeholder="e.g. John Doe"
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
                onValueChange={(v: any) => setSmtpEncryption(v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="None">None</SelectItem>
                  <SelectItem value="Auto">Auto</SelectItem>
                  <SelectItem value="SSL/TLS">SSL/TLS</SelectItem>
                  <SelectItem value="STARTTLS">STARTTLS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsNewSMTPDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-indigo-600"
              onClick={handleSaveSMTP}
              disabled={!smtpName || !smtpHost}
            >
              Save Server
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
