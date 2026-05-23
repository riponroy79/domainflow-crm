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
import { Contact, Account } from "@/types";

interface ContactDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  contact: Contact | null;
  accounts: Account[];
  onClose: () => void;
}

export const ContactDetailsDialog: React.FC<ContactDetailsDialogProps> = ({
  isOpen,
  onOpenChange,
  contact,
  accounts,
  onClose,
}) => {
  if (!contact) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contact Information</DialogTitle>
          <DialogDescription>
            Full comprehensive profile for this account contact.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="flex items-center gap-5 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
            <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow-sm">
              {contact.firstName?.[0] || ""}
              {contact.lastName?.[0] || ""}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {contact.firstName} {contact.lastName}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-medium text-slate-600">
                  {contact.jobTitle}
                </p>
                {contact.isPrimary && (
                  <Badge className="bg-indigo-600 text-white border-none text-[10px] h-5">
                    Primary
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
                {accounts.find((a) => a.id === contact.accountId)?.name ||
                  "Unknown Account"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Communication
              </h4>
              <div className="space-y-3">
                {contact.email && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">
                      Email address
                    </span>
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                      {contact.email}
                    </a>
                  </div>
                )}
                {contact.officePhone && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">
                      Office phone
                    </span>
                    <span className="text-sm font-medium">
                      {contact.officePhone}
                    </span>
                  </div>
                )}
                {contact.mobile && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">
                      Mobile number
                    </span>
                    <span className="text-sm font-medium">
                      {contact.mobile}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Account Details
              </h4>
              <div className="space-y-3">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">
                    Role / Position
                  </span>
                  <span className="text-sm font-medium">
                    {contact.jobTitle}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">
                    Direct Account
                  </span>
                  <span className="text-sm font-medium">
                    {accounts.find((a) => a.id === contact.accountId)?.name ||
                      "Unknown"}
                  </span>
                </div>
              </div>
            </div>
          </div>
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
