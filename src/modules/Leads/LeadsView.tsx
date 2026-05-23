import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "@/services/apiService";
import {
  Plus,
  BrainCircuit,
  RefreshCw,
  MoreVertical,
  Trash2,
  Edit,
  Settings
} from "lucide-react";
import { Lead, LeadSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { LeadSettingsDialog } from "./LeadSettingsDialog";

export function LeadsView({
  onLeadClick,
  onAddLead,
  confirmAction,
  leadSettings,
  setLeadSettings,
  currentUser,
  hasPermission,
}: {
  onLeadClick: (lead: Lead) => void;
  onAddLead: () => void;
  confirmAction: (title: string, description: string, onConfirm: () => void) => void;
  leadSettings: LeadSettings;
  setLeadSettings: (settings: LeadSettings) => void;
  currentUser?: any;
  hasPermission?: (perm: string) => boolean;
}) {
  const queryClient = useQueryClient();
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  const checkPerm = (perm: string): boolean => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermission) return hasPermission(perm);
    return true; // Fallback
  };
  
  const { data: leads = [] } = useQuery({
    queryKey: ["leads"],
    queryFn: () => ApiService.get<Lead>("leads"),
  });
  
  const deleteLeadMutation = useMutation({
    mutationFn: (id: string) => ApiService.delete("leads", id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leads"] }),
  });
  
  const scoreLeadMutation = useMutation({
      mutationFn: (lead: Lead) => ApiService.post("leads", lead),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leads"] }),
  })

  const runningLeads = leads.filter(l => l.status !== "Qualified" && l.status !== "Disqualified");
  const qualifiedLeads = leads.filter(l => l.status === "Qualified");
  const disqualifiedLeads = leads.filter(l => l.status === "Disqualified");

  const renderLeadsTable = (leadsData: Lead[]) => (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent dark:border-slate-800">
          <TableHead className="w-[300px]">Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>AI Score</TableHead>
          <TableHead>Company</TableHead>
          <TableHead>Source</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leadsData.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="h-32 text-center text-slate-500">
              No leads found in this category.
            </TableCell>
          </TableRow>
        ) : (
          leadsData.map((lead) => (
            <TableRow
              key={lead.id}
              className="cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/50"
              onClick={() => onLeadClick(lead)}
            >
              <TableCell className="font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800">
                    {lead.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="font-semibold">{lead.name}</p>
                    <p className="text-xs text-slate-500 font-normal">
                      {lead.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={`border-none ${
                    lead.status === "New"
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : lead.status === "Qualified"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : lead.status === "Disqualified"
                          ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {lead.status}
                </Badge>
              </TableCell>
              <TableCell>
                {lead.aiScore !== undefined ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        lead.aiScore >= 80 ? "bg-emerald-500" :
                        lead.aiScore >= 50 ? "bg-amber-500" :
                        "bg-red-500"
                      )} />
                      <span className="font-bold text-base">{lead.aiScore}</span>
                    </div>
                    {lead.scoringReason && (
                      <p className="text-[10px] text-slate-400 italic max-w-[150px] truncate" title={lead.scoringReason}>
                        {lead.scoringReason}
                      </p>
                    )}
                  </div>
                ) : (
                  checkPerm("leads:score:view") ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200"
                      disabled={scoreLeadMutation.isPending}
                      onClick={(e) => {
                        e.stopPropagation();
                        scoreLeadMutation.mutate(lead);
                      }}
                    >
                      {scoreLeadMutation.isPending ? <RefreshCw className="w-3 h-3 animate-spin mr-1" /> : <BrainCircuit className="w-3 h-3 mr-1" />}
                      Predict Score
                    </Button>
                  ) : (
                    <span className="text-xs text-slate-400 italic">No permission</span>
                  )
                )}
              </TableCell>
              <TableCell className="text-slate-600 dark:text-slate-400 font-medium">{lead.company}</TableCell>
              <TableCell>
                <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                  {lead.source}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {checkPerm("leads:score:view") && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); scoreLeadMutation.mutate(lead); }}>
                        <BrainCircuit size={14} className="mr-2" /> Recalculate Score
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onLeadClick(lead);
                      }}
                    >
                      <Edit size={14} className="mr-2" /> View/Edit Details
                    </DropdownMenuItem>
                    {checkPerm("leads:delete") && (
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          confirmAction(
                            "Delete Lead",
                            `Are you sure you want to delete lead ${lead.name}?`,
                            () => deleteLeadMutation.mutate(lead.id)
                          );
                        }}
                      >
                        <Trash2 size={14} className="mr-2" /> Delete Lead
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
          <p className="text-slate-500 mt-1">
            Manage your potential accounts and nurturing process.
          </p>
        </div>
        <div className="flex gap-2">
          {checkPerm("leads:edit") && (
            <Button
              variant="outline"
              onClick={() => setIsSettingsOpen(true)}
              className="border-slate-200"
            >
              <Settings size={16} className="mr-2" /> Settings
            </Button>
          )}
          {checkPerm("leads:create") && (
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={onAddLead}
            >
              <Plus size={16} className="mr-2" /> Add Lead
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="running" className="space-y-4">
        <TabsList className="bg-slate-100 dark:bg-slate-900 border-none p-1">
          <TabsTrigger value="running" className="px-6">Running</TabsTrigger>
          <TabsTrigger value="qualified" className="px-6">Qualified</TabsTrigger>
          <TabsTrigger value="disqualified" className="px-6">Disqualified</TabsTrigger>
        </TabsList>

        <TabsContent value="running">
          <Card className="border-none shadow-none dark:bg-slate-950/50 dark:border dark:border-slate-800">
            {renderLeadsTable(runningLeads)}
          </Card>
        </TabsContent>

        <TabsContent value="qualified">
          <Card className="border-none shadow-none dark:bg-slate-950/50 dark:border dark:border-slate-800">
            {renderLeadsTable(qualifiedLeads)}
          </Card>
        </TabsContent>

        <TabsContent value="disqualified">
          <Card className="border-none shadow-none dark:bg-slate-950/50 dark:border dark:border-slate-800">
            {renderLeadsTable(disqualifiedLeads)}
          </Card>
        </TabsContent>
      </Tabs>

      <LeadSettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={leadSettings}
        onUpdate={setLeadSettings}
        confirmAction={confirmAction}
      />
    </div>
  );
}
