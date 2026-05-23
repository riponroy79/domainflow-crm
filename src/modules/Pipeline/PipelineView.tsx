import React, { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "@/services/apiService";
import {
  Plus,
  Search,
  MoreVertical,
  MoreHorizontal,
  Edit,
  Trash2,
  MessageSquare,
  ArrowRightLeft,
  Check,
  ChevronsUpDown,
  Settings,
  XCircle,
  Download,
  ArrowUpDown,
  Calendar,
  List,
  LayoutGrid,
  Trash,
} from "lucide-react";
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
import { Deal, User, DealStage, BrandingSettings, Account, Workflow } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn, getCurrencySymbol } from "@/lib/utils";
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

interface PipelineViewProps {
  deals: Deal[];
  setDeals: (deals: Deal[]) => void;
  currentUser: User | null;
  users: User[];
  onAddDeal: () => void;
  onEditDeal: (deal: Deal) => void;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
  branding: BrandingSettings;
  accounts: Account[];
  workflows: Workflow[];
  availableServices: string[];
  onConvertToOrder: (
    deal: Deal,
    orderData: {
      orderDate: string;
      orderType: "New Order" | "Renewal Order";
      services: string[];
      workflowId?: string;
    },
  ) => Promise<void>;
  onMarkLost: (deal: Deal) => void;
  pipelineSettings: any;
  setPipelineSettings: (val: any) => void;
  hasPermission?: (perm: string) => boolean;
}

export function PipelineView({
  deals: propDeals,
  setDeals,
  currentUser,
  users: propUsers,
  onAddDeal,
  onEditDeal,
  confirmAction,
  showToast,
  branding,
  accounts,
  workflows,
  availableServices,
  onConvertToOrder,
  onMarkLost,
  pipelineSettings,
  setPipelineSettings,
  hasPermission,
}: PipelineViewProps) {
  const queryClient = useQueryClient();

  const checkPerm = (perm: string): boolean => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermission) return hasPermission(perm);
    return true; // Fallback
  };
  const { data: deals = [] } = useQuery({
    queryKey: ["deals"],
    queryFn: () => ApiService.get<Deal>("deals"),
    initialData: propDeals,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: () => ApiService.get<User>("users"),
    initialData: propUsers,
  });

  const updateDealMutation = useMutation({
    mutationFn: (deal: Deal) => ApiService.post("deals", deal),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["deals"] }),
  });

  const deleteDealMutation = useMutation({
    mutationFn: (id: string) => ApiService.delete("deals", id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["deals"] }),
  });

  const [stages, setStages] = useState<DealStage[]>(pipelineSettings?.stages || ["Lead", "Discovery", "Proposal", "Negotiation", "Closed Won", "Closed Lost"]);

  useEffect(() => {
    if (pipelineSettings?.stages) {
      setStages(pipelineSettings.stages);
    }
  }, [pipelineSettings?.stages]);

  const updateSettingsMutation = useMutation({
    mutationFn: (newVal: any) => ApiService.post("settings", { id: "pipeline_settings", value: newVal }),
    onSuccess: (data: any, variables: any) => {
      setPipelineSettings(variables);
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const [isAddingStage, setIsAddingStage] = useState(false);
  const [isEditingStage, setIsEditingStage] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [editingStage, setEditingStage] = useState<DealStage | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [filterValue, setFilterValue] = useState("");
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [dealToConvert, setDealToConvert] = useState<Deal | null>(null);
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"pipeline" | "converted" | "lost">("pipeline");
  const [convertedSearch, setConvertedSearch] = useState("");
  const [convertedSalesPersonFilter, setConvertedSalesPersonFilter] = useState<string>("all");
  const [convertedSortBy, setConvertedSortBy] = useState<"title" | "value" | "createdAt" | "companyName">("createdAt");
  const [convertedSortOrder, setConvertedSortOrder] = useState<"asc" | "desc">("desc");

  const [lostSearch, setLostSearch] = useState("");
  const [lostSortBy, setLostSortBy] = useState<"title" | "value" | "lostAt">("lostAt");
  const [lostSortOrder, setLostSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (!selectedDeal) {
      setIsCommenting(false);
      setCommentText("");
    }
  }, [selectedDeal]);

  const handleAddComment = async () => {
    if (!commentText.trim() || !selectedDeal) return;
    const newComment = {
      id: Date.now().toString(),
      text: commentText,
      user: currentUser?.name || "Unknown User",
      timestamp: new Date().toLocaleString(),
    };
    const updatedDeal = {
      ...selectedDeal,
      comments: [...(selectedDeal.comments || []), newComment],
    };

    updateDealMutation.mutate(updatedDeal, {
      onSuccess: () => {
        setSelectedDeal(updatedDeal);
        setCommentText("");
        setIsCommenting(false);
      },
      onError: () => showToast("Failed to add comment", "error"),
    });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const addStage = () => {
    if (newStageName && !stages.includes(newStageName)) {
      setStages([...stages, newStageName]);
      setNewStageName("");
      setIsAddingStage(false);
      showToast(`Stage "${newStageName}" added`);
    }
  };

  const handleEditStage = () => {
    if (newStageName && editingStage && !stages.includes(newStageName)) {
      confirmAction(
        "Edit Stage",
        `Are you sure you want to rename "${editingStage}" to "${newStageName}"?`,
        () => {
          setStages(stages.map((s) => (s === editingStage ? newStageName : s)));
          setNewStageName("");
          setEditingStage(null);
          setIsEditingStage(false);
          showToast("Stage renamed successfully");
        },
      );
    }
  };

  const removeStage = (stage: DealStage) => {
    confirmAction(
      "Remove Stage",
      `Are you sure you want to remove the stage "${stage}"? All deals in this stage will be hidden.`,
      () => {
        setStages(stages.filter((s) => s !== stage));
        showToast(`Stage "${stage}" removed`);
      },
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    if (active.id !== over.id && stages.includes(active.id as string)) {
      const oldIndex = stages.indexOf(active.id as string);
      const newIndex = stages.indexOf(over.id as string);
      setStages(arrayMove(stages, oldIndex, newIndex));
      showToast("Stages reordered");
      return;
    }

    const activeDealId = active.id as string;
    const overId = over.id as string;

    if (activeDealId === overId) return;

    const deal = deals.find((d) => d.id === activeDealId);
    if (!deal) return;

    let overStage: string | undefined;

    if (stages.includes(overId as any)) {
      overStage = overId;
    } else {
      const targetDeal = deals.find((d) => d.id === overId);
      if (targetDeal) {
        overStage = targetDeal.stage;
      }
    }

    if (overStage && deal.stage !== overStage) {
      if (overStage === (pipelineSettings?.lostStage ?? "Closed Lost")) {
        onMarkLost(deal);
        return;
      }
      confirmAction(
        "Move Deal",
        `Are you sure you want to move "${deal.title}" to "${overStage}"?`,
        async () => {
          const updatedDeal = {
            ...deal,
            stage: overStage!,
            activities: [
              ...(deal.activities || []),
              {
                id: Math.random().toString(36).substr(2, 9),
                action: `Moved to ${overStage}`,
                user: currentUser?.name || "Unknown User",
                timestamp: new Date().toLocaleString(),
              },
            ],
          };
          try {
            await ApiService.post("deals", updatedDeal);
            setDeals(
              deals.map((d) => (d.id === activeDealId ? updatedDeal : d)),
            );
            showToast(`Moved "${deal.title}" to ${overStage}`);
          } catch (e) {
            showToast("Failed to move deal", "error");
          }
        },
      );
    }
  };

  const activeDeals = deals.filter((d) => !d.isConverted && d.status !== 'Lost');
  const filteredDeals = activeDeals.filter((d) =>
    d.title.toLowerCase().includes(filterValue.toLowerCase()),
  );

  const convertedDeals = deals.filter((d) => (!!d.isConverted || d.status === 'Converted') && d.status !== 'Lost');

  const lostDeals = deals.filter((d) => d.status === 'Lost' && !d.isConverted);
  const filteredLostDeals = lostDeals.filter(d => {
    const matchSearch = d.title.toLowerCase().includes(lostSearch.toLowerCase()) ||
      (d.companyName || "").toLowerCase().includes(lostSearch.toLowerCase()) ||
      (d.contactName || "").toLowerCase().includes(lostSearch.toLowerCase());
    return matchSearch;
  }).sort((a, b) => {
    let comp = 0;
    if (lostSortBy === 'title') comp = a.title.localeCompare(b.title);
    else if (lostSortBy === 'value') comp = a.value - b.value;
    else comp = new Date(a.lostAt || 0).getTime() - new Date(b.lostAt || 0).getTime();
    return lostSortOrder === 'asc' ? comp : -comp;
  });

  const filteredConvertedDeals = convertedDeals
    .filter((d) => {
      const accountName = d.accountId
        ? accounts?.find((a) => a.id === d.accountId)?.name || ""
        : "";
      const matchSearch =
        d.title.toLowerCase().includes(convertedSearch.toLowerCase()) ||
        (d.companyName || "").toLowerCase().includes(convertedSearch.toLowerCase()) ||
        accountName.toLowerCase().includes(convertedSearch.toLowerCase()) ||
        (d.contactName || "").toLowerCase().includes(convertedSearch.toLowerCase());

      const matchSalesPerson =
        convertedSalesPersonFilter === "all" ||
        d.salesPersonId === convertedSalesPersonFilter;

      return matchSearch && matchSalesPerson;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (convertedSortBy === "title") {
        comparison = a.title.localeCompare(b.title);
      } else if (convertedSortBy === "value") {
        comparison = a.value - b.value;
      } else if (convertedSortBy === "createdAt") {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (convertedSortBy === "companyName") {
        const aCompany = a.accountId 
          ? accounts?.find((acc) => acc.id === a.accountId)?.name || "" 
          : a.companyName || "";
        const bCompany = b.accountId 
          ? accounts?.find((acc) => acc.id === b.accountId)?.name || "" 
          : b.companyName || "";
        comparison = aCompany.localeCompare(bCompany);
      }
      return convertedSortOrder === "asc" ? comparison : -comparison;
    });

  const handleExportCSV = () => {
    const headers = ["ID", "Title", "Value", "Company", "Contact Name", "Contact Email", "Sales Person", "Created Date"];
    const rows = filteredConvertedDeals.map((d) => {
      const salesPersonName = d.salesPersonId
        ? users.find((u) => u.id === d.salesPersonId)?.name || "Unknown"
        : "Unassigned";
      const accountName = d.accountId
        ? accounts?.find((a) => a.id === d.accountId)?.name || ""
        : "";
      const displayCompany = accountName || d.companyName || "—";
      return [
        d.id,
        `"${d.title.replace(/"/g, '""')}"`,
        d.value,
        `"${displayCompany.replace(/"/g, '""')}"`,
        `"${(d.contactName || "—").replace(/"/g, '""')}"`,
        `"${(d.contactEmail || "—").replace(/"/g, '""')}"`,
        `"${salesPersonName.replace(/"/g, '""')}"`,
        d.createdAt,
      ];
    });

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `converted_deals_export_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (selectedDeal) {
      const updated = deals.find((d) => d.id === selectedDeal.id);
      if (updated && updated !== selectedDeal) {
        setSelectedDeal(updated);
      } else if (!updated) {
        setSelectedDeal(null);
      }
    }
  }, [deals, selectedDeal]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-slate-500 mt-1">
            Manage and track your deals through the sales cycle.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "pipeline" ? (
            <>
              {checkPerm("pipeline:edit") && (
                <Button variant="outline" onClick={() => setIsSettingsOpen(true)} id="pipeline-settings-btn">
                  <Settings size={16} className="mr-2" /> Settings
                </Button>
              )}
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <Input
                  placeholder="Filter deals..."
                  className="pl-9 w-48 md:w-64"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  id="search-pipeline-input"
                />
              </div>
              {checkPerm("pipeline:create") && (
                <Button
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  onClick={onAddDeal}
                  id="add-deal-btn"
                >
                  <Plus size={16} className="mr-2" /> Add Deal
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-medium"
                onClick={handleExportCSV}
                id="export-deals-btn"
              >
                <Download size={16} className="mr-2" /> Export to CSV
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="border-b border-slate-200">
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="w-full">
          <TabsList className="bg-slate-100 p-0.5 h-11 rounded-lg border border-slate-200">
            <TabsTrigger
              value="pipeline"
              className="px-5 py-2 text-sm font-semibold rounded-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600"
              id="tab-pipeline-board"
            >
              <LayoutGrid size={15} className="mr-2 inline" />
              Pipeline Board
            </TabsTrigger>
            <TabsTrigger
              value="converted"
              className="px-5 py-2 text-sm font-semibold rounded-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600"
              id="tab-convert-to-order"
            >
              <List size={15} className="mr-2 inline text-emerald-500 font-extrabold" />
              Convert to Order
            </TabsTrigger>
            <TabsTrigger
              value="lost"
              className="px-5 py-2 text-sm font-semibold rounded-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600"
              id="tab-lost-deals"
            >
              <XCircle size={15} className="mr-2 inline text-red-500 font-extrabold" />
              Lost Deals
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Dialog open={isAddingStage} onOpenChange={setIsAddingStage}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Pipeline Stage</DialogTitle>
            <DialogDescription>
              Create a new layer for your sales process.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Stage Name</Label>
            <Input
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="e.g., Qualification"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingStage(false)}>
              Cancel
            </Button>
            <Button className="bg-indigo-600" onClick={addStage}>
              Add Stage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditingStage} onOpenChange={setIsEditingStage}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Edit Pipeline Stage</DialogTitle>
            <DialogDescription>
              Rename the stage "{editingStage}".
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>New Stage Name</Label>
            <Input
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder={editingStage || ""}
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingStage(false)}>
              Cancel
            </Button>
            <Button className="bg-indigo-600" onClick={handleEditStage}>
              Update Stage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {activeTab === "pipeline" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-6 min-h-[600px]">
            <SortableContext
              items={stages}
              strategy={verticalListSortingStrategy}
            >
              {stages.map((stage) => (
                <PipelineStage
                  key={stage}
                  stage={stage}
                  filteredDeals={filteredDeals}
                  users={users}
                  accounts={accounts}
                  onAddDeal={onAddDeal}
                  onEditDeal={onEditDeal}
                  onDeleteDeal={async (id: string) => {
                    deleteDealMutation.mutate(id, {
                      onError: () => showToast("Failed to delete deal", "error"),
                    });
                  }}
                  setEditingStage={setEditingStage}
                  setNewStageName={setNewStageName}
                  setIsEditingStage={setIsEditingStage}
                  removeStage={removeStage}
                  setSelectedDeal={setSelectedDeal}
                  confirmAction={confirmAction}
                  showToast={showToast}
                  branding={branding}
                  checkPerm={checkPerm}
                  pipelineSettings={pipelineSettings}
                  onStartConvert={(deal: Deal) => {
                    if (!deal.accountId) {
                      showToast(
                        "Deal must be linked with an Account to convert to an Order. Please edit the deal to link an account.",
                        "error",
                      );
                      return;
                    }
                    setDealToConvert(deal);
                    setIsConvertDialogOpen(true);
                  }}
                />
              ))}
            </SortableContext>
          </div>
        </DndContext>
      ) : activeTab === "converted" ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row flex-1 w-full md:w-auto items-stretch md:items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input
                  placeholder="Search converted deals..."
                  className="pl-9 h-10 w-full bg-white text-slate-700"
                  value={convertedSearch}
                  onChange={(e) => setConvertedSearch(e.target.value)}
                />
              </div>
              
              <div className="w-56">
                <Select
                  value={convertedSalesPersonFilter}
                  onValueChange={setConvertedSalesPersonFilter}
                >
                  <SelectTrigger className="bg-white h-10 border-slate-200 text-slate-700">
                    <SelectValue placeholder="All Sales People" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sales People</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Sort By</span>
              <Select
                value={convertedSortBy}
                onValueChange={(val) => setConvertedSortBy(val as any)}
              >
                <SelectTrigger className="bg-white h-10 w-44 border-slate-200 text-slate-700">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Date Created</SelectItem>
                  <SelectItem value="title">Deal Title</SelectItem>
                  <SelectItem value="value">Deal Value</SelectItem>
                  <SelectItem value="companyName">Company Name</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 text-slate-700 bg-white"
                onClick={() => setConvertedSortOrder(prev => prev === "asc" ? "desc" : "asc")}
              >
                <ArrowUpDown size={15} />
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-transparent dark:border-slate-800">
                  <TableHead className="font-bold py-3.5 text-slate-700">Deal Title</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Company</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Contact Person</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Sales Person</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Created Date</TableHead>
                  <TableHead className="font-bold py-3.5 text-right text-slate-700">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredConvertedDeals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-44 text-center text-slate-400 italic">
                      No converted deals found matching the search criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredConvertedDeals.map((deal) => {
                    const salesPerson = deal.salesPersonId
                      ? users.find((u) => u.id === deal.salesPersonId)
                      : null;
                    return (
                      <TableRow
                        key={deal.id}
                        className="cursor-pointer hover:bg-slate-50 border-slate-100 transition-colors"
                        onClick={() => setSelectedDeal(deal)}
                      >
                        <TableCell className="font-semibold text-slate-900 py-4 max-w-[220px] truncate">
                          {deal.title}
                        </TableCell>
                        <TableCell className="text-slate-600 font-medium py-4">
                          {deal.accountId 
                            ? (accounts?.find((a) => a.id === deal.accountId || a.accountId === deal.accountId)?.name || deal.companyName || "—") 
                            : deal.companyName || "—"}
                        </TableCell>
                        <TableCell className="text-slate-600 py-4">
                          <div>{deal.contactName || "—"}</div>
                          {deal.contactEmail && (
                            <div className="text-xs text-slate-400">{deal.contactEmail}</div>
                          )}
                        </TableCell>
                        <TableCell className="py-4">
                          {salesPerson ? (
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-[10px] uppercase">
                                {salesPerson.name.charAt(0)}
                              </div>
                              <span className="text-sm text-slate-700 font-medium">{salesPerson.name}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">Unassigned</span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-500 py-4 font-mono text-xs">
                          {new Date(deal.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </TableCell>
                        <TableCell className="text-right py-4 font-bold text-slate-900">
                          {getCurrencySymbol(
                            branding?.defaultCurrency || "GBP",
                            branding?.currencySymbol,
                          )}
                          {deal.value.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium font-sans">
              Showing <span className="font-bold text-slate-700">{filteredConvertedDeals.length}</span> of{" "}
              <span className="font-bold text-slate-700">{convertedDeals.length}</span> converted deals
            </p>
            <p className="text-sm font-bold text-slate-700 font-sans">
              Total Value:{" "}
              <span className="text-indigo-600 text-base font-black">
                {getCurrencySymbol(
                  branding?.defaultCurrency || "GBP",
                  branding?.currencySymbol,
                )}
                {filteredConvertedDeals.reduce((sum, d) => sum + d.value, 0).toLocaleString()}
              </span>
            </p>
          </div>
        </div>
      ) : null}

      {selectedDeal && (
        <Dialog
          open={!!selectedDeal}
          onOpenChange={() => setSelectedDeal(null)}
        >
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{selectedDeal.title}</DialogTitle>
              <DialogDescription>Deal Details & History</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-500">Value</Label>
                  <p className="text-lg font-bold text-indigo-600">
                    {getCurrencySymbol(
                      branding?.defaultCurrency || "GBP",
                      branding?.currencySymbol,
                    )}
                    {selectedDeal.value.toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">Stage</Label>
                  <Badge variant="secondary" className="mt-1">
                    {selectedDeal.stage}
                  </Badge>
                </div>
              </div>

              {selectedDeal.companyName && (
                <div>
                  <Label className="text-xs text-slate-500">Company</Label>
                  <p className="text-sm font-medium">
                    {selectedDeal.companyName}
                  </p>
                </div>
              )}

              {selectedDeal.accountId && (
                <div>
                  <Label className="text-xs text-slate-500">Linked Account</Label>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {accounts?.find((a: any) => a.id === selectedDeal.accountId || a.accountId === selectedDeal.accountId)?.name || "Unknown Account"}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-500">
                    Contact Person Name
                  </Label>
                  <p className="text-sm">{selectedDeal.contactName || "—"}</p>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">
                    Contact Email
                  </Label>
                  <p className="text-sm">
                    {selectedDeal.contactEmail ? (
                      <a
                        href={`mailto:${selectedDeal.contactEmail}`}
                        className="text-indigo-600 hover:underline"
                      >
                        {selectedDeal.contactEmail}
                      </a>
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">
                    Contact Phone Number
                  </Label>
                  <p className="text-sm">{selectedDeal.contactPhone || "—"}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-500">Created At</Label>
                  <p className="text-sm">{selectedDeal.createdAt}</p>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">Sales Person</Label>
                  <p className="text-sm">
                    {selectedDeal.salesPersonId
                      ? `${users?.find((u) => u.id === selectedDeal.salesPersonId)?.name || "Unknown"} (${users?.find((u) => u.id === selectedDeal.salesPersonId)?.email || "No email"})`
                      : "Unassigned"}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">Comments</h4>
                </div>
                <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 mb-4">
                  {(selectedDeal.comments || []).length > 0 ? (
                    [...(selectedDeal.comments || [])].map((comment) => (
                      <div
                        key={comment.id}
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-sm"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-indigo-700 dark:text-indigo-400">
                            {comment.user}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {comment.timestamp}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">
                          {comment.text}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex gap-3 text-sm italic text-slate-400">
                      No comments yet.
                    </div>
                  )}
                </div>

                {isCommenting && (
                  <div className="flex gap-2 mb-4">
                    <Textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Type your comment..."
                      className="min-h-[60px]"
                    />
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={handleAddComment}
                        className="bg-indigo-600 hover:bg-indigo-700 h-8"
                      >
                        Post
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8"
                        onClick={() => setIsCommenting(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Activity History</h4>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                  {(selectedDeal.activities || []).length > 0 ? (
                    [...(selectedDeal.activities || [])]
                      .reverse()
                      .map((activity) => (
                        <div key={activity.id} className="flex gap-3 text-sm">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                          <div>
                            <p className="font-medium whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                              {activity.action}
                            </p>
                            <p className="text-xs text-slate-500">
                              By {activity.user} • {activity.timestamp}
                            </p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="flex gap-3 text-sm italic text-slate-400">
                      No activity recorded.
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter className="flex-row sm:justify-between items-center sm:space-x-0 w-full mt-2">
              <div className="flex-1">
                {!selectedDeal.isConverted && (
                  <Button
                    variant="outline"
                    className="text-indigo-600 hover:bg-indigo-50 border-indigo-200 font-medium h-9"
                    onClick={() => setIsCommenting(!isCommenting)}
                  >
                    <MessageSquare size={16} className="mr-2" />
                    <span className="hidden sm:inline">Add Comment</span>
                    <span className="sm:hidden">Comment</span>
                  </Button>
                )}
              </div>
              <div className="flex gap-2 justify-end items-center">
                {!!selectedDeal.isConverted ? (
                  <>
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-none font-semibold text-xs px-3 py-1.5 mr-2 flex items-center gap-1.5 select-none animate-pulse">
                      <ArrowRightLeft size={13} /> Converted to Order
                    </Badge>
                    <Button
                      variant="outline"
                      className="h-9 font-medium"
                      onClick={() => setSelectedDeal(null)}
                    >
                      Close View
                    </Button>
                  </>
                ) : (
                  <>
                    {selectedDeal.stage === (pipelineSettings?.wonStage ?? "Closed Won") && (
                      <Button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium h-9"
                        onClick={() => {
                          if (!selectedDeal.accountId) {
                            showToast(
                              "Deal must be linked with an Account to convert to an Order. Please edit the deal to link an account.",
                              "error",
                            );
                            return;
                          }
                          if (!selectedDeal.salesPersonId) {
                            showToast(
                              "Sales Person Name is mandatory to convert a deal to an Order. Please edit the deal to assign a sales person.",
                              "error",
                            );
                            return;
                          }
                          setDealToConvert(selectedDeal);
                          setIsConvertDialogOpen(true);
                          setSelectedDeal(null);
                        }}
                      >
                        <ArrowRightLeft size={16} className="mr-2" />
                        Convert to Order
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="h-9"
                      onClick={() => setSelectedDeal(null)}
                    >
                      Close
                    </Button>
                    <Button
                      className="bg-indigo-600 hover:bg-indigo-700 h-9"
                      onClick={() => {
                        if (selectedDeal) {
                          onEditDeal(selectedDeal);
                          setSelectedDeal(null);
                        }
                      }}
                    >
                      Edit Deal
                    </Button>
                  </>
                )}
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <ConvertDealToOrderDialog
        isOpen={isConvertDialogOpen}
        onClose={() => {
          setIsConvertDialogOpen(false);
          setDealToConvert(null);
        }}
        deal={dealToConvert}
        workflows={workflows}
        availableServices={availableServices}
        onConfirm={async (orderData) => {
          if (dealToConvert) {
            await onConvertToOrder(dealToConvert, orderData);
          }
        }}
        branding={branding}
      />

      {activeTab === "lost" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mt-6">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row flex-1 w-full md:w-auto items-stretch md:items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input
                  placeholder="Search lost deals..."
                  className="pl-9 h-10 w-full bg-white text-slate-700 font-medium"
                  value={lostSearch}
                  onChange={(e) => setLostSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Sort By</span>
              <Select
                value={lostSortBy}
                onValueChange={(val) => setLostSortBy(val as any)}
              >
                <SelectTrigger className="bg-white h-10 w-44 border-slate-200 text-slate-700">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lostAt">Date Lost</SelectItem>
                  <SelectItem value="title">Deal Title</SelectItem>
                  <SelectItem value="value">Deal Value</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 text-slate-700 bg-white"
                onClick={() => setLostSortOrder(prev => prev === "asc" ? "desc" : "asc")}
              >
                <ArrowUpDown size={15} />
              </Button>
              <Button
                  variant="outline"
                  className="h-10 border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-medium"
                  onClick={() => {
                      const headers = ["ID", "Title", "Value", "Company", "Contact Person", "Lost Reason", "Lost Date"];
                      const rows = filteredLostDeals.map((d) => [
                          d.id,
                          `"${d.title.replace(/"/g, '""')}"`,
                          d.value,
                          `"${(d.companyName || "—").replace(/"/g, '""')}"`,
                          `"${(d.contactName || "—").replace(/"/g, '""')}"`,
                          `"${(d.lostReason || "—").replace(/"/g, '""')}"`,
                          d.lostAt || "—",
                      ]);
                      const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
                      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.setAttribute("href", url);
                      link.setAttribute("download", `lost_deals_export_${new Date().toISOString().split("T")[0]}.csv`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                  }}
              >
                  <Download size={16} className="mr-2" /> Export
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-transparent dark:border-slate-800">
                  <TableHead className="font-bold py-3.5 text-slate-700">Deal Title</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Company</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Contact Person</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Lost Reason</TableHead>
                  <TableHead className="font-bold py-3.5 text-slate-700">Lost Date</TableHead>
                  <TableHead className="font-bold py-3.5 text-right text-slate-700">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLostDeals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-44 text-center text-slate-400 italic">
                      No lost deals found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLostDeals.map((deal) => (
                    <TableRow
                      key={deal.id}
                      className="cursor-pointer hover:bg-slate-50 border-slate-100 transition-colors"
                      onClick={() => setSelectedDeal(deal)}
                    >
                      <TableCell className="font-semibold text-slate-900 py-4 max-w-[220px] truncate">
                        {deal.title}
                      </TableCell>
                      <TableCell className="text-slate-600 font-medium py-4">
                        {deal.companyName || "—"}
                      </TableCell>
                      <TableCell className="text-slate-600 py-4">
                        {deal.contactName || "—"}
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                          {deal.lostReason || "Unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500 py-4 font-mono text-xs">
                        {deal.lostAt ? new Date(deal.lostAt).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell className="text-right py-4 font-bold text-slate-900">
                        {getCurrencySymbol(
                          branding?.defaultCurrency || "GBP",
                          branding?.currencySymbol,
                        )}
                        {deal.value.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <PipelineSettingsDialog
         isOpen={isSettingsOpen}
         onClose={() => setIsSettingsOpen(false)}
         settings={pipelineSettings}
         onSave={async (newSettings: any) => {
            await updateSettingsMutation.mutateAsync(newSettings);
            showToast("Pipeline settings updated successfully");
         }}
         confirmAction={confirmAction}
      />
    </div>
  );
}


function SortableStageRow({
  stage,
  editingStage,
  editText,
  setEditText,
  setEditingStage,
  localSettings,
  setLocalSettings,
  confirmAction,
}: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stage });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded group gap-2"
    >
      {/* Drag handle */}
      <div {...attributes} {...listeners} className="cursor-grab p-1 text-slate-400 hover:text-slate-600">
        <ArrowUpDown size={14} />
      </div>

      {editingStage === stage ? (
        <div className="flex gap-2 flex-1">
          <Input
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            autoFocus
            className="h-8"
          />
          <Button
            size="sm"
            className="h-8 shadow-sm"
            onClick={() => {
              if (editText && editText.trim() !== stage) {
                confirmAction("Save Stage Name", `Are you sure you want to rename "${stage}" to "${editText.trim()}"?`, () => {
                  setLocalSettings({
                    ...localSettings,
                    stages: localSettings.stages.map((s: string) => (s === stage ? editText.trim() : s)),
                    wonStage: localSettings.wonStage === stage ? editText.trim() : localSettings.wonStage,
                    lostStage: localSettings.lostStage === stage ? editText.trim() : localSettings.lostStage,
                  });
                  setEditingStage(null);
                });
              } else {
                setEditingStage(null);
              }
            }}
          >
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8"
            onClick={() => setEditingStage(null)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <span className="text-sm font-medium flex-1 select-none">{stage}</span>
      )}

      {editingStage !== stage && (
        <>
          <input
            type="radio"
            name="won"
            checked={localSettings.wonStage === stage}
            onChange={() => setLocalSettings({
              ...localSettings,
              wonStage: stage,
              lostStage: localSettings.lostStage === stage ? "" : localSettings.lostStage
            })}
            className="h-4 w-4 cursor-pointer accent-emerald-600"
            title="Set as WON stage"
          />
          <input
            type="radio"
            name="lost"
            checked={localSettings.lostStage === stage}
            onChange={() => setLocalSettings({
              ...localSettings,
              lostStage: stage,
              wonStage: localSettings.wonStage === stage ? "" : localSettings.wonStage
            })}
            className="h-4 w-4 cursor-pointer accent-red-600"
            title="Set as Lost stage"
          />
          
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700"
              onClick={() => {
                confirmAction("Edit Stage", `Are you sure you want to edit stage "${stage}"? This will allow you to rename the stage.`, () => {
                  setEditingStage(stage);
                  setEditText(stage);
                });
              }}
            >
              <Edit size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-red-500 hover:bg-red-50 dark:hover:bg-slate-700"
              onClick={() => {
                confirmAction("Delete Stage", `Are you sure you want to delete stage "${stage}"?`, () => {
                  setLocalSettings({
                    ...localSettings,
                    stages: localSettings.stages.filter((s: string) => s !== stage),
                    wonStage: localSettings.wonStage === stage ? "" : localSettings.wonStage,
                    lostStage: localSettings.lostStage === stage ? "" : localSettings.lostStage,
                  });
                });
              }}
            >
              <Trash size={14} />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}


function PipelineSettingsDialog({ isOpen, onClose, settings, onSave, confirmAction }: any) {
  const [activeTab, setActiveTabTab] = useState("stages");
  const [localSettings, setLocalSettings] = useState({
      ...settings,
      wonStage: settings.wonStage || "",
      lostStage: settings.lostStage || ""
  });
  const [newStage, setNewStage] = useState("");
  const [newReason, setNewReason] = useState("");
  const [editingStage, setEditingStage] = useState<string | null>(null);
  const [editingReason, setEditingReason] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localSettings.stages.indexOf(active.id as string);
      const newIndex = localSettings.stages.indexOf(over.id as string);
      if (oldIndex !== -1 && newIndex !== -1) {
        setLocalSettings({
          ...localSettings,
          stages: arrayMove(localSettings.stages, oldIndex, newIndex),
        });
      }
    }
  };

  useEffect(() => {
      setLocalSettings({
          ...settings,
          wonStage: settings.wonStage || "",
          lostStage: settings.lostStage || ""
      });
  }, [settings, isOpen]);

  const handleSave = () => {
      onSave(localSettings);
      onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Pipeline Settings</DialogTitle>
        </DialogHeader>
        <Tabs value={activeTab} onValueChange={setActiveTabTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="stages">Stages</TabsTrigger>
            <TabsTrigger value="reasons">Lost Reasons</TabsTrigger>
          </TabsList>
          
          <TabsContent value="stages" className="space-y-4 pt-4">
             <div className="flex gap-2">
                <Input 
                  placeholder="Add new stage..." 
                  value={newStage} 
                  onChange={e => setNewStage(e.target.value)} 
                />
                <Button onClick={() => {
                    if (newStage && !localSettings.stages.includes(newStage)) {
                        setLocalSettings({...localSettings, stages: [...localSettings.stages, newStage]});
                        setNewStage("");
                    }
                }}><Plus size={16}/></Button>
             </div>
             
             <div className="flex font-bold text-xs text-slate-500 px-2 py-1 gap-2 border-b mb-2">
                <div className="flex-1 pl-7">Stage Name</div>
                <div className="w-12 text-center">WON</div>
                <div className="w-12 text-center">Lost</div>
                <div className="w-16"></div>
             </div>

             <DndContext
               sensors={sensors}
               collisionDetection={closestCenter}
               onDragEnd={handleDragEnd}
             >
               <SortableContext items={localSettings.stages} strategy={verticalListSortingStrategy}>
                 <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-md p-2">
                    {localSettings.stages.map((stage: string) => (
                        <SortableStageRow
                          key={stage}
                          stage={stage}
                          editingStage={editingStage}
                          editText={editText}
                          setEditText={setEditText}
                          setEditingStage={setEditingStage}
                          localSettings={localSettings}
                          setLocalSettings={setLocalSettings}
                          confirmAction={confirmAction}
                        />
                    ))}
                 </div>
               </SortableContext>
             </DndContext>
          </TabsContent>

          <TabsContent value="reasons" className="space-y-4 pt-4">
             <div className="flex gap-2">
                <Input 
                  placeholder="Add lost reason..." 
                  value={newReason} 
                  onChange={e => setNewReason(e.target.value)} 
                />
                <Button onClick={() => {
                    if (newReason && !localSettings.lostReasons.includes(newReason)) {
                        setLocalSettings({...localSettings, lostReasons: [...localSettings.lostReasons, newReason]});
                        setNewReason("");
                    }
                }}><Plus size={16}/></Button>
             </div>
             <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-md p-2">
                {localSettings.lostReasons.map((reason: string) => (
                    <div key={reason} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded group gap-2">
                        {editingReason === reason ? (
                             <div className="flex gap-2 flex-1">
                               <Input 
                                 value={editText} 
                                 onChange={e => setEditText(e.target.value)}
                                 autoFocus
                                 className="h-8"
                               />
                               <Button size="sm" className="h-8 shadow-sm" onClick={() => {
                                   if (editText && editText.trim() !== reason) {
                                       confirmAction("Save Reason", `Are you sure you want to rename "${reason}" to "${editText.trim()}"?`, () => {
                                           setLocalSettings({
                                               ...localSettings, 
                                               lostReasons: localSettings.lostReasons.map((r: string) => r === reason ? editText.trim() : r)
                                           });
                                           setEditingReason(null);
                                       });
                                   } else {
                                       setEditingReason(null);
                                   }
                               }}>Save</Button>
                               <Button size="sm" variant="ghost" className="h-8" onClick={() => setEditingReason(null)}>Cancel</Button>
                             </div>
                        ) : (
                            <span className="text-sm font-medium flex-1 select-none">{reason}</span>
                        )}
                        {editingReason !== reason && (
                          <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-700"
                                onClick={() => {
                                  confirmAction("Edit Reason", `Are you sure you want to edit reason "${reason}"? This will allow you to rename the reason.`, () => {
                                      setEditingReason(reason);
                                      setEditText(reason);
                                  });
                                }}
                              >
                                  <Edit size={14}/>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-red-500 hover:bg-red-50 dark:hover:bg-slate-700"
                                onClick={() => {
                                  confirmAction("Delete Reason", `Are you sure you want to delete the reason "${reason}"?`, () => {
                                      setLocalSettings({...localSettings, lostReasons: localSettings.lostReasons.filter((r: string) => r !== reason)});
                                  });
                                }}
                              >
                                  <Trash size={14}/>
                              </Button>
                          </div>
                        )}
                    </div>
                ))}
             </div>
          </TabsContent>
        </Tabs>
        <DialogFooter className="mt-4">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button className="bg-indigo-600" onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
function PipelineStage({
  stage,
  filteredDeals,
  users,
  accounts,
  onAddDeal,
  onEditDeal,
  onDeleteDeal,
  setEditingStage,
  setNewStageName,
  setIsEditingStage,
  removeStage,
  setSelectedDeal,
  confirmAction,
  showToast,
  branding,
  onStartConvert,
  checkPerm,
  pipelineSettings,
}: any) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: stage });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex-shrink-0 w-80">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-slate-400"
          >
            <MoreVertical size={14} />
          </div>
          <h3 className="font-semibold text-slate-700">{stage}</h3>
          <Badge
            variant="secondary"
            className="bg-slate-200 text-slate-700 border-none"
          >
            {filteredDeals.filter((d: Deal) => d.stage === stage).length}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          {checkPerm("pipeline:create") && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onAddDeal}
            >
              <Plus size={14} />
            </Button>
          )}
          {(checkPerm("pipeline:edit") || checkPerm("pipeline:delete")) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {checkPerm("pipeline:edit") && (
                  <DropdownMenuItem
                    onClick={() => {
                      setEditingStage(stage);
                      setNewStageName(stage);
                      setIsEditingStage(true);
                    }}
                  >
                    <Edit size={14} className="mr-2" /> Edit Stage
                  </DropdownMenuItem>
                )}
                {checkPerm("pipeline:delete") && (
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => removeStage(stage)}
                  >
                    <Trash2 size={14} className="mr-2" /> Remove Stage
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <SortableContext
        items={filteredDeals
          .filter((d: Deal) => d.stage === stage)
          .map((d: Deal) => d.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 min-h-[100px]">
          {filteredDeals
            .filter((d: Deal) => d.stage === stage)
            .map((deal: Deal) => (
              <PipelineDealCard
                key={deal.id}
                deal={deal}
                users={users}
                accounts={accounts}
                onClick={() => setSelectedDeal(deal)}
                onEditDeal={onEditDeal}
                onDeleteDeal={onDeleteDeal}
                confirmAction={confirmAction}
                showToast={showToast}
                branding={branding}
                onStartConvert={onStartConvert}
                checkPerm={checkPerm}
                pipelineSettings={pipelineSettings}
              />
            ))}
          {filteredDeals.filter((d: Deal) => d.stage === stage).length ===
            0 && (
            <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-sm">
              No deals here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function PipelineDealCard({
  deal,
  users,
  accounts,
  onClick,
  onEditDeal,
  onDeleteDeal,
  confirmAction,
  showToast,
  branding,
  onStartConvert,
  checkPerm,
  pipelineSettings,
}: any) {
  const salesPerson = users?.find((u: any) => u.id === deal.salesPersonId);
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: deal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleEditDeal = (e: React.MouseEvent) => {
    e.stopPropagation();
    confirmAction(
      "Edit Deal",
      `Are you sure you want to edit "${deal.title}"?`,
      () => {
        onEditDeal(deal);
      },
    );
  };

  const handleDeleteDeal = (e: React.MouseEvent) => {
    e.stopPropagation();
    confirmAction(
      "Delete Deal",
      `Are you sure you want to delete "${deal.title}"? This cannot be undone.`,
      () => {
        onDeleteDeal(deal.id);
        showToast("Deal deleted successfully");
      },
    );
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group relative overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-white dark:bg-slate-900 rounded-xl"
      onClick={onClick}
    >
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1 transition-colors duration-300",
          deal.value > 10000
            ? "bg-emerald-500 group-hover:bg-emerald-400"
            : deal.value > 5000
              ? "bg-amber-500 group-hover:bg-amber-400"
              : "bg-blue-500 group-hover:bg-blue-400",
        )}
      />
      <CardContent className="p-4 pl-5">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-bold text-sm leading-tight text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 pr-2">
            {deal.title}
          </h4>
          {deal.accountId ? (
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-1 line-clamp-1">
              {accounts?.find((a: any) => a.id === deal.accountId || a.accountId === deal.accountId)?.name || deal.companyName}
            </p>
          ) : deal.companyName ? (
            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
              {deal.companyName}
            </p>
          ) : null}
          {(checkPerm("pipeline:edit") || checkPerm("pipeline:delete") || checkPerm("pipeline:create")) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                >
                  <MoreVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl shadow-xl">
                {checkPerm("pipeline:edit") && (
                  <DropdownMenuItem onClick={handleEditDeal} className="rounded-lg">
                    <Edit size={14} className="mr-2" /> Edit Deal
                  </DropdownMenuItem>
                )}
                {deal.stage === (pipelineSettings?.wonStage ?? "Closed Won") && checkPerm("pipeline:create") && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartConvert(deal);
                    }}
                    className="text-emerald-600 rounded-lg focus:bg-emerald-50 focus:text-emerald-700 dark:focus:bg-emerald-990/20"
                  >
                    <ArrowRightLeft size={14} className="mr-2" /> Convert to Order
                  </DropdownMenuItem>
                )}
                {checkPerm("pipeline:delete") && (
                  <DropdownMenuItem
                    className="text-red-600 rounded-lg focus:bg-red-50 focus:text-red-700 dark:focus:bg-red-900/20"
                    onClick={handleDeleteDeal}
                  >
                    <Trash2 size={14} className="mr-2" /> Delete Deal
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="flex items-center gap-1.5 mb-4 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-indigo-300 transition-colors" />
          <span className="truncate">
            {deal.stage.replace(/([A-Z])/g, " $1").trim()} Stage
          </span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100 dark:border-slate-800">
          <span
            className={cn(
              "text-xs font-black px-2 py-1 rounded-md",
              deal.value > 10000
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                : deal.value > 5000
                  ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                  : "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
            )}
          >
            {getCurrencySymbol(
              branding?.defaultCurrency || "GBP",
              branding?.currencySymbol,
            )}
            {deal.value.toLocaleString()}
          </span>
          <div className="flex -space-x-2 relative group-hover:-space-x-1 transition-all duration-300">
            {salesPerson ? (
              <div
                className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-indigo-700 dark:text-indigo-300 z-10 shadow-sm relative group/avatar hover:z-20"
                title={`${salesPerson.name} (${salesPerson.email})`}
              >
                {salesPerson.name
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")}
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300 z-10 shadow-sm relative group/avatar hover:z-20">
                JD
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ConvertWorkflowPicker({
  value,
  onChange,
  workflows,
}: {
  value: string;
  onChange: (v: string) => void;
  workflows: Workflow[];
}) {
  const [open, setOpen] = useState(false);
  const selectedWorkflow = workflows.find((w) => w.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left px-4 h-11 border-slate-200 bg-white"
        >
          {selectedWorkflow ? selectedWorkflow.name : "Select Workflow Case..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200 bg-white"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search workflow case..." />
          <CommandList>
            <CommandEmpty>No workflow case found.</CommandEmpty>
            <CommandGroup>
              {workflows.map((workflow) => (
                <CommandItem
                  key={workflow.id}
                  value={workflow.name}
                  onSelect={() => {
                    onChange(workflow.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === workflow.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {workflow.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function ConvertMultiSelectServices({
  value,
  onChange,
  availableServices,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  availableServices: string[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left px-4 h-auto min-h-11 border-slate-200 py-2 bg-white"
        >
          <div className="flex flex-wrap gap-1">
            {value.length > 0 ? (
              value.map((service) => (
                <div
                  key={service}
                  className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs border border-indigo-100 flex items-center gap-1"
                >
                  {service}
                  <XCircle
                    size={12}
                    className="cursor-pointer text-indigo-400 hover:text-indigo-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(value.filter((s) => s !== service));
                    }}
                  />
                </div>
              ))
            ) : (
              <span className="text-slate-400">Select services...</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200 bg-white"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search services..." />
          <CommandList>
            <CommandEmpty>No services found.</CommandEmpty>
            <CommandGroup>
              {availableServices.map((service) => {
                const isSelected = value.includes(service);
                return (
                  <CommandItem
                    key={service}
                    value={service}
                    onSelect={() => {
                      if (isSelected) {
                        onChange(value.filter((s) => s !== service));
                      } else {
                        onChange([...value, service]);
                      }
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {service}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function ConvertDealToOrderDialog({
  isOpen,
  onClose,
  deal,
  workflows,
  availableServices,
  onConfirm,
  branding,
}: {
  isOpen: boolean;
  onClose: () => void;
  deal: Deal | null;
  workflows: Workflow[];
  availableServices: string[];
  onConfirm: (orderData: {
    orderDate: string;
    orderType: "New Order" | "Renewal Order";
    services: string[];
    workflowId?: string;
  }) => Promise<void>;
  branding?: any;
}) {
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [orderType, setOrderType] = useState<"New Order" | "Renewal Order">("New Order");
  const [services, setServices] = useState<string[]>([]);
  const [workflowId, setWorkflowId] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setOrderDate(new Date().toISOString().split("T")[0]);
      setOrderType("New Order");
      setServices([]);
      setWorkflowId("");
    }
  }, [isOpen]);

  if (!deal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm({
        orderDate,
        orderType,
        services,
        workflowId: workflowId || undefined,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            Convert Deal to Order
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Please fill out the order configuration. The deal's value and activity history will carry over.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Deal Title
            </Label>
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-sm font-medium text-slate-700">
              {deal.title}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order Date
              </Label>
              <Input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="h-11 border-slate-200 bg-white"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order Type
              </Label>
              <Select
                value={orderType}
                onValueChange={(v: "New Order" | "Renewal Order") => setOrderType(v)}
              >
                <SelectTrigger className="h-11 border-slate-200 bg-white">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New Order">New Order</SelectItem>
                  <SelectItem value="Renewal Order">Renewal Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Services
            </Label>
            <ConvertMultiSelectServices
              value={services}
              onChange={setServices}
              availableServices={availableServices}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Workflow Case (Optional)
            </Label>
            <ConvertWorkflowPicker
              value={workflowId}
              onChange={setWorkflowId}
              workflows={workflows}
            />
          </div>

          <DialogFooter className="pt-3">
            <Button variant="ghost" onClick={onClose} type="button" disabled={loading} className="h-10 text-slate-600">
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 h-10"
              disabled={loading}
            >
              {loading ? "Converting..." : "Convert & Create Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
