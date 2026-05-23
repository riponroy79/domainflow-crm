import React, { useState } from "react";
import {
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  FileText,
  Clock,
  User,
  Search,
} from "lucide-react";
import { WorkflowRequest, SLA, DynamicForm, Account, Workflow, User as UserType, Group } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Users } from "lucide-react";

interface WorkflowDevelopmentsViewProps {
  requests: WorkflowRequest[];
  slas: SLA[];
  forms: DynamicForm[];
  accounts: Account[];
  workflows: Workflow[];
  users?: UserType[];
  groups?: Group[];
  onResumeWorkflow?: (req: WorkflowRequest) => void;
}

export function WorkflowDevelopmentsView({
  requests = [],
  slas = [],
  forms = [],
  accounts = [],
  workflows = [],
  users = [],
  groups = [],
  onResumeWorkflow,
}: WorkflowDevelopmentsViewProps) {
  const [selectedRequest, setSelectedRequest] =
    useState<WorkflowRequest | null>(null);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof WorkflowRequest;
    direction: "asc" | "desc";
  } | null>({ key: "priority", direction: "desc" });
  
  const [userFilter, setUserFilter] = useState("");

  const getWorkflowSteps = (workflow: Workflow | null) => {
    if (!workflow) return [];
    if (workflow.steps && workflow.steps.length > 0) return workflow.steps;
    return (workflow.nodes || []).map(n => ({
      id: n.id,
      type: n.data.stepConfig.type,
      config: n.data.stepConfig.config,
      formId: (n.data.stepConfig.config as any).formId,
      priority: (n.data.stepConfig.config as any).priority
    }));
  };

  const getAssigneeName = (req: WorkflowRequest) => {
    if (req.status === "Completed") return "N/A";
    
    const workflow = workflows.find(w => w.id === req.workflowId);
    if (!workflow || req.currentStepIndex === undefined) return "Unknown";
    
    const steps = getWorkflowSteps(workflow);
    const currentStep = steps[req.currentStepIndex];
    if (!currentStep) return "Unknown";
    
    if (currentStep.type === "UserInteraction" || currentStep.type === "AssignTo" || currentStep.type === "RequestReview") {
      let assigneeId = currentStep.config?.userId;
      
      // RequestReview might use routedTo
      if (currentStep.type === "RequestReview") {
        const routedTo = currentStep.config?.routedTo;
        if (routedTo) return routedTo;
      }

      if (!assigneeId) return "Unassigned";
      
      if (assigneeId.startsWith("group_")) {
        const groupId = assigneeId.replace("group_", "");
        return groups.find(g => g.id === groupId)?.name || `Group: ${groupId}`;
      }
      
      const user = users.find(u => u.id === assigneeId);
      return user ? user.name : `User: ${assigneeId}`;
    }
    
    return currentStep.type; // e.g. "Task", "Condition"
  };

  const priorityWeights: Record<string, number> = {
    High: 3,
    Medium: 2,
    Low: 1,
    "": 0,
  };

  const safeRequests = Array.isArray(requests) ? requests : [];

  const filteredRequests = safeRequests.filter(
    (req) => req.userName?.toLowerCase().includes(userFilter.toLowerCase())
  );

  const sortedRequests = [...filteredRequests].sort((a, b) => {
    if (!sortConfig) return 0;
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];

    if (sortConfig.key === "priority") {
      const aWeight = priorityWeights[aVal as string || ""] || 0;
      const bWeight = priorityWeights[bVal as string || ""] || 0;
      return sortConfig.direction === "asc"
        ? aWeight - bWeight
        : bWeight - aWeight;
    }

    if (aVal! < bVal!) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal! > bVal!) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const runningRequests = sortedRequests.filter((r) => r.status === "In Progress");
  const completedRequests = sortedRequests.filter(
    (r) => r.status === "Completed",
  );

  const getFieldLabel = (fieldId: string) => {
    if (fieldId === "caseId") return "Case ID";
    if (fieldId === "ticketId") return "Ticket ID";
    
    for (const form of forms) {
      for (const row of form.rows) {
        const field = row.fields.find((f) => f.id === fieldId);
        if (field) return field.label;
      }
    }
    return fieldId;
  };

  const getFieldValue = (fieldId: string, value: any) => {
    if (!value) return "No data";

    let fieldType = "";
    for (const form of forms) {
      for (const row of form.rows) {
        const field = row.fields.find((f) => f.id === fieldId);
        if (field) {
          fieldType = field.type;
          break;
        }
      }
      if (fieldType) break;
    }

    if (fieldType === "account" || fieldId === "selectedClientId" || fieldId === "accountId") {
      const account = accounts.find(a => a.id === value);
      return account ? account.name : value;
    }

    if (fieldType === "user" || fieldId === "userId") {
      const user = users.find(u => u.id === value);
      return user ? user.name : value;
    }

    return String(value);
  };

  const toggleSort = (key: keyof WorkflowRequest) => {
    setSortConfig((current) => {
      if (current?.key === key) {
        return { key, direction: current.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "desc" };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight dark:text-white">Workflow Developments</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Global overview of all workflow cases across the organization.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Filter by User/Requester..." 
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs defaultValue="running" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="running">
            Running ({runningRequests.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedRequests.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="running" className="mt-6">
          <Card className="border-none shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors shrink-0 whitespace-nowrap text-xs uppercase"
                    onClick={() => toggleSort("caseId")}
                  >
                    Case ID
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("workflowName")}
                  >
                    Workflow
                  </TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("priority")}
                  >
                    Priority
                  </TableHead>
                  <TableHead>User / Requester</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("createdAt")}
                  >
                    Started At
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runningRequests.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-slate-400"
                    >
                      No running workflows.
                    </TableCell>
                  </TableRow>
                ) : (
                  runningRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {req.caseId || "N/A"}
                      </TableCell>
                      <TableCell className="font-medium dark:text-slate-200">
                        {req.workflowName}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {accounts.find((a) => a.id === req.accountId)?.name ||
                            "System/Internal"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {req.priority && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-bold border-none",
                              req.priority === "High"
                                ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                                : req.priority === "Medium"
                                  ? "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400"
                                  : "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
                            )}
                          >
                            <div
                              className={cn(
                                "w-1.5 h-1.5 rounded-full mr-1.5",
                                req.priority === "High"
                                  ? "bg-red-500"
                                  : req.priority === "Medium"
                                    ? "bg-orange-500"
                                    : "bg-blue-500",
                              )}
                            />
                            {req.priority}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                          <User size={14} className="text-slate-400 dark:text-slate-500" />
                          {req.userName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium text-indigo-600 dark:text-indigo-400">
                          <Users size={14} />
                          {getAssigneeName(req)}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400">
                        {new Date(req.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 border-none">
                          <RefreshCw size={10} className="mr-1 animate-spin" />{" "}
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right flex items-center justify-end gap-2">
                        {req.status === "In Progress" && req.currentStepIndex !== undefined && onResumeWorkflow && (
                          <Button
                            variant="default"
                            size="sm"
                            className="bg-indigo-600 hover:bg-indigo-700"
                            onClick={() => onResumeWorkflow(req)}
                          >
                            <RefreshCw size={14} className="mr-1" /> Process Step
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedRequest(req)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
        <TabsContent value="completed" className="mt-6">
          <Card className="border-none shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors shrink-0 whitespace-nowrap text-xs uppercase"
                    onClick={() => toggleSort("caseId")}
                  >
                    Case ID
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("workflowName")}
                  >
                    Workflow
                  </TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("priority")}
                  >
                    Priority
                  </TableHead>
                  <TableHead>User / Requester</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    onClick={() => toggleSort("completedAt")}
                  >
                    Completed At
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completedRequests.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-slate-400"
                    >
                      No completed workflows.
                    </TableCell>
                  </TableRow>
                ) : (
                  completedRequests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {req.caseId || "N/A"}
                      </TableCell>
                      <TableCell className="font-medium">
                        {req.workflowName}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {accounts.find((a) => a.id === req.accountId)?.name ||
                            "System/Internal"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {req.priority && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-bold border-none",
                              req.priority === "High"
                                ? "bg-red-50 text-red-600"
                                : req.priority === "Medium"
                                  ? "bg-orange-50 text-orange-600"
                                  : "bg-blue-50 text-blue-600",
                            )}
                          >
                            <div
                              className={cn(
                                "w-1.5 h-1.5 rounded-full mr-1.5",
                                req.priority === "High"
                                  ? "bg-red-500"
                                  : req.priority === "Medium"
                                    ? "bg-orange-500"
                                    : "bg-blue-500",
                              )}
                            />
                            {req.priority}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 font-semibold text-slate-700">
                          <User size={14} className="text-slate-400" />
                          {req.userName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-500 italic">
                          {getAssigneeName(req)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {req.completedAt
                          ? new Date(req.completedAt).toLocaleString()
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">
                          <CheckCircle2 size={10} className="mr-1" /> Completed
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedRequest(req)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Details Dialog */}
      <Dialog
        open={!!selectedRequest}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
      >
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw
                className={cn(
                  "text-indigo-600",
                  selectedRequest?.status === "Running" && "animate-spin",
                )}
                size={20}
              />
              Workflow Details
            </DialogTitle>
            <DialogDescription>
              Technical execution trace for this request.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1">
                    <FileText size={10} /> Workflow
                  </p>
                  <p className="font-semibold text-sm">
                    {selectedRequest.workflowName}
                  </p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1 justify-end">
                    <Clock size={10} /> Created At
                  </p>
                  <p className="text-sm">
                    {new Date(selectedRequest.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t dark:border-slate-800">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1.5">
                    <User size={10} className="text-slate-400" /> Requester
                  </p>
                  <p className="text-sm font-medium">{selectedRequest.userName}</p>
                </div>
                <div className="space-y-1 text-center flex flex-col items-center">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider flex items-center gap-1.5">
                    <Users size={10} className="text-slate-400" /> Account
                  </p>
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {accounts.find(a => a.id === selectedRequest.accountId)?.name || "System/Internal"}
                  </p>
                </div>
                <div className="space-y-1 text-right flex flex-col items-end">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">
                    Status
                  </p>
                  <Badge
                    className="border-none h-6"
                    variant={selectedRequest.status === "Completed" ? "success" : "warning"}
                  >
                    {selectedRequest.status}
                  </Badge>
                </div>
              </div>

              {selectedRequest.formData && Object.keys(selectedRequest.formData).length > 0 && (
                <div className="space-y-3">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider border-b pb-1 dark:border-slate-800">
                    User Input / Form Data
                  </p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 pl-2">
                    {Object.entries(selectedRequest.formData).map(([key, value]) => (
                      <div key={key} className="space-y-0.5">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                          {getFieldLabel(key)}
                        </p>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {getFieldValue(key, value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider border-b pb-1">
                  Execution Log
                </p>
                <div className="space-y-3 pl-4 border-l-2 border-indigo-100 dark:border-indigo-900/50">
                  {(selectedRequest.executionSteps || []).map((step: any, idx: number) => (
                    <div key={idx} className="relative">
                      <div className={cn(
                        "absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white dark:border-slate-950 shadow-sm",
                        step.status === "completed" ? "bg-emerald-500" :
                        step.status === "running" ? "bg-blue-500 animate-pulse" :
                        step.status === "sent_back" || step.status === "failed" ? "bg-red-500" :
                        "bg-slate-300"
                      )} />
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                             {step.type}
                             {step.completedAt && (
                               <span className="text-[10px] font-normal text-slate-400">
                                 {new Date(step.completedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                               </span>
                             )}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {step.description || `Step ${idx + 1}`} -{" "}
                            <span
                              className={cn(
                                "capitalize font-semibold",
                                step.status === "completed" && "text-emerald-600 dark:text-emerald-400",
                                step.status === "running" && "text-blue-600 dark:text-blue-400",
                                (step.status === "sent_back" || step.status === "failed") && "text-rose-600 dark:text-rose-400"
                              )}
                            >
                              {step.status === "sent_back" ? "sent back" : step.status}
                            </span>
                          </p>
                          {step.comment && (
                            <div className={cn(
                              "mt-1.5 p-2 rounded border",
                              step.status === "sent_back" || step.status === "failed"
                                ? "bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30"
                                : "bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800"
                            )}>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300 italic flex items-start gap-1">
                                <span className="font-bold text-slate-400 not-italic">"</span>
                                {step.comment}
                                <span className="font-bold text-slate-400 not-italic">"</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!selectedRequest.executionSteps || selectedRequest.executionSteps.length === 0) && (
                    <p className="text-xs text-slate-400 italic font-medium">No execution trace found.</p>
                  )}
                  {(selectedRequest.status === "Running" || selectedRequest.status === "In Progress") && (
                    <div className="flex items-center gap-2 text-indigo-600 animate-pulse mt-4">
                      <RefreshCw size={12} className="animate-spin" />
                      <span className="text-[11px] font-bold">
                        Executing workflow...
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setSelectedRequest(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
