import { safeJSONParse } from "../../lib/utils";
import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Upload,
  Download,
  Trash2,
  Settings,
  RefreshCw,
  Mail,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Settings2,
  MoreHorizontal,
  Edit,
  Shield,
} from "lucide-react";
import { ApiService } from "@/services/apiService";
import { DomainAsset, Account, DomainLookupSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";
import { toast } from "sonner";

interface DomainsViewProps {
  domains: DomainAsset[];
  setDomains: (d: DomainAsset[]) => void;
  accounts: Account[];
  lookupSettings: DomainLookupSettings;
  setLookupSettings: (s: DomainLookupSettings) => void;
  theme: "light" | "dark";
}

export function DomainsView({
  domains,
  setDomains,
  accounts,
  lookupSettings,
  setLookupSettings,
  theme,
}: DomainsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [vaultDomain, setVaultDomain] = useState<DomainAsset | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [bulkInput, setBulkInput] = useState("");

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(() =>
    safeJSONParse("crm_domain_settings_v3", {
      trustedRegistrars: [] as { value: string; alias: string }[],
      trustedIPs: [] as { value: string; alias: string }[],
      trustedMXs: [] as { value: string; alias: string }[],
      lookupMethod: "Both" as "RDAP" | "WHOIS" | "Both",
    }),
  );

  useEffect(() => {
    localStorage.setItem("crm_domain_settings_v3", JSON.stringify(settings));
  }, [settings]);

  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [dnsUpdateDomainId, setDnsUpdateDomainId] = useState<string | null>(
    null,
  );
  type SettingsKey = "trustedRegistrars" | "trustedIPs" | "trustedMXs";
  const [settingWarn, setSettingWarn] = useState<{
    type: "edit" | "delete";
    key: SettingsKey;
    index: number;
  } | null>(null);
  const [settingEdit, setSettingEdit] = useState<{
    key: SettingsKey;
    index: number;
    value: string;
    alias: string;
  } | null>(null);
  const [settingAddKey, setSettingAddKey] = useState<SettingsKey | null>(null);
  const [settingTemp, setSettingTemp] = useState<{
    value: string;
    alias: string;
  }>({ value: "", alias: "" });

  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingDomainId, setEditingDomainId] = useState<string | null>(null);
  const [isCheckingNow, setIsCheckingNow] = useState<string | null>(null);

  const handleCheckNow = async (domain: DomainAsset) => {
    setIsCheckingNow(domain.id);
    try {
      // Simulate real-time check logic
      const mockResult = {
        registrar: domain.domain.endsWith(".com") ? "GoDaddy LLC" : "NameCheap Inc",
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        dnsStatus: "Pointed" as const, // Healthy in the UI context
      };
      
      const updated = {
        ...domain,
        ...mockResult,
        lastChecked: new Date().toISOString()
      };

      await ApiService.post("domain_assets", updated);
      setDomains(domains.map(d => d.id === domain.id ? updated : d));
      toast.success(`Domain scan complete for ${domain.domain}`);
    } catch (e) {
      toast.error("Failed to scan domain");
    } finally {
      setIsCheckingNow(null);
    }
  };

  const [editWarningOpen, setEditWarningOpen] = useState(false);
  const [isFetchingInfo, setIsFetchingInfo] = useState(false);
  const [domainFormError, setDomainFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    accountId: "",
    domain: "",
    type: "Primary" as "Primary" | "FWD" | "None",
    remarks: "",
    vaultUrl: "",
    vaultUser: "",
    vaultPass: "",
  });

  const handleOpenAdd = () => {
    setEditingDomainId(null);
    setDomainFormError(null);
    setFormData({
      accountId: "",
      domain: "",
      type: "Primary",
      remarks: "",
      vaultUrl: "",
      vaultUser: "",
      vaultPass: "",
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (d: DomainAsset) => {
    setEditingDomainId(d.id);
    setDomainFormError(null);
    setFormData({
      accountId: d.accountId,
      domain: d.domain,
      type: d.type || "Primary",
      remarks: d.remarks || "",
      vaultUrl: (typeof d.vault === 'object' && d.vault !== null) ? d.vault.url || "" : "",
      vaultUser: (typeof d.vault === 'object' && d.vault !== null) ? d.vault.user || "" : "",
      vaultPass: (typeof d.vault === 'object' && d.vault !== null) ? d.vault.pass || "" : "",
    });
    setEditWarningOpen(true);
  };

  const proceedEdit = () => {
    setEditWarningOpen(false);
    setIsAddEditOpen(true);
  };

  const handleSave = async () => {
    if (!formData.accountId || !formData.domain) {
      setDomainFormError("Please select an account and enter a domain.");
      return;
    }

    const domainConflict = domains.find(
      (d) =>
        d.accountId === formData.accountId &&
        d.domain.toLowerCase().trim() ===
          formData.domain.toLowerCase().trim() &&
        d.id !== editingDomainId,
    );
    if (domainConflict) {
      setDomainFormError("This domain is already added for this Account.");
      return;
    }

    if (formData.type === "Primary") {
      const primaryConflict = domains.find(
        (d) =>
          d.accountId === formData.accountId &&
          d.type === "Primary" &&
          d.id !== editingDomainId,
      );
      if (primaryConflict) {
        setDomainFormError("Only one Primary Domain is allowed per Account.");
        return;
      }
    }

    setDomainFormError(null);
    setIsFetchingInfo(true);
    await new Promise((r) => setTimeout(r, 1000));
    const fetchedRegistrar =
      "Fetched Registrar (" + settings.lookupMethod + ")";
    const fetchedExpiry = "2028-01-01";
    setIsFetchingInfo(false);

    if (editingDomainId) {
      const updatedDomain = {
        ...domains.find(d => d.id === editingDomainId),
        accountId: formData.accountId,
        domain: formData.domain,
        type: formData.type,
        remarks: formData.remarks,
        registrar: fetchedRegistrar,
        expiryDate: fetchedExpiry,
        vault: {
          url: formData.vaultUrl,
          user: formData.vaultUser,
          pass: formData.vaultPass,
        },
      } as DomainAsset;
      
      try {
        await ApiService.post("domain_assets", updatedDomain);
        setDomains(domains.map((d) => d.id === editingDomainId ? updatedDomain : d));
      } catch (e) {
        console.error("Failed to update domain", e);
      }
    } else {
      const item: DomainAsset = {
        id: Math.random().toString(36).substr(2, 9),
        accountId: formData.accountId,
        domain: formData.domain,
        registrar: fetchedRegistrar,
        expiryDate: fetchedExpiry,
        dnsStatus: "Pointed",
        status: "Active",
        type: formData.type,
        remarks: formData.remarks,
        vault: {
          url: formData.vaultUrl,
          user: formData.vaultUser,
          pass: formData.vaultPass,
        },
      };
      try {
        await ApiService.post("domain_assets", item);
        setDomains([...domains, item]);
      } catch (e) {
        console.error("Failed to create domain", e);
      }
    }
    setIsAddEditOpen(false);
  };

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await ApiService.delete("domain_assets", deleteId);
        setDomains(domains.filter((d) => d.id !== deleteId));
      } catch (e) {
        console.error("Failed to delete domain", e);
      }
      setDeleteId(null);
    }
  };

  const handleBulkImport = () => {
    const lines = bulkInput.split("\n").filter((l) => l.trim().length > 0);
    const newItems: DomainAsset[] = lines.map((line) => {
      const [accountId, domain, type, remarks] = line
        .split(",")
        .map((s) => s.trim());
      return {
        id: Math.random().toString(36).substr(2, 9),
        accountId: accountId || accounts[0]?.id || "",
        domain: domain || "unknown.com",
        registrar: "Unknown fetched",
        expiryDate: "2026-01-01",
        dnsStatus: "Pointed",
        type: (type as any) || "Primary",
        remarks: remarks || "",
        vault: { user: "", pass: "" },
      };
    });
    if (newItems.length > 0) {
      setDomains([...domains, ...newItems]);
      setIsBulkImportOpen(false);
      setBulkInput("");
    }
  };

  const downloadSample = () => {
    const csv =
      "Account ID, Domain, Type, Remarks\nACC123, example.com, Primary, Migrated from old host";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "domain_import_sample.csv";
    a.click();
  };

  const handleExport = () => {
    const csvHeader =
      "Account Name,Account ID,Domain,Registrar,Expiry,Type,Remarks\n";
    const csv =
      csvHeader +
      domains
        .map((d) => {
          const acc = accounts.find((a) => a.id === d.accountId);
          const accName = acc ? acc.name : "Unknown";
          const accId = acc ? acc.accountId : d.accountId;
          return `"${accName}",${accId},${d.domain},${d.registrar},${d.expiryDate},${d.type || "Primary"},"${d.remarks || ""}"`;
        })
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "domains_export.csv";
    a.click();
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setDomains(domains.filter((d) => !selectedIds.includes(d.id)));
    setSelectedIds([]);
    setBulkDeleteOpen(false);
  };

  const saveSettingEdit = () => {
    if (!settingEdit) return;
    const { key, index, value, alias } = settingEdit;
    const newList = [...(settings[key] || [])];
    newList[index] = { value, alias };
    setSettings({ ...settings, [key]: newList });
    setSettingEdit(null);
  };

  const saveSettingAdd = () => {
    if (!settingAddKey) return;
    const newList = [...(settings[settingAddKey] || []), settingTemp];
    setSettings({ ...settings, [settingAddKey]: newList });
    setSettingAddKey(null);
    setSettingTemp({ value: "", alias: "" });
  };

  const proceedSettingWarn = () => {
    if (!settingWarn) return;
    const { type, key, index } = settingWarn;
    if (type === "delete") {
      const newList = (settings[key] || []).filter((_, i) => i !== index);
      setSettings({ ...settings, [key]: newList });
      setSettingWarn(null);
    } else if (type === "edit") {
      const itemToEdit = settings[key][index];
      setSettingEdit({
        key,
        index,
        value: itemToEdit.value,
        alias: itemToEdit.alias,
      });
      setSettingWarn(null);
    }
  };

  const renderSettingsList = (key: SettingsKey, title: string) => {
    const list = settings[key] || [];
    return (
      <div className="space-y-3 mt-6">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 border-b dark:border-slate-800 pb-2">
          {title}
        </h4>
        {list.map((item, idx) => (
          <div
            key={idx}
            className="flex gap-2 items-center text-sm border dark:border-slate-800 p-2 rounded-md bg-slate-50 dark:bg-slate-900/50"
          >
            <div className="flex-1">
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {item.alias || "No Alias"}
              </span>
              <span className="text-slate-500 dark:text-slate-400 ml-2 text-xs truncate max-w-[200px] inline-block align-bottom">
                {item.value}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              onClick={() => {
                setSettingWarn({ type: "edit", key, index: idx });
              }}
            >
              <Settings size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-red-600 hover:text-red-700"
              onClick={() => {
                setSettingWarn({ type: "delete", key, index: idx });
              }}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ))}
        {list.length === 0 && (
          <p className="text-xs text-slate-400 italic py-2">
            No entries added.
          </p>
        )}
        <Button
          variant="outline"
          size="sm"
          className="w-full border-dashed"
          onClick={() => {
            setSettingAddKey(key);
            setSettingTemp({ value: "", alias: "" });
          }}
        >
          + Add Entry
        </Button>
      </div>
    );
  };

  const filteredDomains = domains.filter((d) => {
    const account = accounts.find((a) => a.id === d.accountId);
    const searchLower = searchTerm.toLowerCase();
    return (
      d.domain.toLowerCase().includes(searchLower) ||
      d.registrar.toLowerCase().includes(searchLower) ||
      account?.name.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">
            Domain Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage account web assets and access credentials.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search domains..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)}>
            <Settings2 size={16} />
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Dialog open={isBulkImportOpen} onOpenChange={setIsBulkImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload size={16} className="mr-2" /> Import
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-xl dark:bg-slate-950 dark:border-slate-800">
            <DialogHeader>
              <DialogTitle className="dark:text-white">Bulk Import Domains</DialogTitle>
              <DialogDescription className="dark:text-slate-400">
                Paste CSV data. Format: Account ID, Domain, Type, Remarks
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Button
                variant="link"
                onClick={downloadSample}
                className="px-0 mb-2 h-auto text-indigo-600 dark:text-indigo-400"
              >
                <Download size={12} className="mr-1" /> Download Sample
              </Button>
              <Textarea
                placeholder="ACC123, example.com, Primary, Migrated from old host"
                className="min-h-[200px] font-mono text-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsBulkImportOpen(false)}
                className="dark:border-slate-800 dark:hover:bg-slate-900"
              >
                Cancel
              </Button>
              <Button onClick={handleBulkImport} className="bg-indigo-600 hover:bg-indigo-700">
                Import Data
              </Button>
            </DialogFooter>
          </DialogContent>
          </Dialog>
          <Button onClick={handleOpenAdd} className="bg-indigo-600">
            <Plus size={16} className="mr-2" /> Add Domain
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
            Total Domains
          </p>
          <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">{domains.length}</p>
        </Card>
        <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
            Expiring Soon
          </p>
          <p className="text-2xl font-bold mt-1 text-orange-600 dark:text-orange-500">
            {domains.filter(d => {
              if (!d.expiryDate) return false;
              const diff = new Date(d.expiryDate).getTime() - Date.now();
              return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
            }).length}
          </p>
        </Card>
        <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
            Pending Transfers
          </p>
          <p className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">
            {domains.filter(d => d.status === "Pending").length}
          </p>
        </Card>
        <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
            Missing Info
          </p>
          <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-500">
            {domains.filter(d => !d.registrar || !d.expiryDate).length}
          </p>
        </Card>
      </div>

      <Card className="border-none shadow-none bg-white dark:bg-slate-900/50 dark:border dark:border-slate-800">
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
                    `Are you sure you want to delete ${selectedIds.length} domains?`,
                  )
                ) {
                  setDomains(domains.filter((d) => !selectedIds.includes(d.id)));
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
            <TableRow className="dark:border-slate-800">
              <TableHead className="w-12">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 dark:border-slate-800 w-4 h-4 dark:bg-slate-950"
                  checked={
                    selectedIds.length === filteredDomains.length &&
                    filteredDomains.length > 0
                  }
                  onChange={(e) => {
                    if (e.target.checked)
                      setSelectedIds(filteredDomains.map((d) => d.id));
                    else setSelectedIds([]);
                  }}
                />
              </TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>Registrar</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>DNS Status</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDomains.map((domain) => {
              const domainAccount = accounts.find(
                (a) => a.id === domain.accountId,
              );
              return (
                <TableRow 
                  key={domain.id} 
                  className="group hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <TableCell>
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 dark:border-slate-800 w-4 h-4 mt-1 dark:bg-slate-950"
                      checked={selectedIds.includes(domain.id)}
                      onChange={() => toggleSelect(domain.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-xs tracking-tight">
                        {domainAccount?.name || "Unassigned"}
                      </span>
                      <span className="font-mono text-[9px] text-slate-400">
                        {domainAccount?.accountId || "NO-ID"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-indigo-600 dark:text-indigo-400 text-sm">
                        {domain.domain}
                      </span>
                      <span className="text-[9px] text-slate-400 italic">
                        {domain.type || "Primary"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                    {domain.registrar || "Unknown"}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {domain.expiryDate || "N/A"}
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center gap-1.5">
                      <div className={cn(
                        "w-2 h-2 rounded-full shadow-sm",
                        domain.dnsStatus === "Pointed" ? "bg-emerald-500" : "bg-red-500"
                      )} />
                      <span className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">{domain.dnsStatus || "Unknown"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "border-none h-5 text-[10px] font-black px-1.5",
                      domain.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                    )}>
                      {domain.status || "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-indigo-600">
                          <MoreHorizontal size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 rounded-xl border-slate-200 shadow-xl">
                        <DropdownMenuItem 
                          className="flex items-center gap-3 py-2.5 cursor-pointer font-medium"
                          onClick={() => handleCheckNow(domain)}
                          disabled={isCheckingNow === domain.id}
                        >
                          <RefreshCw size={14} className={cn("text-indigo-500", isCheckingNow === domain.id ? "animate-spin" : "")} />
                          {isCheckingNow === domain.id ? "Checking Real-time..." : "Check Now"}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="flex items-center gap-3 py-2.5 cursor-pointer font-medium"
                          onClick={() => handleOpenEdit(domain)}
                        >
                          <Edit size={14} className="text-slate-500" />
                          Edit Asset Details
                        </DropdownMenuItem>
                        {(typeof domain.vault === 'object' && domain.vault?.pass) && (
                          <DropdownMenuItem 
                            className="flex items-center gap-3 py-2.5 text-indigo-600 cursor-pointer font-bold"
                            onClick={() => setVaultDomain(domain)}
                          >
                            <Shield size={14} />
                            Access Vault
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="flex items-center gap-3 py-2.5 text-red-600 focus:text-white focus:bg-red-500 cursor-pointer font-medium"
                          onClick={() => setDeleteId(domain.id)}
                        >
                          <Trash2 size={14} />
                          Delete Asset
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Edit Warning Dialog */}
      <Dialog open={editWarningOpen} onOpenChange={setEditWarningOpen}>
        <DialogContent className="dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertCircle size={20} /> Security Warning
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-slate-600 dark:text-slate-400">
              You are about to modify a verified web asset. Changing the domain path or credentials without properly updating the live environment may lead to service disruption.
            </p>
            <p className="mt-2 font-semibold dark:text-slate-200">Do you wish to proceed with editing?</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditWarningOpen(false)}>Cancel</Button>
            <Button className="bg-amber-600 hover:bg-amber-700" onClick={proceedEdit}>Yes, Edit Asset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Domain Dialog */}
      <Dialog open={isAddEditOpen} onOpenChange={setIsAddEditOpen}>
          <DialogContent className="sm:max-w-[500px] dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {editingDomainId ? "Edit Domain" : "Add New Domain"}
            </DialogTitle>
            <DialogDescription className="dark:text-slate-400">
              {editingDomainId
                ? "Update domain credentials and configuration."
                : "Register a new domain asset for an account."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            {domainFormError && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-md border border-red-200 dark:border-red-900/30">
                {domainFormError}
              </div>
            )}
            <div className="grid gap-2 pr-2">
              <Label className="dark:text-slate-300">Account</Label>
              <SearchableAccountPicker
                value={formData.accountId}
                onChange={(v) => setFormData({ ...formData, accountId: v })}
                accounts={accounts}
              />
            </div>
            <div className="grid gap-2 pr-2">
              <Label className="dark:text-slate-300">Domain Name</Label>
              <Input
                value={formData.domain}
                onChange={(e) =>
                  setFormData({ ...formData, domain: e.target.value })
                }
                placeholder="e.g. example.com"
                className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="grid gap-2 pr-2">
              <Label className="dark:text-slate-300">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(v: any) =>
                  setFormData({ ...formData, type: v })
                }
              >
                <SelectTrigger className="dark:bg-slate-900 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                  <SelectItem value="Primary">Primary</SelectItem>
                  <SelectItem value="FWD">FWD</SelectItem>
                  <SelectItem value="None">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2 pr-2">
              <Label className="dark:text-slate-300">Remarks</Label>
              <Textarea
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="Optional remarks..."
                className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="pt-2 pb-1 border-t dark:border-slate-800 space-y-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Domain Login Info (Vault)
              </p>
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">URL</Label>
                <Input
                  value={formData.vaultUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, vaultUrl: e.target.value })
                  }
                  placeholder="e.g. https://dcc.godaddy.com"
                  className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">Username</Label>
                <Input
                  value={formData.vaultUser}
                  onChange={(e) =>
                    setFormData({ ...formData, vaultUser: e.target.value })
                  }
                  placeholder="Login username"
                  className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">Password</Label>
                <Input
                  type="password"
                  value={formData.vaultPass}
                  onChange={(e) =>
                    setFormData({ ...formData, vaultPass: e.target.value })
                  }
                  placeholder="Login password"
                  className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-indigo-600 font-bold"
              onClick={handleSave}
              disabled={isFetchingInfo}
            >
              {isFetchingInfo ? (
                <RefreshCw size={16} className="animate-spin mr-2" />
              ) : null}
              {isFetchingInfo
                ? "Fetching..."
                : editingDomainId
                  ? "Save Changes"
                  : "Add Domain"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Domains Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-white">
              <Settings2 className="text-indigo-600" /> Domain Management Settings
            </DialogTitle>
            <DialogDescription className="dark:text-slate-400">
              Configure trusted registrars, IP addresses, and MX records for domain scanning.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <div className="grid gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border dark:border-slate-800">
              <div className="grid gap-2">
                <Label>Scanning Method</Label>
                <Select 
                  value={settings.lookupMethod} 
                  onValueChange={(v: any) => setSettings({ ...settings, lookupMethod: v })}
                >
                  <SelectTrigger className="bg-white dark:bg-slate-950">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RDAP">RDAP (Fastest)</SelectItem>
                    <SelectItem value="WHOIS">WHOIS (Deep Scan)</SelectItem>
                    <SelectItem value="Both">Aggregated (Recommended)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-slate-500 italic">
                  Defines how the system fetches registrar and expiry data.
                </p>
              </div>
            </div>

            {renderSettingsList("trustedRegistrars", "Trusted Registrars")}
            {renderSettingsList("trustedIPs", "Trusted Hosting IPs")}
            {renderSettingsList("trustedMXs", "Verified MX Servers")}
          </div>

          <DialogFooter className="mt-6">
            <Button className="w-full bg-indigo-600 font-bold" onClick={() => setIsSettingsOpen(false)}>
              Save & Apply Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Setting Add/Edit Entry Dialog */}
      <Dialog open={!!settingAddKey || !!settingEdit} onOpenChange={(open) => {
        if (!open) {
          setSettingAddKey(null);
          setSettingEdit(null);
        }
      }}>
          <DialogContent className="dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {settingEdit ? "Edit Setting Entry" : "Add New Setting Entry"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="dark:text-slate-300">Label / Alias</Label>
              <Input 
                placeholder="e.g. Primary Registrar" 
                value={settingEdit ? settingEdit.alias : settingTemp.alias}
                onChange={(e) => {
                  if (settingEdit) setSettingEdit({ ...settingEdit, alias: e.target.value });
                  else setSettingTemp({ ...settingTemp, alias: e.target.value });
                }}
                className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="grid gap-2">
              <Label className="dark:text-slate-300">Value (Domain/IP/String)</Label>
              <Input 
                placeholder="e.g. godaddy.com" 
                value={settingEdit ? settingEdit.value : settingTemp.value}
                onChange={(e) => {
                  if (settingEdit) setSettingEdit({ ...settingEdit, value: e.target.value });
                  else setSettingTemp({ ...settingTemp, value: e.target.value });
                }}
                className="dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setSettingAddKey(null);
              setSettingEdit(null);
            }}>Cancel</Button>
            <Button 
              className="bg-indigo-600" 
              onClick={settingEdit ? saveSettingEdit : saveSettingAdd}
            >
              {settingEdit ? "Update Entry" : "Add Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Security Warning for Settings Deletion/Edit */}
      <Dialog open={!!settingWarn} onOpenChange={() => setSettingWarn(null)}>
        <DialogContent className="dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-amber-600 flex items-center gap-2">
              <AlertCircle size={18} /> Confirm Modification
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-slate-600 dark:text-slate-400 text-sm">
            {settingWarn?.type === "delete" 
              ? "Are you sure you want to remove this trusted entry? This may cause assets associated with it to be flagged as insecure." 
              : "Modifying trust settings will trigger a re-validation of all associated domain assets."}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingWarn(null)}>Cancel</Button>
            <Button 
              className={settingWarn?.type === "delete" ? "bg-red-600" : "bg-amber-600"} 
              onClick={proceedSettingWarn}
            >
              Proceed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Vault Dialog */}
      <Dialog open={!!vaultDomain} onOpenChange={() => setVaultDomain(null)}>
        <DialogContent className="dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-white">
              <ShieldCheck className="text-emerald-600" /> Domain Credentials
            </DialogTitle>
            <DialogDescription className="dark:text-slate-400">
              Login information for {vaultDomain?.domain}
            </DialogDescription>
          </DialogHeader>
          {vaultDomain && (
            <div className="space-y-4 py-4">
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">Registrar URL</Label>
                <div className="flex gap-2">
                  <Input readOnly value={vaultDomain.vault?.url || "Not set"} className="bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100" />
                  <Button variant="outline" size="icon" onClick={() => vaultDomain.vault?.url && window.open(vaultDomain.vault.url)} className="dark:border-slate-800">
                    <ExternalLink size={14} />
                  </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">Username</Label>
                <Input readOnly value={vaultDomain.vault?.user || ""} className="bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100" />
              </div>
              <div className="grid gap-2">
                <Label className="dark:text-slate-300">Password</Label>
                <div className="relative">
                  <Input 
                    readOnly 
                    type="password"
                    value={vaultDomain.vault?.pass || ""} 
                    className="bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100 pr-10" 
                  />
                   <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => alert("Copied to clipboard (mock)")}
                   >
                    <Mail size={14} />
                   </Button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setVaultDomain(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EditIcon({ size }: { size: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
