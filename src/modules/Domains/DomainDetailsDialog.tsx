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
import { DomainAsset, Account } from "@/types";

interface DomainDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  domain: DomainAsset | null;
  accounts: Account[];
  onClose: () => void;
}

export const DomainDetailsDialog: React.FC<DomainDetailsDialogProps> = ({
  isOpen,
  onOpenChange,
  domain,
  accounts,
  onClose,
}) => {
  if (!domain) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Domain Details</DialogTitle>
          <DialogDescription>
            Full properties for this domain asset
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex gap-2 items-center pb-2 border-b">
            <h3 className="text-xl font-bold text-slate-900">
              {domain.domain}
            </h3>
            <Badge variant="secondary" className="uppercase">
              {domain.type || "Primary"}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Account Link
              </Label>
              <p className="font-medium">
                {accounts.find((a) => a.id === domain.accountId)?.name ||
                  "Unknown"}
              </p>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Registrar
              </Label>
              <p className="font-medium">{domain.registrar}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                DNS Status
              </Label>
              <Badge
                variant="outline"
                className={
                  domain.dnsStatus === "Pointed"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                }
              >
                {domain.dnsStatus}
              </Badge>
            </div>
            <div>
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                Expiry Date
              </Label>
              <p className="font-medium flex items-center gap-2">
                <svg
                  fill="none"
                  height="14"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  width="14"
                  className="text-slate-400"
                >
                  <rect height="18" rx="2" ry="2" width="18" x="3" y="4"></rect>
                  <line x1="16" x2="16" y1="2" y2="6"></line>
                  <line x1="8" x2="8" y1="2" y2="6"></line>
                  <line x1="3" x2="21" y1="10" y2="10"></line>
                </svg>
                {domain.expiryDate}
              </p>
            </div>
          </div>

          {domain.remarks && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 block">
                Remarks
              </Label>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {domain.remarks}
              </p>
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
