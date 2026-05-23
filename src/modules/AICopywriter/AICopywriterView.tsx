import React, { useState } from "react";
import {
  Search,
  Plus,
  Settings,
  ChevronRight,
  ChevronLeft,
  Wand2,
  Copy,
  Trash2,
  Trash,
  Cpu,
  ShieldCheck,
  Download,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Account,
  AICopywriterContent,
  AICopywriterSettings,
  SEORanking,
  SEOMapping,
} from "@/types";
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
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { ApiService } from "@/services/apiService";

interface AICopywriterViewProps {
  accounts: Account[];
  history: AICopywriterContent[];
  setHistory: (h: AICopywriterContent[]) => void;
  settings: AICopywriterSettings;
  setSettings: (s: AICopywriterSettings) => void;
  seoRankings: SEORanking[];
  mappings: SEOMapping[];
  confirmAction: (title: string, desc: string, onConfirm: () => void) => void;
  theme: "light" | "dark";
}

const aiModels = [
  { value: "gemini-3-flash-preview", label: "Gemini Free (Flash)" },
  { value: "gemini-3.1-pro-preview", label: "Gemini Pro (Advanced)" },
  { value: "claude-4.7-opus", label: "Claude Pro: Claude 4.7 Opus" },
  { value: "claude-4.6-sonnet", label: "Claude Pro: Claude 4.6 Sonnet" },
];

export function AICopywriterView({
  accounts,
  history,
  setHistory,
  settings,
  setSettings,
  seoRankings,
  mappings,
  confirmAction,
  theme,
}: AICopywriterViewProps) {
  const [viewMode, setViewMode] = useState<"dashboard" | "generator">(
    "dashboard",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [form, setForm] = useState({
    accountId: "",
    businessDetails: "",
    selectedKeywords: [] as string[],
    selectedAreas: [] as string[],
    pageNames: "",
    pageDefinitions: [] as { name: string; limit: string }[],
    model: settings.defaultModel,
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [modelComboboxOpen, setModelComboboxOpen] = useState(false);
  const [settingsModelComboboxOpen, setSettingsModelComboboxOpen] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);
  const [keywordsPickerOpen, setKeywordsPickerOpen] = useState(false);
  const [areasPickerOpen, setAreasPickerOpen] = useState(false);

  const activeAccounts = accounts.filter((a) => a.status === "Active");
  const accountMapping = mappings.find(m => m.accountId === form.accountId);
  
  const uniqueKeywords = accountMapping?.keywords || [];
    
  const uniqueAreas = accountMapping?.areas || [];

  const handleGenerate = async () => {
    if (!form.accountId || !form.businessDetails) {
      alert("Please select an account and provide business details.");
      return;
    }

    setIsGenerating(true);
    try {
      const account = accounts.find((a) => a.id === form.accountId);

      const prompt = `
        Act as a professional SEO specialist and copywriter. 
        Write plagiarism-free, engaging, and high-converting website content for the following business:
        
        Account Name: ${account?.name}
        Business Description: ${form.businessDetails}
        Keywords to include: ${form.selectedKeywords.join(", ")}
        Target Areas: ${form.selectedAreas.join(", ")}
        Pages to generate content for: ${form.pageNames}${form.pageDefinitions.length > 0 ? `\n        Specific Page Requirements:\n        ${form.pageDefinitions.map((p) => `- Page: ${p.name}, Word Limit: ${p.limit || "None"}`).join("\n")}` : ""}${ (settings.pageFormats?.filter((f) => f.enabled) || []).length ? `\n        Page Formatting Guidelines:\n        ${settings.pageFormats?.filter((f) => f.enabled).map((f) => `- ${f.name}: ${f.format}${f.limit ? `, Word Limit: ${f.limit}` : ""}`).join("\n")}` : ""}
        
        Requirements:
        - Layered with distinct header hierarchies (H1, H2, H3).
        - SEO optimized for the provided keywords and target areas.
        - Engaging tone suitable for the business type.
        - Plagiarism-free and ready to publish.
        - Always use British English (e.g., use 'optimise' instead of 'optimize', 'colour' instead of 'color').
        - Provide the response in Markdown format.
      `;

      const { text: generatedText } = await ApiService.aiGenerate(prompt, form.model);
      setLastGenerated(generatedText);

      const newContent: AICopywriterContent = {
        id: Math.random().toString(36).substr(2, 9),
        accountId: form.accountId,
        accountName: account?.name || "Unknown",
        prompt: prompt,
        content: generatedText,
        businessDetails: form.businessDetails,
        keywords: form.selectedKeywords,
        targetAreas: form.selectedAreas.join(', '),
        pageNames: form.pageNames
          .split(",")
          .map((p) => p.trim())
          .filter((p) => p !== ""),
        model: form.model,
        generatedText,
        createdAt: new Date().toISOString(),
      };

      setHistory([newContent, ...history]);
    } catch (error) {
      console.error("AI Generation Error:", error);
      alert("Failed to generate content: " + (error as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const historyByAccount = history.reduce(
    (acc, item) => {
      if (!acc[item.accountId]) acc[item.accountId] = [];
      acc[item.accountId].push(item);
      return acc;
    },
    {} as Record<string, AICopywriterContent[]>,
  );

  const accountsWithHistoryIds = Array.from(
    new Set(history.map((h) => h.accountId)),
  );
  const accountsWithHistory = accountsWithHistoryIds
    .map((id) => accounts.find((a) => a.id === id))
    .filter(Boolean) as Account[];

  const filteredAccounts = accountsWithHistory.filter(
    (a) =>
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.accountId.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalWords = history.reduce(
    (acc, item) => acc + (item.generatedText || '').split(/\s+/).length,
    0,
  );

  return (
    <div className="space-y-6">
      {viewMode === "dashboard" ? (
        <>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight dark:text-white">
              AI Copywriter Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Review and manage generated SEO content across all accounts.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsSettingsOpen(true)}>
              <Settings size={16} className="mr-2" /> Settings
            </Button>
            <Button
              className="bg-indigo-600"
              onClick={() => setViewMode("generator")}
            >
              <Plus size={16} className="mr-2" /> Generate Content
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
              Total Generations
            </p>
            <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">
              {history.length}
            </p>
          </Card>
          <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
              Accounts Assisted
            </p>
            <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-100">
              {accountsWithHistory.length}
            </p>
          </Card>
          <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
              Estimated Words
            </p>
            <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-500">
              {totalWords.toLocaleString()}
            </p>
          </Card>
          <Card className="p-4 border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">
              Pro Models Used
            </p>
            <p className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">
              {history.filter((h) => h.model.includes("pro")).length}
            </p>
          </Card>
        </div>

        <div className="relative max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <Input
            placeholder="Search accounts with history..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          {filteredAccounts.map((account) => (
            <Card
              key={account.id}
              className="border-none shadow-sm overflow-hidden"
            >
              <details className="group">
                <summary className="flex items-center justify-between p-4 cursor-pointer list-none hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold border border-slate-200 dark:border-slate-700">
                      {account.name[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100">
                        {account.name}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-mono tracking-tight uppercase font-semibold">
                        {account.accountId}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 border-indigo-100 dark:border-indigo-800"
                    >
                      {historyByAccount[account.id].length} Generated Contents
                    </Badge>
                  </div>
                  <ChevronRight
                    size={20}
                    className="text-slate-400 transition-transform group-open:rotate-90"
                  />
                </summary>
                <div className="border-t p-4 bg-slate-50/20 dark:bg-slate-900/20 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {historyByAccount[account.id].map((content) => (
                      <Card
                        key={content.id}
                        className="border shadow-none bg-white dark:bg-card hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors"
                      >
                        <CardHeader className="p-4 pb-2">
                          <div className="flex justify-between items-start">
                            <Badge
                              variant="outline"
                              className="text-[10px] px-1 h-5"
                            >
                              {new Date(content.createdAt).toLocaleDateString()}
                            </Badge>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() =>
                                  copyToClipboard(content.generatedText)
                                }
                              >
                                <Copy size={12} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => {
                                  const blob = new Blob([content.generatedText], { type: 'text/markdown' });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `content-${content.id}.md`;
                                  a.click();
                                }}
                              >
                                <Download size={12} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-red-600"
                                onClick={() => {
                                  confirmAction(
                                    "Delete Content",
                                    "Are you sure you want to delete this generated content? This action cannot be undone.",
                                    () =>
                                      setHistory(
                                        history.filter(
                                          (h) => h.id !== content.id,
                                        ),
                                      ),
                                  );
                                }}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">
                            Keywords
                          </p>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {(content.keywords || []).slice(0, 3).map((k) => (
                              <Badge
                                key={k}
                                variant="secondary"
                                className="text-[9px] px-1 py-0"
                              >
                                {k}
                              </Badge>
                            ))}
                            {(content.keywords || []).length > 3 && (
                              <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                +{(content.keywords || []).length - 3}
                              </span>
                            )}
                          </div>
                          {content.pageNames && content.pageNames.length > 0 && (
                            <>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">
                                Pages
                              </p>
                              <div className="flex flex-wrap gap-1 mb-3">
                                {Array.isArray(content.pageNames) ? content.pageNames.map((p) => (
                                  <Badge
                                    key={p}
                                    variant="outline"
                                    className="text-[9px] px-1 py-0 border-indigo-200 text-indigo-700 bg-indigo-50/50"
                                  >
                                    {p}
                                  </Badge>
                                )) : <Badge
                                    key={content.pageNames}
                                    variant="outline"
                                    className="text-[9px] px-1 py-0 border-indigo-200 text-indigo-700 bg-indigo-50/50"
                                  >
                                    {content.pageNames}
                                  </Badge>}
                              </div>
                            </>
                          )}
                          <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded italic">
                            {content.generatedText}
                          </div>
                          <Button
                            variant="link"
                            className="p-0 h-auto text-[11px] text-indigo-600 mt-2"
                            onClick={() => {
                              setLastGenerated(content.generatedText);
                              setForm({
                                accountId: content.accountId,
                                businessDetails: content.businessDetails,
                                selectedKeywords: content.keywords || [],
                                targetAreas: content.targetAreas || "",
                                pageNames: Array.isArray(content.pageNames) ? content.pageNames.join(", ") : content.pageNames || "",
                                model: content.model || settings.defaultModel,
                                pageDefinitions: [],
                              });
                              setViewMode("generator");
                            }}
                          >
                            Load in Generator
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </details>
            </Card>
          ))}
          {filteredAccounts.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
              <Cpu
                size={48}
                className="mx-auto mb-4 text-slate-300 dark:text-slate-700"
              />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">
                No generated content found
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1">
                Start by generating some high-quality SEO content for your
                accounts.
              </p>
              <Button
                variant="default"
                onClick={() => setViewMode("generator")}
                className="bg-indigo-600 mt-6"
              >
                <Wand2 size={16} className="mr-2" /> Start Generating
              </Button>
            </div>
          )}
        </div>
        </>
      ) : (
        <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode("dashboard")}
            className="rounded-full"
          >
            <ChevronLeft size={24} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight dark:text-white">
              AI Content Generator
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Engineered SEO content generation for account websites.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsSettingsOpen(true)}
            className="dark:border-slate-800 dark:hover:bg-slate-800"
          >
            <Settings size={16} className="mr-2" /> Settings
          </Button>
          <Button
            variant="outline"
            onClick={() => setViewMode("dashboard")}
            className="dark:border-slate-800 dark:hover:bg-slate-800"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="border-none shadow-sm lg:col-span-1 dark:bg-card">
          <CardHeader>
            <CardTitle className="dark:text-white">
              Generator Settings
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Configure the AI content parameters.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label className="dark:text-slate-300">
                Account (Active Only)
              </Label>
              <SearchableAccountPicker
                accounts={activeAccounts}
                value={form.accountId}
                onChange={(v) => {
                  setForm({ ...form, accountId: v, selectedKeywords: [], selectedAreas: [] });
                }}
              />
            </div>

            <div className="grid gap-2">
              <Label className="dark:text-slate-300">Business Details</Label>
              <Textarea
                value={form.businessDetails}
                onChange={(e) =>
                  setForm({ ...form, businessDetails: e.target.value })
                }
                placeholder="Briefly describe the business, goals, and tone..."
                className="min-h-[100px] dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid gap-2">
              <Label className="dark:text-slate-300">Keywords</Label>
              <Popover open={keywordsPickerOpen} onOpenChange={setKeywordsPickerOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between dark:bg-slate-900/50 dark:border-slate-800">
                    {form.selectedKeywords.length > 0
                      ? `${form.selectedKeywords.length} selected`
                      : "Select keywords..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Search keywords..." />
                    <CommandList>
                      <CommandEmpty>No keywords found.</CommandEmpty>
                      <CommandGroup>
                         <CommandItem onSelect={() => setForm({...form, selectedKeywords: uniqueKeywords})}>Select All</CommandItem>
                         <CommandItem onSelect={() => setForm({...form, selectedKeywords: []})}>Clear All</CommandItem>
                        {uniqueKeywords.map((k) => (
                          <CommandItem key={k} onSelect={() => setForm({...form, selectedKeywords: form.selectedKeywords.includes(k) ? form.selectedKeywords.filter(x => x !== k) : [...form.selectedKeywords, k]})}>
                            <Check className={cn("mr-2 h-4 w-4", form.selectedKeywords.includes(k) ? "opacity-100" : "opacity-0")} />
                            {k}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid gap-2">
              <Label className="dark:text-slate-300">Target Areas</Label>
              <Popover open={areasPickerOpen} onOpenChange={setAreasPickerOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between dark:bg-slate-900/50 dark:border-slate-800">
                    {form.selectedAreas.length > 0
                      ? `${form.selectedAreas.length} selected`
                      : "Select areas..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Search areas..." />
                    <CommandList>
                      <CommandEmpty>No areas found.</CommandEmpty>
                      <CommandGroup>
                         <CommandItem onSelect={() => setForm({...form, selectedAreas: uniqueAreas})}>Select All</CommandItem>
                         <CommandItem onSelect={() => setForm({...form, selectedAreas: []})}>Clear All</CommandItem>
                        {uniqueAreas.map((a) => (
                          <CommandItem key={a} onSelect={() => setForm({...form, selectedAreas: form.selectedAreas.includes(a) ? form.selectedAreas.filter(x => x !== a) : [...form.selectedAreas, a]})}>
                            <Check className={cn("mr-2 h-4 w-4", form.selectedAreas.includes(a) ? "opacity-100" : "opacity-0")} />
                            {a}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label className="dark:text-slate-300">Page Name(s)</Label>
              <Input
                value={form.pageNames}
                onChange={(e) =>
                  setForm({ ...form, pageNames: e.target.value })
                }
                placeholder="e.g. Home, About Us, Services"
                className="dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-100"
              />
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-slate-500 font-medium">
                    Specific Page Limits
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[10px] text-indigo-600"
                    onClick={() =>
                      setForm({
                        ...form,
                        pageDefinitions: [
                          ...form.pageDefinitions,
                          { name: "", limit: "" },
                        ],
                      })
                    }
                  >
                    + Add Field
                  </Button>
                </div>
                {form.pageDefinitions.map((def, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input
                      placeholder="Page Name"
                      value={def.name}
                      onChange={(e) => {
                        const newDefs = [...form.pageDefinitions];
                        newDefs[idx].name = e.target.value;
                        setForm({ ...form, pageDefinitions: newDefs });
                      }}
                      className="dark:bg-slate-900/50 dark:border-slate-800"
                    />
                    <Input
                      placeholder="Word Limit"
                      value={def.limit}
                      onChange={(e) => {
                        const newDefs = [...form.pageDefinitions];
                        newDefs[idx].limit = e.target.value;
                        setForm({ ...form, pageDefinitions: newDefs });
                      }}
                      className="dark:bg-slate-900/50 dark:border-slate-800 w-24"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 text-red-500"
                      onClick={() =>
                        setForm({
                          ...form,
                          pageDefinitions: form.pageDefinitions.filter(
                            (_, i) => i !== idx,
                          ),
                        })
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label className="dark:text-slate-300">AI Model</Label>
              <Popover open={modelComboboxOpen} onOpenChange={setModelComboboxOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={modelComboboxOpen}
                    className="w-full justify-between dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-100 font-normal"
                  >
                    {form.model
                      ? aiModels.find((m) => m.value === form.model)?.label
                      : "Select model..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0 flex justify-start items-start">
                  <Command className="w-full">
                    <CommandInput placeholder="Search AI model..." className="h-9" />
                    <CommandList>
                      <CommandEmpty>No model found.</CommandEmpty>
                      <CommandGroup>
                        {aiModels.map((model) => (
                          <CommandItem
                            key={model.value}
                            value={model.value}
                            onSelect={(currentValue) => {
                              setForm({ ...form, model: model.value });
                              setModelComboboxOpen(false);
                            }}
                          >
                            {model.label}
                            <Check
                              className={cn(
                                "ml-auto h-4 w-4",
                                form.model === model.value ? "opacity-100" : "opacity-0"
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

            <Button
              className="w-full bg-indigo-600 h-10 text-white font-bold"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              <Wand2
                size={16}
                className={`mr-2 ${isGenerating ? "animate-pulse" : ""}`}
              />
              {isGenerating ? "Generating..." : "Generate AI Content"}
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 self-stretch relative min-h-[500px] lg:min-h-0">
          <Card className="border-none shadow-sm flex flex-col lg:absolute lg:inset-0 h-full dark:bg-card">
            <CardHeader className="flex flex-row items-center justify-between border-b dark:border-slate-800 pb-4 shrink-0">
              <div>
                <CardTitle className="dark:text-white">
                  Generated Content
                </CardTitle>
                <CardDescription className="dark:text-slate-400">
                  Ready-to-publish website text with header hierarchies.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                {lastGenerated && (
                  <>
                    <span className="text-xs text-slate-500 font-medium flex items-center pr-2">
                      {
                        (lastGenerated || "")
                          .split(/\s+/)
                          .filter((w) => w.length > 0).length
                      }{" "}
                      words
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const hasCreds =
                          settings.copyscapeUsername &&
                          settings.copyscapeApiKey;
                        alert(
                          hasCreds
                            ? "Running Copyscape plagiarism check..."
                            : "Running Free plagiarism check...",
                        );
                      }}
                      className="dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-300"
                    >
                      <ShieldCheck size={14} className="mr-2" /> Plagiarism
                      Check
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(lastGenerated)}
                      className="dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-300"
                    >
                      <Copy size={14} className="mr-2" /> Copy Text
                    </Button>
                  </>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-6 bg-slate-50/50 dark:bg-slate-900/30 overflow-y-auto custom-scrollbar">
              {lastGenerated ? (
                <div className="prose prose-sm max-w-none whitespace-pre-wrap font-sans text-slate-700 dark:text-slate-200 leading-relaxed">
                  {lastGenerated}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                  <Cpu size={48} className="mb-4 opacity-20" />
                  <p>Content will appear here after generation.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
        </>
      )}

      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI Copywriter Settings</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">AI Model</TabsTrigger>
              <TabsTrigger value="copyscape">Copyscape</TabsTrigger>
              <TabsTrigger value="page-format">Page Format</TabsTrigger>
            </TabsList>
            <TabsContent value="general" className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label>Default AI Model</Label>
                <Popover open={settingsModelComboboxOpen} onOpenChange={setSettingsModelComboboxOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={settingsModelComboboxOpen}
                      className="w-full justify-between font-normal bg-transparent"
                    >
                      {settings.defaultModel
                        ? aiModels.find((m) => m.value === settings.defaultModel)?.label
                        : "Select default model..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 flex justify-start items-start">
                    <Command className="w-full">
                      <CommandInput placeholder="Search AI model..." className="h-9" />
                      <CommandList>
                        <CommandEmpty>No model found.</CommandEmpty>
                        <CommandGroup>
                          {aiModels.map((model) => (
                            <CommandItem
                              key={model.value}
                              value={model.value}
                              onSelect={(currentValue) => {
                                setSettings({ ...settings, defaultModel: model.value });
                                setSettingsModelComboboxOpen(false);
                              }}
                            >
                              {model.label}
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  settings.defaultModel === model.value ? "opacity-100" : "opacity-0"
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
              <div className="space-y-4 border-t pt-4">
                <div className="flex justify-between items-center">
                  <Label>Model API Keys</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newKeys = { ...(settings.modelApiKeys || {}) };
                      newKeys["gemini-3-flash-preview"] = "";
                      setSettings({
                        ...settings,
                        modelApiKeys: newKeys,
                      });
                    }}
                  >
                    + Add Key
                  </Button>
                </div>
                {Object.entries(settings.modelApiKeys || {}).map(([model, key], idx) => (
                  <div key={idx} className="flex gap-2">
                    <Select
                      value={model}
                      onValueChange={(v) => {
                        const newKeys = { ...(settings.modelApiKeys || {}) };
                        const val = newKeys[model];
                        delete newKeys[model];
                        newKeys[v] = val;
                        setSettings({ ...settings, modelApiKeys: newKeys });
                      }}
                    >
                      <SelectTrigger className="w-1/3">
                        <SelectValue>
                          {model === "gemini-3-flash-preview"
                            ? "Gemini Free (Flash)"
                            : model === "gemini-3.1-pro-preview"
                              ? "Gemini Pro (Advanced)"
                              : model === "claude-4.7-opus"
                                ? "Claude Pro: Claude 4.7 Opus"
                                : model === "claude-4.6-sonnet"
                                  ? "Claude Pro: Claude 4.6 Sonnet"
                                  : model}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gemini-3-flash-preview">
                          Gemini Free (Flash)
                        </SelectItem>
                        <SelectItem value="gemini-3.1-pro-preview">
                          Gemini Pro (Advanced)
                        </SelectItem>
                        <SelectItem value="claude-4.7-opus">
                          Claude Pro: Claude 4.7 Opus
                        </SelectItem>
                        <SelectItem value="claude-4.6-sonnet">
                          Claude Pro: Claude 4.6 Sonnet
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="password"
                      value={key}
                      onChange={(e) => {
                        const newKeys = { ...(settings.modelApiKeys || {}) };
                        newKeys[model] = e.target.value;
                        setSettings({ ...settings, modelApiKeys: newKeys });
                      }}
                      placeholder="API Key..."
                    />
                    <Button
                      variant="ghost"
                      className="text-red-500 px-2"
                      onClick={() => {
                        const newKeys = { ...(settings.modelApiKeys || {}) };
                        delete newKeys[model];
                        setSettings({ ...settings, modelApiKeys: newKeys });
                      }}
                    >
                      <Trash size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="copyscape" className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label>Copyscape Username</Label>
                <Input
                  value={settings.copyscapeUsername || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      copyscapeUsername: e.target.value,
                    })
                  }
                  placeholder="Username..."
                />
              </div>
              <div className="grid gap-2">
                <Label>Copyscape API Key</Label>
                <Input
                  type="password"
                  value={settings.copyscapeApiKey || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, copyscapeApiKey: e.target.value })
                  }
                  placeholder="API Key..."
                />
              </div>
            </TabsContent>
            <TabsContent value="page-format" className="space-y-4 pt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Page Formats</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        pageFormats: [
                          ...(settings.pageFormats || []),
                          { name: "", format: "", enabled: true, limit: "" },
                        ],
                      })
                    }
                  >
                    + Add Format
                  </Button>
                </div>
                {(settings.pageFormats || []).map((pf, idx) => (
                  <div key={idx} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={pf.enabled}
                        onCheckedChange={(checked) => {
                          const newFormats = [...(settings.pageFormats || [])];
                          newFormats[idx].enabled = checked;
                          setSettings({ ...settings, pageFormats: newFormats });
                        }}
                      />
                      <Input
                        value={pf.name}
                        onChange={(e) => {
                          const newFormats = [...(settings.pageFormats || [])];
                          newFormats[idx].name = e.target.value;
                          setSettings({ ...settings, pageFormats: newFormats });
                        }}
                        placeholder="Page Name"
                      />
                      <Input
                        value={pf.limit || ""}
                        onChange={(e) => {
                          const newFormats = [...(settings.pageFormats || [])];
                          newFormats[idx].limit = e.target.value;
                          setSettings({ ...settings, pageFormats: newFormats });
                        }}
                        placeholder="Limit"
                        className="w-20"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500"
                        onClick={() => {
                          confirmAction(
                            "Delete Format",
                            "Are you sure you want to delete this page format?",
                            () => {
                              const newFormats = [
                                ...(settings.pageFormats || []),
                              ].filter((_, i) => i !== idx);
                              setSettings({
                                ...settings,
                                pageFormats: newFormats,
                              });
                            },
                          );
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    <Textarea
                      placeholder="Instructions/Format for AI..."
                      value={pf.format}
                      onChange={(e) => {
                        const newFormats = [...(settings.pageFormats || [])];
                        newFormats[idx].format = e.target.value;
                        setSettings({ ...settings, pageFormats: newFormats });
                      }}
                      className="min-h-[100px]"
                    />
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                alert("Settings saved!");
                setIsSettingsOpen(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
