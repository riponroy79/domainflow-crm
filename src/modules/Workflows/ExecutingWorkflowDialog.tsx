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
import { Check, RefreshCw, CornerUpLeft } from "lucide-react";

interface ExecutionStep {
  id: string;
  type: string;
  status: "pending" | "running" | "completed" | "failed" | "paused" | "sent_back";
  formId?: string;
  config?: any;
  description?: string;
}

interface ExecutingWorkflowDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  executingWorkflowName?: string;
  executionSteps: ExecutionStep[];
  onOpenStepForm: () => void;
  onCompleteStep?: () => void;
  accountName?: string;
}

export function ExecutingWorkflowDialog({
  isOpen,
  onOpenChange,
  executingWorkflowName,
  executionSteps,
  onOpenStepForm,
  onCompleteStep,
  accountName,
}: ExecutingWorkflowDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle>Executing Workflow</DialogTitle>
              <DialogDescription>
                Running automated steps for "{executingWorkflowName}"
              </DialogDescription>
            </div>
            {accountName && (
              <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 border-indigo-100">
                {accountName}
              </Badge>
            )}
          </div>
        </DialogHeader>
        <div className="py-6 space-y-4">
          {executionSteps.map((step, idx) => (
            <div key={`${step.id}-${idx}`} className="flex items-center gap-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  step.status === "completed"
                    ? "bg-emerald-100 text-emerald-700"
                    : step.status === "sent_back" || step.status === "failed"
                      ? "bg-rose-100 text-rose-700 border border-rose-200"
                      : step.status === "running"
                        ? "bg-indigo-100 text-indigo-700 animate-pulse"
                        : "bg-slate-100 text-slate-400"
                }`}
              >
                {step.status === "completed" ? (
                  <Check size={14} />
                ) : step.status === "sent_back" ? (
                  <CornerUpLeft size={14} />
                ) : (
                  idx + 1
                )}
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    step.status === "pending"
                      ? "text-slate-400"
                      : "text-slate-900"
                  }`}
                >
                  {step.type}
                  {step.formId && (
                    <Badge
                      variant="outline"
                      className="ml-2 text-[10px] h-4 bg-indigo-50 border-indigo-100 text-indigo-600"
                    >
                      Form Required
                    </Badge>
                  )}
                </p>
                {step.description && (
                  <p className="text-[10px] text-slate-400 mt-0.5 italic">
                    {step.description}
                  </p>
                )}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">
                  {step.status}
                  {step.status === "running" &&
                    step.formId &&
                    " - Waiting for Input"}
                </p>
              </div>
              {step.status === "running" && (
                <div className="flex items-center gap-2">
                  {step.formId ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                      onClick={onOpenStepForm}
                    >
                      Open Form
                    </Button>
                  ) : (
                    <RefreshCw
                      size={14}
                      className="animate-spin text-indigo-600"
                    />
                  )}
                </div>
              )}
              {step.status === "paused" && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="default"
                    className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700"
                    onClick={onCompleteStep}
                  >
                    Complete Step
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
