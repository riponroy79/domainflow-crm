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
import { Lead } from "@/types";

interface LeadDetailDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLead: Lead | null;
}

export function LeadDetailDialog({
  isOpen,
  onOpenChange,
  selectedLead,
}: LeadDetailDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Lead Details</DialogTitle>
          <DialogDescription>
            Comprehensive view of lead information and interaction history.
          </DialogDescription>
        </DialogHeader>
        {selectedLead && (
          <div className="space-y-6 py-4">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold">
                {selectedLead.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedLead.name}</h3>
                <p className="text-slate-500">{selectedLead.company}</p>
                <Badge className="mt-2 bg-indigo-100 text-indigo-700 border-none">
                  {selectedLead.status}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase">
                  Email Address
                </p>
                <p className="text-sm font-medium">{selectedLead.email}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase">
                  Lead Source
                </p>
                <p className="text-sm font-medium">{selectedLead.source}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase">
                  Created Date
                </p>
                <p className="text-sm font-medium">{selectedLead.createdAt}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase">
                  Assigned To
                </p>
                <p className="text-sm font-medium">John Admin</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Recent Activity
              </p>
              <div className="space-y-3">
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                  <div>
                    <p className="font-medium">Lead created from Website</p>
                    <p className="text-xs text-slate-500">
                      March 10, 2024 • 10:30 AM
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mt-1.5 shrink-0"></div>
                  <div>
                    <p className="font-medium text-slate-600">
                      Automated welcome email sent
                    </p>
                    <p className="text-xs text-slate-400">
                      March 10, 2024 • 10:31 AM
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                Send Email
              </Button>
              <Button variant="outline" className="flex-1">
                Create Task
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
