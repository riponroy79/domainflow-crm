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
import { Label } from "@/components/ui/label";
import { WorkflowRequest } from "@/types";

interface WorkflowCaseDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  workflowCase: WorkflowRequest | null;
}

export function WorkflowCaseDetailsDialog({
  isOpen,
  onClose,
  workflowCase,
}: WorkflowCaseDetailsDialogProps) {
  if (!workflowCase) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Workflow Case Details</DialogTitle>
          <DialogDescription>
            Detailed view of this execution record
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex gap-2 items-center pb-2 border-b">
            <h3 className="text-lg font-bold text-slate-900">
              {workflowCase.workflowName}
            </h3>
            <Badge
              variant={workflowCase.status === "Completed" ? "default" : "secondary"}
              className={
                workflowCase.status === "Completed"
                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none uppercase text-[10px]"
                  : "bg-amber-100 text-amber-800 hover:bg-amber-100 border-none uppercase text-[10px]"
              }
            >
              {workflowCase.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Request ID
              </Label>
              <p className="font-medium font-mono text-xs">{workflowCase.id}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Triggered By
              </Label>
              <p className="font-medium">{workflowCase.userName}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Started
              </Label>
              <p className="font-medium">
                {new Date(workflowCase.createdAt).toLocaleString()}
              </p>
            </div>
            {workflowCase.completedAt && (
              <div>
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                  Completed
                </Label>
                <p className="font-medium">
                  {new Date(workflowCase.completedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {workflowCase.formData && Object.keys(workflowCase.formData).length > 0 && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 block">
                Collected Data
              </Label>
              <div className="space-y-2">
                {Object.entries(workflowCase.formData).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-xs">
                    <span className="text-slate-500">{key}:</span>
                    <span className="font-medium text-slate-900">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
