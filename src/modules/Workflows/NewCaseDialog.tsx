import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Workflow, Play, Zap, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Workflow as WorkflowType } from "@/types";
import { cn } from "@/lib/utils";

interface NewCaseDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  caseSearchQuery: string;
  setCaseSearchQuery: (query: string) => void;
  filteredWorkflows: WorkflowType[];
  onRunWorkflow: (workflow: WorkflowType) => void;
}

export function NewCaseDialog({
  isOpen,
  onOpenChange,
  caseSearchQuery,
  setCaseSearchQuery,
  filteredWorkflows,
  onRunWorkflow,
}: NewCaseDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-3xl w-full p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
        <div className="bg-slate-50 dark:bg-slate-900 border-b p-6">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-500/20">
              <Zap size={24} />
            </div>
            <DialogTitle className="text-2xl font-bold">Start a New Process</DialogTitle>
            <DialogDescription className="text-slate-500">
              Select an automated workflow to begin processing a request.
            </DialogDescription>
          </DialogHeader>
          <div className="relative mt-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              placeholder="Filter workflows by name or category..."
              className="pl-10 h-10 border-none shadow-sm focus-visible:ring-indigo-500"
              value={caseSearchQuery}
              onChange={(e) => setCaseSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 bg-white dark:bg-slate-950">
          <div className="space-y-2">
            {(filteredWorkflows || []).length > 0 ? (
              (filteredWorkflows || []).map((w) => (
                <div
                  key={w.id}
                  onClick={() => w.isActive && onRunWorkflow(w)}
                  className={cn(
                    "group relative p-4 border rounded-xl transition-all cursor-pointer flex items-center justify-between",
                    w.isActive 
                      ? "hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 border-slate-100 dark:border-slate-800" 
                      : "opacity-60 grayscale border-dashed border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center text-slate-500 transition-colors shadow-sm",
                      w.isActive ? "bg-slate-50 dark:bg-slate-900 group-hover:bg-white dark:group-hover:bg-slate-800 group-hover:text-indigo-600" : "bg-slate-100 dark:bg-slate-900"
                    )}>
                      <Workflow size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                          {w.name}
                        </h3>
                        {!w.isActive && (
                          <Badge variant="outline" className="text-[9px] h-4 px-1 text-slate-400 border-slate-300">
                            Inactive / Draft
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 border-none px-1.5 h-4">
                           {w.trigger}
                        </Badge>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {w.steps?.length || 0} Actions
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {w.isActive ? (
                      <Button
                        size="sm"
                        className="h-9 w-9 p-0 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md shadow-indigo-200 dark:shadow-none"
                      >
                        <Play size={14} className="fill-white" />
                      </Button>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Offline</span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-300 mb-4">
                  <Search size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">No matching processes</h3>
                <p className="text-sm text-slate-500 max-w-[250px] mt-1">
                  We couldn't find any workflows matching your search query.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 flex justify-end border-t">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="font-semibold text-slate-500">
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
