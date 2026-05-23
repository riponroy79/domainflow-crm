import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Send, 
  Users, 
  Mail, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  X,
  Server
} from "lucide-react";
import { GeneratedReport, Account, Contact, SMTPConfig } from "@/types";
import { cn } from "@/lib/utils";

interface SendReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: GeneratedReport | null;
  account: Account | null;
  contacts: Contact[];
  smtpConfigs: SMTPConfig[];
  onSend: (emails: string[], smtpServerId: string) => void;
}

export function SendReportModal({
  isOpen,
  onClose,
  report,
  account,
  contacts,
  smtpConfigs,
  onSend
}: SendReportModalProps) {
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [otherEmails, setOtherEmails] = useState("");
  const [smtpServerId, setSmtpServerId] = useState(smtpConfigs[0]?.id || "");

  if (!report || !account) return null;

  const accountContacts = contacts.filter(c => c.accountId === account.id);
  const isAllSelected = accountContacts.length > 0 && selectedContactIds.length === accountContacts.length;

  const toggleContact = (id: string) => {
    setSelectedContactIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (isAllSelected) {
      setSelectedContactIds([]);
    } else {
      setSelectedContactIds(accountContacts.map(c => c.id));
    }
  };

  const handleSend = () => {
    const selectedEmails = accountContacts
      .filter(c => selectedContactIds.includes(c.id))
      .map(c => c.email);
    
    const others = otherEmails
      .split(",")
      .map(e => e.trim())
      .filter(e => e && e.includes("@"));
    
    const allEmails = Array.from(new Set([...selectedEmails, ...others]));
    
    if (allEmails.length === 0) {
      alert("Please select at least one recipient");
      return;
    }

    if (!smtpServerId) {
      alert("Please select an SMTP server");
      return;
    }

    onSend(allEmails, smtpServerId);
    onClose();
    // Reset
    setSelectedContactIds([]);
    setOtherEmails("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
              <Send size={18} />
            </div>
            <DialogTitle>Send Report</DialogTitle>
          </div>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* SMTP Selection */}
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Server size={12} /> SMTP Server
            </Label>
            <select
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              value={smtpServerId}
              onChange={(e) => setSmtpServerId(e.target.value)}
            >
              {smtpConfigs.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.fromEmail})</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
             <div className="flex items-center justify-between">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Users size={12} /> Account Contacts
                </Label>
                {accountContacts.length > 0 && (
                  <button 
                    onClick={toggleAll}
                    className="text-[10px] font-bold text-indigo-600 hover:underline"
                  >
                    {isAllSelected ? "Deselect All" : "Select All"}
                  </button>
                )}
             </div>

             <div className="max-h-[200px] overflow-y-auto border border-slate-100 rounded-lg bg-slate-50/50 p-2 space-y-1">
                {accountContacts.length === 0 ? (
                  <div className="text-center py-4 text-xs text-slate-500 italic">
                    No contacts found for this account.
                  </div>
                ) : (
                  accountContacts.map(contact => (
                    <div 
                      key={contact.id}
                      onClick={() => toggleContact(contact.id)}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors",
                        selectedContactIds.includes(contact.id) ? "bg-white shadow-sm border border-indigo-100" : "hover:bg-slate-100 shadow-none border border-transparent"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                          selectedContactIds.includes(contact.id) ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                        )}>
                          {selectedContactIds.includes(contact.id) && <CheckCircle2 size={10} />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{contact.firstName} {contact.lastName}</p>
                          <p className="text-[10px] text-slate-500">{contact.email}</p>
                        </div>
                      </div>
                      {contact.isPrimary && (
                        <span className="text-[8px] font-black uppercase text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Primary</span>
                      )}
                    </div>
                  ))
                )}
             </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Mail size={12} /> Other Recipients
            </Label>
            <Input 
              placeholder="email1@example.com, email2@example.com"
              value={otherEmails}
              onChange={(e) => setOtherEmails(e.target.value)}
              className="text-xs"
            />
            <p className="text-[10px] text-slate-400 italic">Separate multiple emails with commas</p>
          </div>
        </div>

        <DialogFooter className="bg-slate-50 -mx-6 -mb-6 p-4 rounded-b-2xl border-t border-slate-100">
           <Button variant="outline" onClick={onClose} className="text-xs font-bold uppercase tracking-widest">Cancel</Button>
           <Button 
            onClick={handleSend}
            className="bg-indigo-600 hover:bg-indigo-700 text-xs font-bold uppercase tracking-widest"
           >
             <Send size={14} className="mr-2" /> Send Report
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
