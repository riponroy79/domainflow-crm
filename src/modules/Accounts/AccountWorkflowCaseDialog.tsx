import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { WorkflowRequest } from "@/types";

interface AccountWorkflowCaseDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  workflowCase: WorkflowRequest | null;
  onClose: () => void;
}

export const AccountWorkflowCaseDialog: React.FC<
  AccountWorkflowCaseDialogProps
> = ({ isOpen, onOpenChange, workflowCase, onClose }) => {
  if (!workflowCase) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Workflow Case Details</DialogTitle>
          <DialogDescription>
            Detailed view of this execution execution record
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
                Start Time
              </Label>
              <p className="font-medium">
                {new Date(workflowCase.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Completion
              </Label>
              <p className="font-medium">
                {workflowCase.completedAt
                  ? new Date(workflowCase.completedAt).toLocaleString()
                  : "In-Progress..."}
              </p>
            </div>
          </div>

          {workflowCase.formData &&
            Object.keys(workflowCase.formData).length > 0 && (
              <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-3 block">
                  Supplied Form Data
                </Label>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  {Object.entries(workflowCase.formData).map(([k, v]) => (
                    <div key={k}>
                      <span className="font-semibold">{k}:</span>{" "}
                      {typeof v === "object" ? JSON.stringify(v) : String(v)}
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
};
