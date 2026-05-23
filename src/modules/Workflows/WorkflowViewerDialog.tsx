import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Workflow as WorkflowIcon, Settings2, ArrowRight } from "lucide-react";
import { Workflow as WorkflowType, DynamicForm, SLA, User, Group } from "@/types";

interface WorkflowViewerDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  viewingWorkflow: WorkflowType | null;
  forms: DynamicForm[];
  slas: SLA[];
  users: User[];
  groups: Group[];
  confirmAction: (title: string, description: string, onConfirm: () => void) => void;
  setWorkflows: (w: WorkflowType[]) => void;
  workflows: WorkflowType[];
  handleEditWorkflow: (w: WorkflowType) => void;
}

export function WorkflowViewerDialog({
  isOpen,
  onOpenChange,
  viewingWorkflow,
  forms,
  slas,
  users,
  groups,
  confirmAction,
  setWorkflows,
  workflows,
  handleEditWorkflow,
}: WorkflowViewerDialogProps) {
  if (!viewingWorkflow) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Workflow</DialogTitle>
          <DialogDescription>
            Architectural overview of this automation pipeline.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-indigo-600 shadow-sm">
                <WorkflowIcon size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">
                  {viewingWorkflow.name}
                </h4>
                <p className="text-xs text-slate-500">Global Automation Hook</p>
              </div>
            </div>
            <Badge
              variant={viewingWorkflow.isActive ? "default" : "secondary"}
              className={
                viewingWorkflow.isActive
                  ? "bg-emerald-100 text-emerald-800 border-none"
                  : ""
              }
            >
              {viewingWorkflow.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>

          <div className="space-y-3 relative">
            <div className="absolute left-[21px] top-4 bottom-4 w-0.5 bg-slate-100" />
            <h5 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 pl-1 pb-2">
              Execution Sequence
            </h5>
            {(() => {
              const nodes = viewingWorkflow.nodes || [];
              const edges = viewingWorkflow.edges || [];
              const orderedNodes: any[] = [];
              const visited = new Set<string>();
              
              const startNodes = nodes.filter(n => !edges.some(e => e.target === n.id));
              const visit = (nodeId: string) => {
                if (visited.has(nodeId)) return;
                const node = nodes.find(n => n.id === nodeId);
                if (!node) return;
                visited.add(nodeId);
                orderedNodes.push(node);
                const outgoing = edges.filter(e => e.source === nodeId);
                outgoing.forEach(e => visit(e.target));
              };
              startNodes.forEach(sn => visit(sn.id));
              nodes.filter(n => !visited.has(n.id)).forEach(n => visit(n.id));

              const stepsArray = viewingWorkflow.steps && viewingWorkflow.steps.length > 0 
                ? viewingWorkflow.steps 
                : orderedNodes.map(n => ({
                    id: n.id,
                    type: n.data.stepConfig.type,
                    config: n.data.stepConfig.config as any,
                    description: n.data.description
                  }));

              if (stepsArray.length === 0) {
                 return <div className="text-sm text-slate-500 text-center py-4">No steps configured.</div>;
              }

              return stepsArray.map((step, idx) => (
              <div key={idx} className="flex gap-4 items-start relative z-10">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 shadow-sm">
                  {idx + 1}
                </div>
                <div className="flex-1 p-3.5 bg-white border border-slate-50 rounded-xl shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Settings2 size={16} className="text-slate-400" />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{step.type}</span>
                      {(step as any).description && (
                        <span className="text-[10px] text-slate-400 italic">{(step as any).description}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 max-w-[200px] truncate">
                    <ArrowRight size={10} className="shrink-0" />
                    <span className="truncate">
                    {step.type === "Email" ? `Subject: ${step.config?.subject || step.config?.template}` : 
                     step.type === "Task" ? `Task: ${step.config?.title}` :
                     step.type === "Wait" ? `Delay: ${step.config?.durationMinutes}m` :
                     step.type === "StatusUpdate" ? `Status: ${step.config?.newStatus || step.config?.status}` :
                     step.type === "Condition" ? "Logic Branch" : 
                     step.type === "AssignTo" ? `Assign To: ${step.config?.userId?.replace("group_", "Group ") || "Unassigned"}` :
                     step.type}
                    </span>
                  </div>
                </div>
              </div>
            ))})()}
          </div>
        </div>
        <DialogFooter className="mt-8 flex flex-col sm:flex-row gap-2 justify-between sm:justify-between items-center w-full">
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
              onClick={() => {
                confirmAction(
                  "Delete Workflow",
                  "Are you sure you want to delete this workflow?",
                  () => {
                    setWorkflows(
                      workflows.filter((w) => w.id !== viewingWorkflow.id)
                    );
                    onOpenChange(false);
                  }
                );
              }}
            >
              Delete Workflow
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setWorkflows(
                  workflows.map((w) =>
                    w.id === viewingWorkflow.id
                      ? { ...w, isActive: !w.isActive }
                      : w
                  )
                );
              }}
            >
              {viewingWorkflow.isActive ? "Deactivate" : "Activate"}
            </Button>
            <Button
              className="bg-indigo-600"
              onClick={() => handleEditWorkflow(viewingWorkflow)}
            >
              Edit Architecture
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
