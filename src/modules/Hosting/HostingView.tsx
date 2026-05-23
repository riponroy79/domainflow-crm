import React, { useState } from "react";
import {
  Plus,
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileText,
  Settings,
  MoreHorizontal,
  Trash2,
  Edit,
  Upload,
  SearchCode,
  Key,
  Copy,
  Zap,
  RefreshCw,
  Shield,
  ChevronsUpDown,
  Check,
} from "lucide-react";
import { ApiService } from "@/services/apiService";
import {
  HostingAsset,
  Account,
  DomainAsset,
  HostingServer,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { cn } from "@/lib/utils";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";

interface HostingViewProps {
  hosting: HostingAsset[];
  setHosting: (h: HostingAsset[]) => void;
  accounts: Account[];
  domains: DomainAsset[];
  servers: HostingServer[];
  setServers: (s: HostingServer[]) => void;
  theme: "light" | "dark";
}

export function HostingView({
  hosting,
  setHosting,
  accounts,
  domains,
  servers,
  setServers,
  theme,
}: HostingViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isServerModalOpen, setIsServerModalOpen] = useState(false);
  const [editingServer, setEditingServer] = useState<Partial<HostingServer> | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [vaultHost, setVaultHost] = useState<HostingAsset | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteServerId, setDeleteServerId] = useState<string | null>(null);
  const [editEnvConfirmId, setEditEnvConfirmId] = useState<string | null>(null);
  const [editServerConfirmId, setEditServerConfirmId] = useState<string | null>(null);
  const [deployConfirmId, setDeployConfirmId] = useState<string | null>(null);
  const [uqcConfirmId, setUqcConfirmId] = useState<string | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);

  const [newEnv, setNewEnv] = useState({
    accountId: "",
    type: "Shared",
    serverId: "",
    domainId: "",
    user: "",
    pass: "",
    domainSearchTerm: "",
  });

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingEnv, setEditingEnv] = useState<(HostingAsset & { domainSearchTerm?: string }) | null>(null);

  const filteredHosting = (hosting || []).filter((h) => {
    const account = accounts.find((a) => a.id === h.accountId);
    const domain = domains.find((d) => d.id === h.domain);
    const searchLower = searchTerm.toLowerCase();
    return (
      (h.host && h.host.toLowerCase().includes(searchLower)) ||
      (h.type && h.type.toLowerCase().includes(searchLower)) ||
      (account?.name.toLowerCase().includes(searchLower)) ||
      (domain?.domain.toLowerCase().includes(searchLower))
    );
  });
  
  const safeServers = servers || [];
  const safeHosting = hosting || [];

  const accountDomains = domains.filter((d) => d.accountId === newEnv.accountId);
  
  const selectedServer = safeServers.find((s) => s.id === newEnv.serverId);
  const hasApiKey = !!selectedServer?.apiKey;

  const handleAdd = () => {
    if (!newEnv.accountId || !newEnv.serverId) {
      alert("Please check all fields");
      return;
    }

    if (isDeploying) return;

    const server = safeServers.find((s) => s.id === newEnv.serverId);
    if (!server) return;

    const provisionAction = async () => {
      const item: HostingAsset = {
        id: Math.random().toString(36).substr(2, 9),
        accountId: newEnv.accountId,
        domain: newEnv.domainId,
        server: newEnv.serverId,
        plan: newEnv.type as string, // Mapping type to plan
        type: newEnv.type as any,
        host: server.host,
        status: "Active", // Live is not an allowed status
        user: newEnv.user || "ftp_user",
        pass: newEnv.pass || "ftp_pass",
      };
      
      try {
        await ApiService.post("hosting_assets", item);
        setHosting([item, ...safeHosting]);
        setIsOpen(false);
        setNewEnv({
          accountId: "",
          type: "Shared",
          serverId: "",
          domainId: "",
          user: "",
          pass: "",
          domainSearchTerm: "",
        });
      } catch (e) {
        console.error("Failed to provision hosting", e);
      }
    };

    if (hasApiKey) {
      setIsDeploying(true);
      setTimeout(() => {
        provisionAction();
        setIsDeploying(false);
        alert(`Environment deployed successfully to ${server.name} using API Key.`);
      }, 2000);
    } else {
      provisionAction();
    }
  };

  const handleSaveServer = () => {
    if (!editingServer?.name || !editingServer?.host) return;
    if (editingServer.id) {
      setServers(
        safeServers.map((s) =>
          s.id === editingServer.id ? (editingServer as HostingServer) : s
        )
      );
    } else {
      const newServer: HostingServer = {
        ...(editingServer as HostingServer),
        id: Math.random().toString(36).substr(2, 9),
      };
      setServers([...safeServers, newServer]);
    }
    setIsServerModalOpen(false);
    setEditingServer(null);
  };

  const handleUpdateEnv = async () => {
    if (!editingEnv) return;
    const server = safeServers.find((s) => s.id === editingEnv.serverId);
    const updated = {
      ...editingEnv,
      host: server ? server.host : editingEnv.host,
    };
    const { domainSearchTerm, ...saveData } = updated as any;
    
    try {
      await ApiService.post("hosting_assets", saveData as HostingAsset);
      setHosting(safeHosting.map((h) => (h.id === saveData.id ? (saveData as HostingAsset) : h)));
      setIsEditOpen(false);
      setEditingEnv(null);
    } catch (e) {
      console.error("Failed to update hosting", e);
    }
  };

  const handleExport = () => {
    const headers = [
      "Account ID",
      "Account Name",
      "Domain",
      "Domain Type",
      "Hosting Server",
      "Status",
      "FTP User",
      "FTP Pass",
    ];
    const rows = safeHosting.map((h) => {
      const account = accounts.find((a) => a.id === h.accountId);
      const domain = domains.find((d) => d.id === h.domain);
      const server = safeServers.find((s) => s.id === h.server);
      return [
        account?.accountId || h.accountId,
        account?.name || "",
        domain?.domain || "",
        domain?.type || "",
        server?.name || h.host,
        h.status,
        h.user,
        h.pass,
      ];
    });
    const csvContent = [headers, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "hosting_export.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split("\n").filter((l) => l.trim());
        const headers = lines[0].split(",").map((h) => h.trim());
        const newHosting = lines.slice(1).map((line) => {
          const values = line.split(",").map((v) => v.trim());
          const importData: any = {};
          headers.forEach((header, i) => {
            importData[header] = values[i];
          });

          const domain = domains.find((d) => d.domain === importData["Domain"]);
          const account = accounts.find(
            (a) => a.accountId === importData["Account ID"]
          );

          return {
            id: Math.random().toString(36).substr(2, 9),
            accountId: account?.id || importData["Account ID"],
            domain: domain?.id || "",
            server:
              safeServers.find((s) => s.name === importData["Hosting Server"])?.id ||
              "",
            plan: "Shared",
            type: "Shared" as const,
            host: importData["Hosting Server"] || "",
            user: importData["FTP User"],
            pass: importData["FTP Pass"],
            status: importData["Status"] === "Active" || importData["Status"] === "Suspended" ? importData["Status"] : "Suspended",
          };
        });
        setHosting([...newHosting, ...safeHosting]);
        alert("Import successful!");
      } catch (err) {
        alert("Invalid CSV file format");
      }
    };
    reader.readAsText(file);
  };

  const downloadSample = () => {
    const headers = [
      "Account ID",
      "Domain",
      "Hosting Server",
      "Status",
      "FTP User",
      "FTP Pass",
    ];
    const sample = [
      accounts[0]?.id || "acc-1",
      domains[0]?.domain || "example.com",
      safeServers[0]?.name || "Server1",
      "Active",
      "ftp_user",
      "ftp_pass",
    ];
    const csvContent = [headers, sample].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "hosting_sample.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const usedDomainIds = hosting.map((h) => h.domain).filter(Boolean);
  const getAvailableDomains = (accountId: string, currentAssetId?: string) => {
    return domains.filter(
      (d) =>
        d.accountId === accountId &&
        (!usedDomainIds.includes(d.id) ||
          hosting.find((h) => h.id === currentAssetId)?.domain === d.id)
    );
  };

  const handleDeploy = (id: string) => {
    setIsDeploying(true);
    setTimeout(() => {
      setHosting(
        hosting.map((h) => (h.id === id ? { ...h, status: "Active" } : h))
      );
      setIsDeploying(false);
      alert("Deployment completed successfully.");
    }, 2000);
  };

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await ApiService.delete("hosting_assets", deleteId);
        setHosting(safeHosting.filter((h) => h.id !== deleteId));
      } catch (e) {
        console.error("Failed to delete hosting", e);
      }
      setDeleteId(null);
    }
  };

  const handleDeleteServer = () => {
    if (deleteServerId) {
      setServers(servers.filter((s) => s.id !== deleteServerId));
      setDeleteServerId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">
            Hosting & Server
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Provisioning and maintenance of live environments.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-64 mr-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search environments..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <input
            type="file"
            id="import-hosting"
            className="hidden"
            accept=".csv"
            onChange={handleImport}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => document.getElementById("import-hosting")?.click()}
          >
            <ArrowDownToLine size={14} className="mr-2" /> Import CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <ArrowUpFromLine size={14} className="mr-2" /> Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={downloadSample}
            title="Download Sample CSV"
          >
            <FileText size={14} className="mr-2" /> Sample
          </Button>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <div className="inline-flex items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 h-9 px-4 py-2 cursor-pointer transition-colors text-sm font-medium">
                <Plus size={16} className="mr-2" /> New Environment
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Environment</DialogTitle>
                <DialogDescription>
                  Deploy a new server or hosting package.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Account</Label>
                  <SearchableAccountPicker
                    accounts={accounts}
                    value={newEnv.accountId}
                    onChange={(v) =>
                      setNewEnv({ ...newEnv, accountId: v, domainId: "" })
                    }
                  />
                </div>

                {newEnv.accountId && (
                  <div className="grid gap-2">
                    <Label className="flex justify-between items-center">
                      <span>Associate Domain</span>
                      <span className="text-[10px] text-slate-400">
                        Optional
                      </span>
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between font-normal text-left"
                        >
                          {newEnv.domainId
                            ? accountDomains.find(
                                (d) => d.id === newEnv.domainId
                              )?.domain
                            : "Select Domain..."}
                          <ChevronsUpDown size={14} className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="Search account domains..."
                            value={newEnv.domainSearchTerm}
                            onValueChange={(v) =>
                              setNewEnv({ ...newEnv, domainSearchTerm: v })
                            }
                          />
                          <CommandList>
                            <CommandEmpty>
                              No domains found for this account.
                            </CommandEmpty>
                            <CommandGroup heading="Associate Domains">
                              {getAvailableDomains(newEnv.accountId)
                                .filter((d) =>
                                  d.domain
                                    .toLowerCase()
                                    .includes(
                                      newEnv.domainSearchTerm.toLowerCase()
                                    )
                                )
                                .map((d) => (
                                  <CommandItem
                                    key={d.id}
                                    onSelect={() => {
                                      setNewEnv({ ...newEnv, domainId: d.id });
                                    }}
                                    className="flex flex-col items-start"
                                  >
                                    <div className="flex items-center gap-2">
                                      <Check
                                        className={cn(
                                          "h-4 w-4",
                                          newEnv.domainId === d.id
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      <span>{d.domain}</span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 ml-6 uppercase">
                                      {d.type || "Primary"}
                                    </span>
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
                  <Label>Hosting Server</Label>
                  <Select
                    value={newEnv.serverId}
                    onValueChange={(v) => setNewEnv({ ...newEnv, serverId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {servers.find((s) => s.id === newEnv.serverId)
                          ? `${servers.find((s) => s.id === newEnv.serverId)?.name} (${servers.find((s) => s.id === newEnv.serverId)?.host})`
                          : "Select a hosting server..."}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {servers.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name} ({s.host})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>FTP User</Label>
                    <Input
                      placeholder="e.g. ftp_user"
                      value={newEnv.user}
                      onChange={(e) =>
                        setNewEnv({ ...newEnv, user: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>FTP Password</Label>
                    <Input
                      type="password"
                      placeholder="e.g. ••••••••"
                      value={newEnv.pass}
                      onChange={(e) =>
                        setNewEnv({ ...newEnv, pass: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="bg-indigo-600 min-w-[100px]"
                  onClick={handleAdd}
                  disabled={isDeploying}
                >
                  {isDeploying ? (
                    <RefreshCw size={14} className="animate-spin mr-2" />
                  ) : hasApiKey ? (
                    <Zap size={14} className="mr-2" />
                  ) : null}
                  {isDeploying
                    ? "Deploying..."
                    : hasApiKey
                    ? "Deploy Directly"
                    : "Provision"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={() => setIsSettingsOpen(true)}>
            <Settings size={16} className="mr-2" /> Settings
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Server Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 dark:text-emerald-400">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold">99.9% Uptime</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Active Deployments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">
              {hosting.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-none overflow-hidden dark:bg-slate-900/50 dark:border dark:border-slate-800">
        {selectedIds.length > 0 && (
          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border-b dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              {selectedIds.length} items selected
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (
                  confirm(
                    `Are you sure you want to delete ${selectedIds.length} environments?`
                  )
                ) {
                  setHosting(hosting.filter((h) => !selectedIds.includes(h.id)));
                  setSelectedIds([]);
                }
              }}
            >
              <Trash2 size={14} className="mr-2" /> Delete Selected
            </Button>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow className="border-b dark:border-slate-800">
              <TableHead className="w-12">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 dark:border-slate-800 w-4 h-4 dark:bg-slate-950"
                  checked={
                    selectedIds.length === filteredHosting.length &&
                    filteredHosting.length > 0
                  }
                  onChange={(e) => {
                    if (e.target.checked)
                      setSelectedIds(filteredHosting.map((h) => h.id));
                    else setSelectedIds([]);
                  }}
                />
              </TableHead>
              <TableHead className="font-bold dark:text-slate-300">
                Account Name
              </TableHead>
              <TableHead className="font-bold dark:text-slate-300">
                Domain
              </TableHead>
              <TableHead className="font-bold dark:text-slate-300">
                Hosting Server
              </TableHead>
              <TableHead className="font-bold text-center dark:text-slate-300">
                Status
              </TableHead>
              <TableHead className="font-bold text-center border-l dark:border-slate-800 dark:text-slate-300">
                Vault
              </TableHead>
              <TableHead className="text-right font-bold dark:text-slate-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredHosting.map((h) => {
              const account = accounts.find((a) => a.id === h.accountId);
              const domain = domains.find((d) => d.id === h.domain);
              return (
                <TableRow
                  key={h.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b dark:border-slate-800"
                >
                  <TableCell>
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 dark:border-slate-800 w-4 h-4 mt-1 dark:bg-slate-950"
                      checked={selectedIds.includes(h.id)}
                      onChange={() => {
                        if (selectedIds.includes(h.id))
                          setSelectedIds(selectedIds.filter((id) => id !== h.id));
                        else setSelectedIds([...selectedIds, h.id]);
                      }}
                    />
                  </TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    {account?.name || "Unknown Account"}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 leading-none mb-1">
                        {domain?.domain || (
                          <span className="text-slate-300 dark:text-slate-600 italic font-normal">
                            None
                          </span>
                        )}
                      </span>
                      {domain?.type && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-none">
                          {domain.type}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {servers.find((s) => s.id === h.server)?.name || h.host}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      className={cn(
                        "border-none hover:opacity-80 transition-all px-3 py-1",
                        ["Active"].includes(account?.status || h.status)
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : ["Suspended"].includes(account?.status || h.status)
                             ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                             : ["Transfer Away", "Expired"].includes(
                                   account?.status || h.status
                                 )
                               ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                               : "bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                      )}
                    >
                      {account?.status || h.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center border-l dark:border-slate-800">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                      title="View FTP Vault"
                      onClick={() => setVaultHost(h)}
                    >
                      <Key size={14} />
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <div
                            className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                          >
                            <MoreHorizontal size={14} />
                          </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem
                            onClick={() => setEditEnvConfirmId(h.id)}
                          >
                            <Edit size={14} className="mr-2" /> Edit Environment
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDeployConfirmId(h.id)}
                          >
                            <Upload size={14} className="mr-2" /> Deploy
                            Environment
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setUqcConfirmId(h.id)}
                          >
                            <SearchCode size={14} className="mr-2" /> Run UQC
                            Check
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={() => setDeleteId(h.id)}
                          >
                            <Trash2 size={14} className="mr-2" /> Terminate
                            Hosting
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Vault Dialog */}
      <Dialog
        open={!!vaultHost}
        onOpenChange={(open) => !open && setVaultHost(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Server Credentials</DialogTitle>
            <DialogDescription>
              Secure access for {vaultHost?.host}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-3 border dark:border-slate-800">
              <div className="flex items-center justify-between border-b dark:border-slate-800 pb-2">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  FTP User
                </span>
                <span className="font-mono text-sm font-bold dark:text-slate-100">
                  {vaultHost?.user}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  FTP Pass
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold dark:text-slate-100">
                    ••••••••
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => {
                      navigator.clipboard.writeText(vaultHost?.pass || "");
                      alert("FTP Password copied to clipboard!");
                    }}
                  >
                    <Copy size={12} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setVaultHost(null)}>Close Vault</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        isOpen={!!deleteId}
        title="Terminate Environment"
        description="Are you sure you want to terminate this environment? This action will disconnect all live services associated with this host and remove all stored FTP credentials."
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />

      <ConfirmationDialog
        isOpen={!!deleteServerId}
        title="Remove Server"
        description="Are you sure you want to remove this server configuration? This will not affect existing environments but will remove the option to deploy new ones to this host."
        onConfirm={handleDeleteServer}
        onClose={() => setDeleteServerId(null)}
      />

      <ConfirmationDialog
        isOpen={!!editEnvConfirmId}
        title="Edit Environment"
        description="Are you sure you want to edit this hosting environment's configuration? Modifications may affect deployment parameters. Proceed to editor?"
        onConfirm={() => {
          const env = hosting.find((h) => h.id === editEnvConfirmId);
          if (env) {
            setEditingEnv(env);
            setIsEditOpen(true);
          }
          setEditEnvConfirmId(null);
        }}
        onClose={() => setEditEnvConfirmId(null)}
      />

      <ConfirmationDialog
        isOpen={!!editServerConfirmId}
        title="Edit Server Configuration"
        description="You are about to modify the core infrastructure node settings. This affects future deployments and connectivity checks. Open server editor?"
        onConfirm={() => {
          const server = servers.find((s) => s.id === editServerConfirmId);
          if (server) {
            setEditingServer(server);
            setIsServerModalOpen(true);
          }
          setEditServerConfirmId(null);
        }}
        onClose={() => setEditServerConfirmId(null)}
      />

      <ConfirmationDialog
        isOpen={!!deployConfirmId}
        title="Deploy Hosting Environment"
        description="Triggering a deployment will re-provision the environment and apply latest configurations. Use this only for active maintenance or initial setup. Proceed?"
        onConfirm={() => {
          if (deployConfirmId) handleDeploy(deployConfirmId);
          setDeployConfirmId(null);
        }}
        onClose={() => setDeployConfirmId(null)}
      />

      <ConfirmationDialog
        isOpen={!!uqcConfirmId}
        title="Trigger UQC Check"
        description="Running Unified Quality Control will verify connectivity, SSL, and DNS propagation across our network. This takes approximately 30-60 seconds."
        onConfirm={() => {
          alert("UQC Check started in background...");
          setUqcConfirmId(null);
        }}
        onClose={() => uqcConfirmId && setUqcConfirmId(null)}
      />

      {/* Edit Hosting Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Hosting Environment</DialogTitle>
            <DialogDescription>
              Modify existing environment settings.
            </DialogDescription>
          </DialogHeader>
          {editingEnv && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Account</Label>
                <SearchableAccountPicker
                  accounts={accounts}
                  value={editingEnv.accountId}
                  onChange={(v) =>
                    setEditingEnv({ ...editingEnv, accountId: v, domainId: "" })
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label>Associate Domain</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-between font-normal text-left"
                    >
                      {editingEnv.domainId
                        ? domains.find((d) => d.id === editingEnv.domainId)
                            ?.domain
                        : "Select Domain..."}
                      <ChevronsUpDown size={14} className="opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Search account domains..."
                        value={editingEnv.domainSearchTerm || ""}
                        onValueChange={(v) =>
                          setEditingEnv({ ...editingEnv, domainSearchTerm: v })
                        }
                      />
                      <CommandList>
                        <CommandEmpty>
                          No domains found for this account.
                        </CommandEmpty>
                        <CommandGroup heading="Associate Domains">
                          <CommandItem
                            onSelect={() =>
                              setEditingEnv({ ...editingEnv, domainId: "" })
                            }
                          >
                            <Check
                              className={cn(
                                "h-4 w-4 mr-2",
                                !editingEnv.domainId
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            None
                          </CommandItem>
                          {getAvailableDomains(
                            editingEnv.accountId,
                            editingEnv.id
                          )
                            .filter((d) =>
                              d.domain
                                .toLowerCase()
                                .includes(
                                  (
                                    editingEnv.domainSearchTerm || ""
                                  ).toLowerCase()
                                )
                            )
                            .map((d) => (
                              <CommandItem
                                key={d.id}
                                onSelect={() =>
                                  setEditingEnv({
                                    ...editingEnv,
                                    domainId: d.id,
                                  })
                                }
                                className="flex flex-col items-start"
                              >
                                <div className="flex items-center gap-2">
                                  <Check
                                    className={cn(
                                      "h-4 w-4",
                                      editingEnv.domainId === d.id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  <span>{d.domain}</span>
                                </div>
                                <span className="text-[10px] text-slate-400 ml-6 uppercase">
                                  {d.type || "Primary"}
                                </span>
                              </CommandItem>
                            ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid gap-2">
                <Label>Hosting Server</Label>
                <Select
                  value={editingEnv.serverId || ""}
                  onValueChange={(v) =>
                    setEditingEnv({ ...editingEnv, serverId: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue>
                      {servers.find((s) => s.id === editingEnv.serverId)
                        ? `${servers.find((s) => s.id === editingEnv.serverId)?.name} (${servers.find((s) => s.id === editingEnv.serverId)?.host})`
                        : "Select a hosting server..."}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {servers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.host})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>FTP User</Label>
                  <Input
                    value={editingEnv.user}
                    onChange={(e) =>
                      setEditingEnv({ ...editingEnv, user: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>FTP Password</Label>
                  <Input
                    type="password"
                    value={editingEnv.pass}
                    onChange={(e) =>
                      setEditingEnv({ ...editingEnv, pass: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-indigo-600" onClick={handleUpdateEnv}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hosting Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden border-none shadow-2xl rounded-2xl flex flex-col max-h-[90vh]">
          <div className="bg-indigo-600 p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                  <Settings className="text-white" size={24} />
                </div>
                <DialogTitle className="text-2xl font-bold">Infrastructure Settings</DialogTitle>
              </div>
              <DialogDescription className="text-indigo-100/80">
                Configure global server nodes and deployment automation parameters.
              </DialogDescription>
            </div>
            {/* Decorative background accent */}
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-white dark:bg-slate-950">
            <section>
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Hosting Nodes</h3>
                  <p className="text-sm text-slate-500">Registry of active servers available for provisioning.</p>
                </div>
                <Button
                  onClick={() => {
                    setEditingServer({ name: "", host: "", apiKey: "" });
                    setIsServerModalOpen(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 h-9 px-4 rounded-xl shadow-sm"
                >
                  <Plus size={16} className="mr-2" /> Register Server
                </Button>
              </div>

              <div className="grid gap-3">
                {servers.map((server) => (
                  <div 
                    key={server.id} 
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border dark:border-slate-800 border-slate-100 hover:border-indigo-200 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-800">
                        <RefreshCw size={20} className={cn(server.apiKey ? "animate-pulse" : "")} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight">
                          {server.name}
                        </p>
                        <p className="text-xs font-mono text-slate-500 mt-1">
                          {server.host}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {server.apiKey ? (
                         <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100 dark:border-emerald-800/50">
                            <Zap size={10} className="fill-emerald-600" /> API Enabled
                         </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase tracking-wider">Pass-Only</span>
                      )}
                      
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-500 hover:text-indigo-600"
                          onClick={() => setEditServerConfirmId(server.id)}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-red-500"
                          onClick={() => setDeleteServerId(server.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {servers.length === 0 && (
                  <div className="text-center py-12 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-slate-400 italic">No nodes configured. Register your first server to begin.</p>
                  </div>
                )}
              </div>
            </section>

            <div className="p-6 bg-slate-950 dark:bg-white rounded-2xl text-white dark:text-slate-900 flex gap-6 items-center shadow-lg">
              <div className="w-12 h-12 rounded-xl bg-white/10 dark:bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Shield className="text-indigo-400" size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg leading-tight mb-1">Node Security & Automation</h4>
                <p className="text-sm text-indigo-100/70 dark:text-slate-500">
                  Enable deployment automation by configuring API keys for your servers. This allows standard account management without manual FTP intervention.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t dark:border-slate-800 flex justify-end">
            <Button
              variant="outline"
              onClick={() => setIsSettingsOpen(false)}
              className="px-8 h-10 font-bold text-slate-600 rounded-xl"
            >
              Close Panel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Server Modal */}
      <Dialog open={isServerModalOpen} onOpenChange={setIsServerModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingServer?.id ? "Edit Server" : "Add New Server"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Server Name</Label>
              <Input
                value={editingServer?.name || ""}
                onChange={(e) =>
                  setEditingServer({ ...editingServer, name: e.target.value })
                }
                placeholder="e.g. UK Core Node"
              />
            </div>
            <div className="grid gap-2">
              <Label>Host / IP Address</Label>
              <Input
                value={editingServer?.host || ""}
                onChange={(e) =>
                  setEditingServer({ ...editingServer, host: e.target.value })
                }
                placeholder="e.g. 1.2.3.4"
              />
            </div>
            <div className="grid gap-2">
              <Label className="flex justify-between items-center">
                <span>API Key</span>
                <span className="text-[10px] text-slate-400 italic">
                  Optional
                </span>
              </Label>
              <Input
                type="password"
                value={editingServer?.apiKey || ""}
                onChange={(e) =>
                  setEditingServer({ ...editingServer, apiKey: e.target.value })
                }
                placeholder="Enter API key for deployments..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsServerModalOpen(false)}
            >
              Cancel
            </Button>
            <Button className="bg-indigo-600" onClick={handleSaveServer}>
              Save Server
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
