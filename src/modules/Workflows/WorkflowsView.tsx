import React from "react";
import {
  Plus,
  Zap,
  FileText,
  Trash2,
  Settings2
} from "lucide-react";
import { Workflow, SLA, WorkflowCaseIdSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface WorkflowsViewProps {
  workflows: Workflow[];
  setWorkflows: React.Dispatch<React.SetStateAction<Workflow[]>>;
  slas: SLA[];
  setSlas: React.Dispatch<React.SetStateAction<SLA[]>>;
  workflowCaseIdSettings: WorkflowCaseIdSettings;
  setWorkflowCaseIdSettings: React.Dispatch<React.SetStateAction<WorkflowCaseIdSettings>>;
  onEdit: (w: Workflow) => void;
  onCreate: () => void;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
  onDelete: (id: string) => void;
  onView: (w: Workflow) => void;
}

export function WorkflowsView({
  workflows,
  setWorkflows,
  slas,
  setSlas,
  workflowCaseIdSettings,
  setWorkflowCaseIdSettings,
  onEdit,
  onCreate,
  confirmAction,
  onDelete,
  onView,
}: WorkflowsViewProps) {
  const toggleWorkflow = (workflow: Workflow) => {
    const isActivating = !workflow.isActive;
    
    setWorkflows(prev => {
      return prev.map((w) => {
        // If we are activating this version, deactivate all other versions of the same canonicalId
        if (isActivating && w.canonicalId === (workflow.canonicalId || workflow.id) && w.id !== workflow.id) {
          const deactivated = { ...w, isActive: false };
          import("@/services/apiService").then(({ ApiService }) => ApiService.post("workflows", deactivated));
          return deactivated;
        }
        if (w.id === workflow.id) {
          const updated = { ...w, isActive: isActivating };
          import("@/services/apiService").then(({ ApiService }) => ApiService.post("workflows", updated));
          return updated;
        }
        return w;
      });
    });
  };

  // Group by canonicalId to show history/versions
  const groupedWorkflows = React.useMemo(() => {
    const groups: Record<string, Workflow[]> = {};
    workflows.forEach(w => {
      const cId = w.canonicalId || w.id;
      if (!groups[cId]) groups[cId] = [];
      groups[cId].push(w);
    });
    return groups;
  }, [workflows]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Workflows Builder
          </h1>
          <p className="text-slate-500 mt-1">
            Automate your business processes with version-controlled workflows.
          </p>
        </div>
        <Button
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={onCreate}
        >
          <Plus size={16} className="mr-2" /> Create Workflow
        </Button>
      </div>

      <Tabs defaultValue="library" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="library">Workflow Library</TabsTrigger>
          <TabsTrigger value="settings">
            <Settings2 size={14} className="mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(Object.entries(groupedWorkflows) as [string, Workflow[]][]).map(([cId, versions]) => {
              // Sort versions: highest version first, draft always at top of its canonical group
              const sorted = [...versions].sort((a, b) => {
                if (a.isDraft && !b.isDraft) return -1;
                if (!a.isDraft && b.isDraft) return 1;
                return (b.version || 0) - (a.version || 0);
              });
              
              const latest = sorted[0];
              const activeVersion = versions.find(v => v.isActive && !v.isDraft);

              return (
                <Card
                  key={cId}
                  className="border-none shadow-sm overflow-hidden flex flex-col bg-white dark:bg-slate-950"
                >
                  <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b dark:border-slate-800">
                    <div className="flex justify-between items-start">
                      <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 rounded-lg">
                        <Zap size={20} />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={latest.isDraft ? "outline" : "secondary"}
                          className={latest.isDraft ? "border-amber-500 text-amber-600" : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-none"}
                        >
                          {latest.isDraft ? "Draft" : `v${latest.version}`}
                        </Badge>
                        {activeVersion && (
                          <Badge className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-none">
                            Active: v{activeVersion.version}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardTitle className="mt-4 dark:text-white">{latest.name}</CardTitle>
                    <CardDescription className="dark:text-slate-400">Trigger: {latest.trigger}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 flex-1 flex flex-col">
                    <div className="space-y-4 flex-1">
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Latest update includes {(latest.steps || []).length} steps.
                      </p>
                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Available Versions</p>
                        <div className="max-h-24 overflow-y-auto space-y-1">
                           {sorted.map(v => (
                             <div key={v.id} className="flex justify-between items-center text-xs">
                                <span className={cn(
                                  "font-medium",
                                  v.isActive ? "text-indigo-600" : "text-slate-600 dark:text-slate-400"
                                )}>
                                  {v.isDraft ? "Draft" : `Version ${v.version}`}
                                  {v.isActive && " (Active)"}
                                </span>
                                <div className="flex gap-1">
                                  {!v.isDraft && !v.isActive && (
                                    <Button variant="ghost" className="h-5 px-1.5 text-[9px] text-emerald-600 hover:text-emerald-700" onClick={() => toggleWorkflow(v)}>Activate</Button>
                                  )}
                                  <Button variant="ghost" className="h-5 px-1.5 text-[9px] dark:text-slate-400" onClick={() => onEdit(v)}>Edit</Button>
                                  <Button variant="ghost" className="h-5 px-1.5 text-[9px] dark:text-slate-400" onClick={() => onView(v)}>View</Button>
                                </div>
                             </div>
                           ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-6">
                      <Button
                        variant={latest.isDraft ? "default" : "outline"}
                        className={cn("flex-1", latest.isDraft && "bg-amber-600 hover:bg-amber-700", !latest.isDraft && "dark:border-slate-800 dark:text-slate-300")}
                        onClick={() => onEdit(latest)}
                      >
                        Edit {latest.isDraft ? "Draft" : "Latest"}
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                        size="icon"
                        onClick={() => {
                          confirmAction(
                            "Delete Workflow",
                            `Are you sure you want to delete workflow "${latest.name}" and all its versions?`,
                            () => versions.forEach(v => onDelete(v.id))
                          );
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <Button
              className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 hover:border-indigo-300 dark:hover:border-indigo-800 hover:text-indigo-400 dark:hover:text-indigo-500 transition-all group w-full h-full min-h-[300px]"
              variant="ghost"
              onClick={onCreate}
            >
              <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-4 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-colors">
                <Plus size={24} />
              </div>
              <span className="font-medium">Create New Automation</span>
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-none shadow-sm dark:bg-slate-950 dark:border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg">Workflow Case ID Generation</CardTitle>
                <CardDescription>
                  Setup how Case IDs are generated for new workflow requests.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>ID Prefix</Label>
                  <Input
                    placeholder="CAS"
                    value={workflowCaseIdSettings.prefix || ""}
                    onChange={(e) =>
                      setWorkflowCaseIdSettings({
                        ...workflowCaseIdSettings,
                        prefix: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border p-4 rounded-xl bg-slate-50 dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Include Date Parts
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="wf-include-year"
                        checked={workflowCaseIdSettings.includeYear !== false}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            includeYear: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="wf-include-year" className="text-sm">Year (YY)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="wf-include-month"
                        checked={workflowCaseIdSettings.includeMonth !== false}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            includeMonth: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="wf-include-month" className="text-sm">Month (MM)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="wf-include-date"
                        checked={workflowCaseIdSettings.includeDate !== false}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            includeDate: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                      />
                      <Label htmlFor="wf-include-date" className="text-sm">Date (DD)</Label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Separators
                    </Label>
                    <div className="grid gap-2">
                      <Label htmlFor="wf-prefix-separator" className="text-xs">
                        After Prefix
                      </Label>
                      <Input
                        id="wf-prefix-separator"
                        value={workflowCaseIdSettings.prefixSeparator || ""}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            prefixSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="wf-date-separator" className="text-xs">
                        After Date
                      </Label>
                      <Input
                        id="wf-date-separator"
                        value={workflowCaseIdSettings.dateSeparator || ""}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            dateSeparator: e.target.value,
                          })
                        }
                        className="h-8"
                        placeholder="e.g. -"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-xs text-slate-500 uppercase">
                      Sequence
                    </Label>
                    <div className="grid gap-2">
                      <Label htmlFor="wf-zero-count" className="text-xs">
                        Zero Padding
                      </Label>
                      <Input
                        id="wf-zero-count"
                        type="number"
                        min="1"
                        max="10"
                        value={workflowCaseIdSettings.zeroCount || 3}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            zeroCount: parseInt(e.target.value) || 3,
                          })
                        }
                        className="h-8"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="wf-next-number" className="text-xs">
                        Next Number
                      </Label>
                      <Input
                        id="wf-next-number"
                        type="number"
                        min="1"
                        value={workflowCaseIdSettings.nextNumber}
                        onChange={(e) =>
                          setWorkflowCaseIdSettings({
                            ...workflowCaseIdSettings,
                            nextNumber: parseInt(e.target.value) || 1,
                          })
                        }
                        className="h-8"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-900/40">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase mr-2">Preview:</span>
                  <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">
                    {(() => {
                      const s = workflowCaseIdSettings;
                      const now = new Date();
                      const year = now.getFullYear().toString().slice(-2);
                      const month = (now.getMonth() + 1).toString().padStart(2, '0');
                      const date = now.getDate().toString().padStart(2, '0');
                      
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
                      
                      id += s.nextNumber.toString().padStart(s.zeroCount || 3, '0');
                      return id;
                    })()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
