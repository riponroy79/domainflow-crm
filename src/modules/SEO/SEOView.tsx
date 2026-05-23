import React, { useState } from "react";
import {
  Download,
  RefreshCw,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Settings2,
  Check,
  Key,
  BarChart3,
  Globe,
  Monitor,
  Smartphone,
  ExternalLink,
  History,
  List,
  AlertCircle,
  Loader2,
  Copy,
  ChevronsUpDown,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { ApiService } from "@/services/apiService";
import {
  SEORanking,
  SEOMapping,
  SEOSettings,
  KeywordPerformance,
  Account,
  DomainAsset,
  SERPResult,
} from "@/types";
import { Button } from "@/components/ui/button";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";
import { SEOService, RankCheckResult } from "@/services/seoService";

interface SEOViewProps {
  rankings: SEORanking[];
  setRankings: (r: SEORanking[]) => void;
  mappings?: SEOMapping[];
  setMappings: (m: SEOMapping[]) => void;
  settings: SEOSettings;
  setSettings: (s: SEOSettings) => void;
  keywordPerformance: KeywordPerformance[];
  setKeywordPerformance: (kp: KeywordPerformance[]) => void;
  accounts: Account[];
  confirmAction: (t: string, d: string, c: () => void) => void;
  theme: "light" | "dark";
  domains?: DomainAsset[];
}

export function SEOView({
  rankings,
  setRankings,
  mappings = [],
  setMappings,
  settings,
  setSettings,
  keywordPerformance,
  setKeywordPerformance,
  accounts,
  confirmAction,
  theme,
  domains = [],
}: SEOViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("mapping");
  const [isChecking, setIsChecking] = useState<string | null>(null);

  // State for SEO Settings
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempSettings, setTempSettings] = useState<SEOSettings>(settings);
  const [selectedToolToAdd, setSelectedToolToAdd] = useState<string>("Serper");
  const [addApiComboOpen, setAddApiComboOpen] = useState(false);

  // State for Keyword and Areas Mapping Dialog
  const [isMappingDialogOpen, setIsMappingDialogOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<SEOMapping | null>(null);
  const [mapAccount, setMapAccount] = useState("");
  const [mapKeywords, setMapKeywords] = useState("");
  const [mapAreas, setMapAreas] = useState("");
  const [mapSeparator, setMapSeparator] = useState("in");

  const [toolComboOpen, setToolComboOpen] = useState(false);
  const [depthComboOpen, setDepthComboOpen] = useState(false);

  // Tools mapping for label
  const toolOptions = [
    { value: "Proxy", label: "Static Proxy (Free)" },
    { value: "Serper", label: "Serper.dev (Fast)" },
    { value: "Scrapingdog", label: "Scrapingdog (Reliable)" },
    { value: "Dataforseo", label: "Dataforseo (Deep)" },
  ];

  const depthOptions = [
    { value: "1", label: "1 Page (10 Results)" },
    { value: "3", label: "3 Pages (30 Results)" },
    { value: "5", label: "5 Pages (50 Results)" },
    { value: "10", label: "10 Pages (100 Results)" },
  ];

  const handleMapKeywords = () => {
    if (!mapAccount || !mapKeywords) {
      alert("Please select an account and enter keywords.");
      return;
    }

    const account = accounts.find((a) => a.id === mapAccount);
    const primaryDomain =
      domains.find((d) => d.accountId === mapAccount && d.type === "Primary")
        ?.domain ||
      account?.name ||
      "unknown.com";

    const keywordLines = mapKeywords
      .split("\n")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
    const areaLines = mapAreas
      .split("\n")
      .map((a) => a.trim())
      .filter((a) => a.length > 0);

    // Create combinations for Rank Tracking
    const newRankings: SEORanking[] = [];
    keywordLines.forEach((kw) => {
      if (areaLines.length > 0) {
        areaLines.forEach((area) => {
          const fullSeparator = mapSeparator ? ` ${mapSeparator.trim()} ` : " ";
          const fullKeyword = `${kw}${fullSeparator}${area}`;
          
          newRankings.push({
            id: Math.random().toString(36).substr(2, 9),
            accountId: mapAccount,
            domain: primaryDomain,
            keyword: fullKeyword,
            location: area, // Store location explicitly for API targeting
            position: 0,
            previousPosition: 0,
            updatedAt: new Date().toISOString(),
            change: 0,
            tool: settings.defaultTool,
            history: [],
            top100: []
          });
        });
      } else {
        newRankings.push({
          id: Math.random().toString(36).substr(2, 9),
          accountId: mapAccount,
          domain: primaryDomain,
          keyword: kw,
          location: "United Kingdom", // Default to national if no area
          position: 0,
          previousPosition: 0,
          updatedAt: new Date().toISOString(),
          change: 0,
          tool: settings.defaultTool,
          history: [],
          top100: []
        });
      }
    });

    if (editingMapping) {
      const updatedMappings = mappings.map((m) =>
        m.id === editingMapping.id
          ? {
              ...m,
              accountId: mapAccount,
              keywords: keywordLines,
              areas: areaLines,
              separator: mapSeparator,
            }
          : m,
      );
      setMappings(updatedMappings);

      const otherRankings = rankings.filter(
        (r) => r.accountId !== editingMapping.accountId,
      );
      setRankings([...otherRankings, ...newRankings]);
      
      const updatedMapping = updatedMappings.find(m => m.id === editingMapping.id);
      if (updatedMapping) ApiService.post("seo_mappings", updatedMapping).catch(console.error);
      if (newRankings.length > 0) ApiService.batch("seo_rankings", newRankings).catch(console.error);
    } else {
      const newMapping: SEOMapping = {
        id: Math.random().toString(36).substr(2, 9),
        accountId: mapAccount,
        path: "/",
        target: "Home",
        keywords: keywordLines,
        areas: areaLines,
        separator: mapSeparator,
        createdAt: new Date().toISOString(),
      };

      setRankings([...rankings, ...newRankings]);
      setMappings([...mappings, newMapping]);
      
      ApiService.post("seo_mappings", newMapping).catch(console.error);
      if (newRankings.length > 0) ApiService.batch("seo_rankings", newRankings).catch(console.error);
    }

    setMapKeywords("");
    setMapAreas("");
    setMapSeparator("");
    setMapAccount("");
    setEditingMapping(null);
    setIsMappingDialogOpen(false);
  };

  const handleRunCheck = async (rankingId: string) => {
    const rank = rankings.find(r => r.id === rankingId);
    if (!rank) return;

    setIsChecking(rankingId);
    try {
      const result: RankCheckResult = await SEOService.checkRank(
        rank.keyword,
        rank.domain,
        settings,
        "desktop",
        rank.location
      );

      const updatedRankings = rankings.map(r => {
        if (r.id === rankingId) {
          const newPos = result.position;
          const oldPos = r.position;
          const history = r.history || [];
          const newHistory = [...history, { date: new Date().toISOString(), position: newPos }].slice(-30);
          
          const updatedRank = {
            ...r,
            position: newPos,
            previousPosition: oldPos,
            change: oldPos === 0 ? 0 : oldPos - newPos,
            updatedAt: new Date().toISOString(),
            history: newHistory,
            top100: result.results
          };
          ApiService.post("seo_rankings", updatedRank).catch(console.error);
          return updatedRank;
        }
        return r;
      });

      setRankings(updatedRankings);
    } catch (e: any) {
      alert(`Check failed: ${e.message}`);
    } finally {
      setIsChecking(null);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    // Optional: show a toast or temporary success state
  };

  const handleCheckAllForAccount = async (accountId: string) => {
    const accountRankings = rankings.filter(r => r.accountId === accountId);
    if (accountRankings.length === 0) return;

    confirmAction(
      "Check All Keywords",
      `Are you sure you want to trigger a rank check for all ${accountRankings.length} keywords?`,
      async () => {
        // We'll process them sequentially or in small batches to avoid hitting rate limits
        for (const rank of accountRankings) {
          await handleRunCheck(rank.id);
        }
      }
    );
  };

  const handleDeleteAllForAccount = (accountId: string) => {
    confirmAction(
      "Delete All Data",
      "Are you sure you want to delete all keywords and ranking data for this account? This cannot be undone.",
      () => {
        setRankings(rankings.filter(r => r.accountId !== accountId));
        setMappings(mappings.filter(m => m.accountId !== accountId));
      }
    );
  };

  const [selectedMappingForRanks, setSelectedMappingForRanks] = useState<SEOMapping | null>(null);
  const [selectedKeywordDetail, setSelectedKeywordDetail] = useState<SEORanking | null>(null);

  const filteredRankings = rankings.filter((rank) => {
    const account = accounts.find((a) => a.id === rank.accountId);
    const searchLower = searchQuery.toLowerCase();
    return (
      rank.keyword.toLowerCase().includes(searchLower) ||
      account?.name.toLowerCase().includes(searchLower) ||
      rank.domain.toLowerCase().includes(searchLower)
    );
  });

  const filteredPerformance = keywordPerformance.filter((kp) => {
    const searchLower = searchQuery.toLowerCase();
    const account = accounts.find((a) => a.id === kp.accountId);
    return (
      kp.keyword.toLowerCase().includes(searchLower) ||
      (account?.name || "Manual").toLowerCase().includes(searchLower)
    );
  });

  const handleExport = () => {
    const csv = [
      ["Account", "Keyword", "Position", "Change", "Domain", "Tool", "Last Checked"],
      ...rankings.map((r) => [
        accounts.find((a) => a.id === r.accountId)?.name || "N/A",
        r.keyword,
        r.position,
        r.change,
        r.domain,
        r.tool,
        r.updatedAt
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seo_report_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/30 rounded-xl">
            <Globe className="text-indigo-600 dark:text-indigo-400" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight dark:text-white">SEO & Performance</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">UK localized rank tracking and keyword analysis.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTempSettings(settings);
              setIsSettingsOpen(true);
            }}
            className="rounded-xl border-slate-200 dark:border-slate-800 dark:hover:bg-slate-900 dark:text-slate-200"
          >
            <Settings2 size={16} className="mr-2" />
            Tracker Settings
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white"
            size="sm"
            onClick={() => setIsMappingDialogOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Add Tracking
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-6">
          <TabsTrigger value="mapping" className="rounded-lg px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm dark:text-slate-400 dark:data-[state=active]:text-white">
            Keyword Tracker
          </TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-lg px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm dark:text-slate-400 dark:data-[state=active]:text-white">
            Opportunities
          </TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-3 mb-6 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Search by keyword, account, or domain..."
              className="pl-10 h-10 bg-slate-50/50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl focus-visible:ring-indigo-500 focus-visible:border-indigo-500 dark:text-slate-100"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" className="rounded-xl h-10 border-slate-200 dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-300" onClick={handleExport}>
            <Download size={14} className="mr-2" />
            Export CSV
          </Button>
        </div>

        <TabsContent value="analysis" className="mt-4 space-y-4">
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-950/50">
                <TableRow className="border-slate-100 dark:border-slate-800">
                  <TableHead className="dark:text-slate-400">Keyword</TableHead>
                  <TableHead className="dark:text-slate-400">Account</TableHead>
                  <TableHead className="dark:text-slate-400">Search Volume</TableHead>
                  <TableHead className="dark:text-slate-400">Competition</TableHead>
                  <TableHead className="dark:text-slate-400">CPC ($)</TableHead>
                  <TableHead className="dark:text-slate-400">Status</TableHead>
                  <TableHead className="text-right dark:text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPerformance.map((kp) => (
                  <TableRow key={kp.id} className="border-slate-100 dark:border-slate-800">
                    <TableCell className="font-medium text-indigo-600 dark:text-indigo-400">
                      {kp.keyword}
                    </TableCell>
                    <TableCell className="text-slate-500 dark:text-slate-400">
                      {accounts.find((a) => a.id === kp.accountId)?.name || "Research"}
                    </TableCell>
                    <TableCell className="font-mono text-sm dark:text-slate-300">
                      {kp.searchVolume?.toLocaleString()} / mo
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          kp.competition === "High" || kp.competition === 3
                            ? "bg-red-50 text-red-700 hover:bg-red-50 dark:bg-red-900/20 dark:text-red-400"
                            : kp.competition === "Medium" || kp.competition === 2
                              ? "bg-amber-50 text-amber-700 hover:bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400",
                          "border-none shadow-none text-[10px]",
                        )}
                      >
                         {typeof kp.competition === 'number' ? (kp.competition === 3 ? 'High' : kp.competition === 2 ? 'Medium' : 'Low') : kp.competition}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm dark:text-slate-300">
                      ${kp.cpc?.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] dark:border-slate-700 dark:text-slate-400">
                        {kp.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                        onClick={() =>
                          setKeywordPerformance(
                            keywordPerformance.filter((k) => k.id !== kp.id),
                          )
                        }
                      >
                        <Trash2 size={14} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="mapping" className="mt-4">
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-950/50">
                <TableRow className="uppercase tracking-tighter text-[10px] font-black text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <TableHead className="px-6 py-4">Company Name & Domain</TableHead>
                  <TableHead className="px-6 py-4">Keywords</TableHead>
                  <TableHead className="px-6 py-4 text-center">Ranks (Trend)</TableHead>
                  <TableHead className="px-6 py-4">Created On</TableHead>
                  <TableHead className="px-6 py-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mappings.map(mapping => {
                  const account = accounts.find(a => a.id === mapping.accountId);
                  const accountRankings = rankings.filter(r => r.accountId === mapping.accountId);
                  const keywordCount = mapping.keywords?.length || 0;
                  const totalCombos = accountRankings.length;
                  
                  const breakdown = {
                    top10: accountRankings.filter(r => r.position > 0 && r.position <= 10).length,
                    top20: accountRankings.filter(r => r.position > 10 && r.position <= 20).length,
                    top50: accountRankings.filter(r => r.position > 20 && r.position <= 50).length,
                    top100: accountRankings.filter(r => r.position > 50 && r.position <= 100).length,
                  };

                  const trendData = [
                    { val: 40 }, { val: 35 }, { val: 45 }, { val: 30 }, { val: 20 }
                  ];
                  
                  return (
                    <TableRow 
                      key={mapping.id} 
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 group cursor-pointer border-b border-slate-100 dark:border-slate-800"
                      onClick={() => setSelectedMappingForRanks(mapping)}
                    >
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                            <Globe size={18} />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{account?.name || "Unknown"}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono italic">
                              {accountRankings[0]?.domain || "no-domain.co.uk"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                             <span className="text-sm font-black text-slate-700 dark:text-slate-300">{totalCombos}</span>
                             <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest">Keywords Tracked</span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate max-w-[150px]">
                            {mapping.keywords?.slice(0, 2).join(", ")}{keywordCount > 2 ? "..." : ""}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-5 overflow-visible">
                        <div className="flex justify-center overflow-visible">
                          <div className="group/graph relative cursor-help">
                            <div className="h-10 w-24">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                  <Area type="monotone" dataKey="val" stroke="#4f46e5" fill="#4f46e520" strokeWidth={2} dot={false} />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/graph:block z-50">
                              <div className="p-3 bg-slate-900 text-white shadow-2xl rounded-xl border border-slate-700 min-w-[140px] space-y-1.5 relative z-[100]">
                                <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1 border-b border-slate-700 pb-1">Rank Breakdown</div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-bold">1-10</span>
                                  <span className="text-emerald-400 font-black">{breakdown.top10}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-bold">11-20</span>
                                  <span className="text-blue-400 font-black">{breakdown.top20}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-bold">21-50</span>
                                  <span className="text-amber-400 font-black">{breakdown.top50}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-bold">51-100</span>
                                  <span className="text-slate-400 font-black">{breakdown.top100}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-5">
                         <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-700">
                               {mapping.createdAt ? new Date(mapping.createdAt).toLocaleDateString() : "Historical"}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium italic uppercase tracking-widest">Date Added</span>
                         </div>
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              title="Check All Keywords"
                              className="h-8 w-8 text-indigo-500 hover:bg-indigo-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCheckAllForAccount(mapping.accountId || "");
                              }}
                            >
                              <RefreshCw size={14} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-slate-500 hover:bg-slate-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingMapping(mapping);
                                setMapAccount(mapping.accountId || "");
                                setMapKeywords(mapping.keywords?.join("\n") || "");
                                setMapAreas(mapping.areas?.join("\n") || "");
                                setMapSeparator(mapping.separator || "in");
                                setIsMappingDialogOpen(true);
                              }}
                            >
                              <Edit size={14} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-red-500 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmAction("Delete Mapping", "Remove this mapping strategy?", () => setMappings(mappings.filter(m => m.id !== mapping.id)));
                              }}
                            >
                              <Trash2 size={14} />
                            </Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {mappings.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                       <div className="flex flex-col items-center justify-center">
                          <div className="p-4 bg-slate-50 rounded-full mb-4 border border-slate-100">
                             <BarChart3 size={32} className="text-slate-300" />
                          </div>
                          <p className="text-xs font-black uppercase tracking-widest text-slate-400">No active trackers found</p>
                          <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] leading-relaxed italic">Add tracking keywords and locations to begin monitoring your local business rankings.</p>
                       </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

       {/* Account Detailed Ranks Dialog */}
      <Dialog open={!!selectedMappingForRanks} onOpenChange={(open) => !open && setSelectedMappingForRanks(null)}>
        <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-950 border-none">
          <DialogHeader className="mb-6">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl text-indigo-600 dark:text-indigo-400">
                      <BarChart3 size={24} />
                   </div>
                   <div>
                      <DialogTitle className="text-xl dark:text-white">
                         {accounts.find(a => a.id === selectedMappingForRanks?.accountId)?.name} - Detailed Ranks
                      </DialogTitle>
                      <DialogDescription className="dark:text-slate-400">
                         Showing individual keyword performance for google.co.uk (Mobile/Desktop)
                      </DialogDescription>
                   </div>
                </div>
                <Button 
                   className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl px-6 text-white"
                   onClick={() => handleCheckAllForAccount(selectedMappingForRanks?.accountId || "")}
                >
                   <RefreshCw size={16} className="mr-2" />
                   Refresh All Keywords
                </Button>
             </div>
          </DialogHeader>

          {/* Historical Trend Chart */}
          <div className="mb-6 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">Historical Rank Trend</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={
                    rankings
                      .filter(r => r.accountId === selectedMappingForRanks?.accountId)
                      .flatMap(r => (r.history || []).map(h => ({ date: new Date(h.date).toLocaleDateString(), position: h.position, keyword: r.keyword })))
                      .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  }>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis reversed domain={[1, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="position" stroke="#4f46e5" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
          </div>
          
          <div className="flex-1 overflow-y-auto min-h-0 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm bg-white dark:bg-slate-900">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50 sticky top-0 z-10">
                <TableRow className="uppercase tracking-widest text-[10px] font-black text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <TableHead className="px-6 py-4">Keyword</TableHead>
                  <TableHead className="px-6 py-4">Location</TableHead>
                  <TableHead className="px-6 py-4">Engine</TableHead>
                  <TableHead className="px-6 py-4">Rank</TableHead>
                  <TableHead className="px-6 py-4">Chg.</TableHead>
                  <TableHead className="px-6 py-4">Last</TableHead>
                  <TableHead className="px-6 py-4">URL</TableHead>
                  <TableHead className="px-6 py-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankings
                  .filter(r => r.accountId === selectedMappingForRanks?.accountId)
                  .filter(r => {
                    const searchLower = searchQuery.toLowerCase();
                    return r.keyword.toLowerCase().includes(searchLower) || r.domain.toLowerCase().includes(searchLower);
                  })
                  .map((rank) => {
                    const matchRes = rank.top100?.find(res => res.url.toLowerCase().includes(rank.domain.toLowerCase()));
                    const matchedUrl = matchRes?.url || rank.domain;
                    
                    return (
                    <TableRow key={rank.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 group border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <TableCell className="px-6 py-4 font-bold text-slate-900 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {rank.keyword}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge variant="outline" className="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700">
                          {rank.location || "United Kingdom"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono italic">google.co.uk</span>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge 
                          variant={rank.position <= 10 && rank.position > 0 ? "secondary" : "outline"}
                          className={cn(
                            "font-bold text-sm h-8 min-w-[40px] flex items-center justify-center rounded-lg shadow-sm border-none",
                            rank.position === 0 ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500" :
                            rank.position <= 3 ? "bg-emerald-500 text-white" :
                            rank.position <= 10 ? "bg-indigo-600 dark:bg-indigo-500 text-white" :
                            "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                          )}
                        >
                          {rank.position === 0 ? "N/A" : `#${rank.position}`}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {rank.change !== 0 && (
                          <div className={cn(
                            "flex items-center gap-1 font-bold text-xs",
                            rank.change! > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
                          )}>
                            {rank.change! > 0 ? "↑" : "↓"} {Math.abs(rank.change!)}
                          </div>
                        )}
                        {rank.change === 0 && <span className="text-slate-300 dark:text-slate-600 text-xs">-</span>}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm font-semibold text-slate-400 dark:text-slate-500">
                        {rank.previousPosition === 0 ? "N/A" : `#${rank.previousPosition}`}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[150px] truncate block" title={matchedUrl}>{matchedUrl}</span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/40"
                            disabled={isChecking === rank.id}
                            onClick={() => handleRunCheck(rank.id)}
                          >
                            {isChecking === rank.id ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            onClick={() => setSelectedKeywordDetail(rank)}
                          >
                            <BarChart3 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </div>
          <DialogFooter className="mt-6 pt-6 border-t dark:border-slate-800 font-sans">
              <Button 
                 variant="outline" 
                 onClick={() => setSelectedMappingForRanks(null)}
                 className="rounded-xl px-10 h-11 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                 Close Detailed View
              </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-[550px] rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Settings2 className="text-indigo-600" size={20} />
              </div>
              <DialogTitle className="text-xl">Rank Tracker Configuration</DialogTitle>
            </div>
            <DialogDescription>
              Manage scraping providers and localized search behavior for the UK market.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Default Tool</Label>
                <Popover open={toolComboOpen} onOpenChange={setToolComboOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={toolComboOpen}
                      className="w-full justify-between h-11 rounded-xl bg-slate-50 border-slate-200 font-normal"
                    >
                      {tempSettings.defaultTool
                        ? toolOptions.find((t) => t.value === tempSettings.defaultTool)?.label
                        : "Select provider..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command className="w-full">
                      <CommandInput placeholder="Search provider..." className="h-9" />
                      <CommandList>
                        <CommandEmpty>No provider found.</CommandEmpty>
                        <CommandGroup>
                          {toolOptions.map((option) => (
                            <CommandItem
                              key={option.value}
                              value={option.label}
                              onSelect={() => {
                                setTempSettings({ ...tempSettings, defaultTool: option.value as any });
                                setToolComboOpen(false);
                              }}
                            >
                              {option.label}
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  tempSettings.defaultTool === option.value ? "opacity-100" : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Search Depth</Label>
                <Popover open={depthComboOpen} onOpenChange={setDepthComboOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={depthComboOpen}
                      className="w-full justify-between h-11 rounded-xl bg-slate-50 border-slate-200 font-normal"
                    >
                      {tempSettings.searchDepth
                        ? depthOptions.find((d) => d.value === tempSettings.searchDepth.toString())?.label
                        : "Select depth..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command className="w-full">
                      <CommandInput placeholder="Search depth..." className="h-9" />
                      <CommandList>
                        <CommandEmpty>No depth found.</CommandEmpty>
                        <CommandGroup>
                          {depthOptions.map((option) => (
                            <CommandItem
                              key={option.value}
                              value={option.label}
                              onSelect={() => {
                                setTempSettings({ ...tempSettings, searchDepth: parseInt(option.value) });
                                setDepthComboOpen(false);
                              }}
                            >
                              {option.label}
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  tempSettings.searchDepth.toString() === option.value ? "opacity-100" : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-4 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">UK Localized</Badge>
                  <span className="text-xs text-slate-500 font-medium">google.co.uk + GL:GB</span>
                </div>
                <div className="flex items-center gap-1.5 grayscale opacity-50">
                  <Monitor size={14} />
                  <Smartphone size={14} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed italic">
                Checks are strictly performed on google.co.uk with en-GB localization. Personalized search (PWS) is disabled for all lookups.
              </p>
            </div>

            <div className="space-y-4 border-t pt-6">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase text-slate-500">Configured APIs</Label>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-lg h-8">
                      <Plus size={14} className="mr-1" /> Add API
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                      <DialogTitle>Add API Key</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Select Tool</Label>
                        <Popover open={addApiComboOpen} onOpenChange={setAddApiComboOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={addApiComboOpen}
                              className="w-full justify-between font-normal"
                            >
                              {selectedToolToAdd
                                ? ["Serper", "Scrapingdog", "Dataforseo"].find((t) => t === selectedToolToAdd)
                                : "Select tool..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[350px] p-0" align="start">
                            <Command className="w-full">
                              <CommandInput placeholder="Search tool..." className="h-9" />
                              <CommandList>
                                <CommandEmpty>No tool found.</CommandEmpty>
                                <CommandGroup>
                                  {["Serper", "Scrapingdog", "Dataforseo"].map((option) => (
                                    <CommandItem
                                      key={option}
                                      value={option}
                                      onSelect={() => {
                                        setSelectedToolToAdd(option);
                                        setAddApiComboOpen(false);
                                      }}
                                    >
                                      {option}
                                      <Check
                                        className={cn(
                                          "ml-auto h-4 w-4",
                                          selectedToolToAdd === option ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {selectedToolToAdd === "Serper" && (
                        <div className="space-y-2">
                          <Label>Serper API Key</Label>
                          <Input
                            type="password"
                            placeholder="Enter Serper key..."
                            value={tempSettings.serperApiKey || ""}
                            onChange={(e) => setTempSettings({ ...tempSettings, serperApiKey: e.target.value })}
                          />
                        </div>
                      )}

                      {selectedToolToAdd === "Scrapingdog" && (
                        <div className="space-y-2">
                          <Label>Scrapingdog API Key</Label>
                          <Input
                            type="password"
                            placeholder="Enter Scrapingdog key..."
                            value={tempSettings.scrapingdogApiKey || ""}
                            onChange={(e) => setTempSettings({ ...tempSettings, scrapingdogApiKey: e.target.value })}
                          />
                        </div>
                      )}

                      {selectedToolToAdd === "Dataforseo" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>API Login</Label>
                            <Input
                              placeholder="Enter DataforSEO login..."
                              value={tempSettings.dataforseoApiLogin || ""}
                              onChange={(e) => setTempSettings({ ...tempSettings, dataforseoApiLogin: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>API Password</Label>
                            <Input
                              type="password"
                              placeholder="Enter DataforSEO password..."
                              value={tempSettings.dataforseoApiPassword || ""}
                              onChange={(e) => setTempSettings({ ...tempSettings, dataforseoApiPassword: e.target.value })}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-indigo-600">Save API Details</Button>
                      </DialogTrigger>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-2">
                {tempSettings.serperApiKey && (
                  <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Key size={16} className="text-slate-400" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Serper.dev</div>
                        <div className="text-[10px] text-slate-500 font-mono">••••••••••••••••</div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-slate-400 hover:text-red-600"
                      onClick={() => confirmAction("Remove API", "Are you sure you want to remove this API configuration?", () => setTempSettings({ ...tempSettings, serperApiKey: "" }))}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
                {tempSettings.scrapingdogApiKey && (
                  <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Key size={16} className="text-slate-400" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Scrapingdog</div>
                        <div className="text-[10px] text-slate-500 font-mono">••••••••••••••••</div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-slate-400 hover:text-red-600"
                      onClick={() => confirmAction("Remove API", "Are you sure you want to remove this API configuration?", () => setTempSettings({ ...tempSettings, scrapingdogApiKey: "" }))}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
                {(tempSettings.dataforseoApiLogin || tempSettings.dataforseoApiPassword) && (
                  <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Key size={16} className="text-slate-400" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">DataforSEO</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {tempSettings.dataforseoApiLogin} / ••••••••
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-slate-400 hover:text-red-600"
                      onClick={() => confirmAction("Remove API", "Are you sure you want to remove this API configuration?", () => setTempSettings({ ...tempSettings, dataforseoApiLogin: "", dataforseoApiPassword: "" }))}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
                {!tempSettings.serperApiKey && !tempSettings.scrapingdogApiKey && !tempSettings.dataforseoApiLogin && !tempSettings.dataforseoApiPassword && (
                  <div className="text-center py-6 border border-dashed rounded-xl border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">No APIs Configured</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="rounded-xl">Cancel</Button>
            <Button 
              onClick={() => {
                setSettings(tempSettings);
                ApiService.post("settings", { id: "seo_settings", value: tempSettings }).catch(console.error);
                setIsSettingsOpen(false);
              }} 
              className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-8"
            >
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Keyword Detail / Top 100 Dialog */}
      <Dialog open={!!selectedKeywordDetail} onOpenChange={(open) => !open && setSelectedKeywordDetail(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[85vh] overflow-hidden flex flex-col p-0 rounded-2xl border-none shadow-2xl dark:bg-slate-950">
          <div className="p-8 bg-slate-900 dark:bg-black text-white relative">
            <div className="absolute top-8 right-8 flex gap-2">
              <Badge className="bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30 border-indigo-500/30 backdrop-blur-sm">
                #{selectedKeywordDetail?.position || "NA"}
              </Badge>
              <Badge className="bg-slate-700 text-slate-300 hover:bg-slate-700 border-slate-600">
                UK Localized
              </Badge>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold">{selectedKeywordDetail?.keyword}</h2>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Monitor size={14} />
                <span>Desktop Scan</span>
                <span className="mx-1">•</span>
                <span>{selectedKeywordDetail?.domain}</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/50">
            <Tabs defaultValue="serp" className="w-full">
              <TabsList className="bg-slate-200/50 dark:bg-slate-900 p-1 rounded-xl mb-6">
                <TabsTrigger value="serp" className="flex-1 rounded-lg dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white">Top 100 Search Results</TabsTrigger>
                <TabsTrigger value="history" className="flex-1 rounded-lg dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white">Ranking History</TabsTrigger>
              </TabsList>

              <TabsContent value="serp" className="space-y-4">
                <div className="grid gap-3">
                  {(selectedKeywordDetail?.top100 || []).map((res, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "p-4 rounded-xl border transition-all duration-200",
                        res.url.toLowerCase().includes(selectedKeywordDetail?.domain?.toLowerCase() || "") 
                          ? "bg-indigo-50/50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 shadow-sm ring-1 ring-indigo-100 dark:ring-indigo-900/40" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      )}
                    >
                      <div className="flex gap-4">
                        <div className="text-2xl font-black text-slate-200 dark:text-slate-800 tabular-nums w-8 shrink-0">
                          {res.position}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                             <h4 className="font-bold text-slate-900 dark:text-white truncate flex-1">{res.title}</h4>
                             <div className="flex items-center gap-1">
                               <a href={res.url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0">
                                 <ExternalLink size={14} />
                               </a>
                               <Button
                                 variant="ghost"
                                 size="icon"
                                 className="h-6 w-6 text-slate-400 hover:text-indigo-600 shrink-0"
                                 onClick={() => handleCopyUrl(res.url)}
                               >
                                 <Copy size={12} />
                               </Button>
                             </div>
                          </div>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-500 truncate mb-1">{res.url}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{res.snippet}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!selectedKeywordDetail?.top100 || selectedKeywordDetail.top100.length === 0) && (
                    <div className="text-center py-20 opacity-30 italic">
                      No results captured for this scan yet.
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="history">
                <div className="space-y-6">
                  {selectedKeywordDetail?.history && selectedKeywordDetail.history.length > 1 && (
                    <div className="h-[300px] w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedKeywordDetail.history.map(h => ({
                          date: new Date(h.date).toLocaleDateString(),
                          position: h.position
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                          <XAxis 
                            dataKey="date" 
                            fontSize={10} 
                            tickMargin={10} 
                            axisLine={false} 
                            tickLine={false}
                            stroke={theme === 'dark' ? '#64748b' : '#94a3b8'}
                          />
                          <YAxis 
                            reversed 
                            fontSize={10} 
                            axisLine={false} 
                            tickLine={false}
                            domain={[1, 'auto']}
                            stroke={theme === 'dark' ? '#64748b' : '#94a3b8'}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: theme === 'dark' ? '#0f172a' : '#fff',
                              borderRadius: '12px', 
                              border: 'none', 
                              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                              color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                            }}
                            labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="position" 
                            stroke="#4f46e5" 
                            strokeWidth={3} 
                            dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: theme === 'dark' ? '#0f172a' : '#fff' }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  <div className="space-y-3">
                    {(selectedKeywordDetail?.history || []).slice().reverse().map((h, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:border-slate-300 dark:hover:border-slate-700">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                            <History size={16} className="text-slate-400 dark:text-slate-500" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{new Date(h.date).toLocaleDateString()}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{new Date(h.date).toLocaleTimeString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {i < (selectedKeywordDetail?.history?.length || 0) - 1 && (
                            <span className={cn(
                              "text-xs font-bold",
                              h.position < selectedKeywordDetail!.history![selectedKeywordDetail!.history!.length - 2 - i].position ? "text-emerald-600" : 
                              h.position > selectedKeywordDetail!.history![selectedKeywordDetail!.history!.length - 2 - i].position ? "text-red-500" : "text-slate-400"
                            )}>
                              {h.position < selectedKeywordDetail!.history![selectedKeywordDetail!.history!.length - 2 - i].position ? "↑" : 
                               h.position > selectedKeywordDetail!.history![selectedKeywordDetail!.history!.length - 2 - i].position ? "↓" : "-"}
                            </span>
                          )}
                          <Badge variant={h.position <= 10 ? "secondary" : "outline"} className="font-bold tabular-nums h-7 min-w-[3rem] justify-center dark:border-slate-700 dark:text-white">
                            #{h.position}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {(!selectedKeywordDetail?.history || selectedKeywordDetail.history.length === 0) && (
                      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                        <div className="mx-auto w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                          <History size={24} className="text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="text-slate-400 dark:text-slate-500 text-sm italic">No history tracked yet. Run a check to start building data.</p>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <div className="p-4 border-t dark:border-slate-800 bg-white dark:bg-slate-950 flex justify-end">
            <Button onClick={() => setSelectedKeywordDetail(null)} className="rounded-xl px-8 bg-indigo-600 hover:bg-indigo-700 text-white border-none">Close Overview</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Add Tracking Dialog (Mappings Tab logic reused for consistency) */}
      <Dialog open={isMappingDialogOpen} onOpenChange={setIsMappingDialogOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl dark:bg-slate-950 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Add UK Rank Tracking</DialogTitle>
            <DialogDescription className="dark:text-slate-400">
              Map service keywords to specific account locations. Each combination will be tracked separately.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Service Target (Account)</Label>
              <SearchableAccountPicker
                accounts={accounts}
                value={mapAccount}
                onChange={setMapAccount}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Service Keywords (1 per line)</Label>
                <Textarea
                  placeholder="Seo services\nDigital marketing"
                  className="min-h-[150px] rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-mono text-xs dark:text-slate-100"
                  value={mapKeywords}
                  onChange={(e) => setMapKeywords(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Areas / Locations (Optional, 1 per line)</Label>
                <Textarea
                  placeholder="London\nManchester\nUK"
                  className="min-h-[150px] rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-mono text-xs dark:text-slate-100"
                  value={mapAreas}
                  onChange={(e) => setMapAreas(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Separator (Optional, e.g. "in")</Label>
              <Input
                placeholder="e.g. in"
                value={mapSeparator}
                onChange={(e) => setMapSeparator(e.target.value)}
                className="rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" size={16} />
                <p className="text-[10px] text-indigo-700 dark:text-indigo-300 leading-relaxed font-medium">
                  This will generate combinations (e.g., [Keyword] {mapSeparator || '<space>'} [Location]). 
                  Each combination is tracked as a unique Full Keyword (e.g. "SEO Services in London").
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMappingDialogOpen(false)} className="rounded-xl dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-300">Cancel</Button>
            <Button onClick={handleMapKeywords} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-8 text-white border-none">
              Generate Tracker Entries
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
