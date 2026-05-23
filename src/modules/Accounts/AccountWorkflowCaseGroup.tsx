import React from "react";
import { Badge } from "@/components/ui/badge";
import { WorkflowRequest } from "@/types";
import { Clock, CheckCircle2 } from "lucide-react";

export interface AccountWorkflowCaseGroupProps {
  key?: string;
  workflowName: string;
  requests: WorkflowRequest[];
  onSelectRequest: (r: WorkflowRequest) => void;
}

export function AccountWorkflowCaseGroup({
  workflowName,
  requests,
  onSelectRequest,
}: AccountWorkflowCaseGroupProps) {
  return (
    <div className="space-y-2 border rounded-lg p-3 bg-slate-50/50">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {workflowName}
        </h4>
        <Badge variant="outline" className="text-[10px]">
          {requests.length} Cases
        </Badge>
      </div>
      <div className="space-y-1 mt-2">
        {requests.map((req) => (
          <div
            key={req.id}
            onClick={() => onSelectRequest(req)}
            className="flex items-center justify-between p-2 rounded bg-white border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              {req.status === "Completed" ? (
                <CheckCircle2 size={12} className="text-emerald-500" />
              ) : (
                <Clock size={12} className="text-amber-500" />
              )}
              <span className="text-xs font-medium text-slate-600 group-hover:text-indigo-600 transition-colors">
                {req.userName}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              {new Date(req.createdAt).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
