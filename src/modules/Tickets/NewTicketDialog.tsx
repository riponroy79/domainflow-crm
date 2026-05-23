import React, { useState, useMemo, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { ApiService } from "../../services/apiService";
import { User, Group, PrioritySLA } from "../../types";
import { Paperclip, X } from "lucide-react";

interface NewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: any[];
  onSubmit: (data: any) => void;
}

export function NewTicketDialog({ open, onOpenChange, accounts, onSubmit }: NewTicketDialogProps) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assignType, setAssignType] = useState<"none" | "user" | "group">("none");
  const [assigneeId, setAssigneeId] = useState("");
  
  const [accountId, setAccountId] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => ApiService.get("users"),
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["groups"],
    queryFn: () => ApiService.get("groups"),
  });

  const filteredAccounts = useMemo(() => {
    return accounts.filter(a => a.name.toLowerCase().includes(accountSearch.toLowerCase()));
  }, [accounts, accountSearch]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsAccountDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      const validFiles = filesArray.filter(file => {
        if (file.size > 10 * 1024 * 1024) {
          alert(`File ${file.name} exceeds the 10MB limit.`);
          return false;
        }
        return true;
      });
      setAttachments([...attachments, ...validFiles]);
    }
  };

  const { data: settings = [] } = useQuery<any[]>({
    queryKey: ["settings"],
    queryFn: () => ApiService.get("settings"),
  });

  const slaSettings: PrioritySLA[] = useMemo(() => {
    const setting = settings.find(s => s.id === "ticket_sla_settings");
    if (setting && setting.value) {
      if (Array.isArray(setting.value)) return setting.value;
      try {
        return JSON.parse(setting.value);
      } catch (e) {}
    }
    return [
      { priority: "Low", duration: 24, violationColor: "#eab308" },
      { priority: "Medium", duration: 8, violationColor: "#f59e0b", isDefault: true },
      { priority: "High", duration: 4, violationColor: "#f97316" },
      { priority: "Critical", duration: 2, violationColor: "#ef4444" },
    ];
  }, [settings]);

  useEffect(() => {
    if (open) {
      const defaultSla = slaSettings.find(s => s.isDefault);
      if (defaultSla) {
        setPriority(defaultSla.priority);
      }
    }
  }, [open, slaSettings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) {
        alert("Please select an account");
        return;
    }
    
    let submitAssigneeId = "";
    let submitAssigneeGroupId = "";
    
    if (assignType === "user") {
        submitAssigneeId = assigneeId;
    } else if (assignType === "group") {
        submitAssigneeGroupId = assigneeId;
    }

    onSubmit({
      subject,
      description,
      priority,
      assigneeId: submitAssigneeId,
      assigneeGroupId: submitAssigneeGroupId,
      accountId,
      status: "Open",
      attachments: attachments.map(f => f.name),
    });
    setSubject("");
    setDescription("");
    setAssignType("none");
    setAssigneeId("");
    setPriority("Medium");
    setAccountId("");
    setAccountSearch("");
    setAttachments([]);
  };

  const selectedAccountName = accounts.find(a => a.id === accountId)?.name || "Select an account...";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2 relative" ref={dropdownRef}>
            <Label>Account</Label>
            <div 
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white cursor-pointer dark:border-slate-800 dark:bg-slate-950"
              onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
            >
              <span className={accountId ? "text-slate-900 dark:text-white" : "text-slate-500"}>
                {selectedAccountName}
              </span>
            </div>
            
            {isAccountDropdownOpen && (
              <div className="absolute top-[70px] left-0 w-full z-10 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md shadow-lg max-h-60 flex flex-col">
                <div className="p-2 border-b border-slate-200 dark:border-slate-800">
                  <Input 
                    placeholder="Search accounts..." 
                    value={accountSearch}
                    onChange={e => setAccountSearch(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="overflow-y-auto flex-1">
                  {filteredAccounts.length === 0 ? (
                    <div className="p-3 text-sm text-slate-500 text-center">No accounts found</div>
                  ) : (
                    filteredAccounts.map(account => (
                      <div 
                        key={account.id}
                        className={`p-2 text-sm cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/30 ${accountId === account.id ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}
                        onClick={() => {
                          setAccountId(account.id);
                          setIsAccountDropdownOpen(false);
                          setAccountSearch("");
                        }}
                      >
                        {account.name}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the issue"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Assign Type</Label>
              <Select value={assignType} onValueChange={(val: "none" | "user" | "group") => { setAssignType(val); setAssigneeId(""); }}>
                <SelectTrigger>
                  <span className={assignType ? "" : "text-muted-foreground"}>
                    {assignType === "none" ? "Unassigned" : assignType === "user" ? "User" : assignType === "group" ? "Group" : "Select type"}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="group">Group</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {(assignType === "user" || assignType === "group") && (
              <div className="space-y-2">
                <Label>Assign To {assignType === "user" ? "User" : "Group"}</Label>
                <Select value={assigneeId} onValueChange={setAssigneeId}>
                  <SelectTrigger>
                    <span className={assigneeId ? "" : "text-muted-foreground"}>
                      {assigneeId 
                        ? (assignType === "user" 
                            ? (users.find(u => u.id === assigneeId)?.name || assigneeId) 
                            : (groups.find(g => g.id === assigneeId)?.name || assigneeId))
                        : `Select ${assignType}`}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {assignType === "user" ? (
                      users.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)
                    ) : (
                      groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:ring-offset-slate-950 dark:placeholder:text-slate-400 dark:focus:ring-slate-300"
            >
              {slaSettings.map(s => (
                <option key={s.priority} value={s.priority}>{s.priority}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed explanation of your issue..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Attachments</Label>
              <Button type="button" variant="ghost" size="sm" className="h-8 px-2" onClick={() => fileInputRef.current?.click()}>
                <Paperclip size={16} />
              </Button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              multiple 
              onChange={handleFileChange} 
            />
            {attachments.length > 0 && (
              <div className="flex flex-col gap-2 mt-2">
                {attachments.map((file, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded text-sm">
                    <span className="truncate max-w-[300px]">{file.name}</span>
                    <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-slate-500 hover:text-red-500" onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))}>
                      <X size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">Create Ticket</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
