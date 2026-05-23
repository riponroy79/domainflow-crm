import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Group } from "@/types";
import { cn } from "@/lib/utils";
import { 
  ChevronRight, 
  ChevronDown, 
  LayoutDashboard, 
  Trello, 
  UserCircle, 
  Building2, 
  Search, 
  Server, 
  Zap, 
  FileBarChart, 
  Sparkles, 
  Mail, 
  Settings,
  ShieldCheck,
  Ticket as TicketIcon,
  Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GroupModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  group: Partial<Group> | null;
  setGroup: (g: Partial<Group>) => void;
  onSave: () => void;
}

interface PermissionNode {
  id: string;
  label: string;
  icon: React.ElementType;
  subPermissions: { id: string; label: string }[];
}

const MODULE_PERMISSIONS: PermissionNode[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    subPermissions: [
      { id: "dashboard:view", label: "View Analytics Overviews" },
      { id: "dashboard:export", label: "Export Dashboard Data" },
    ]
  },
  {
    id: "pipeline",
    label: "Orders Management",
    icon: Trello,
    subPermissions: [
      { id: "pipeline:view", label: "View Orders" },
      { id: "pipeline:create", label: "Create New Orders" },
      { id: "pipeline:edit", label: "Edit Existing Orders" },
      { id: "pipeline:delete", label: "Delete Orders" },
      { id: "pipeline:comments:manage", label: "Manage Comments & History" },
    ]
  },
  {
    id: "leads",
    label: "Lead Management",
    icon: UserCircle,
    subPermissions: [
      { id: "leads:view", label: "View Lead List" },
      { id: "leads:create", label: "Manual Lead Entry" },
      { id: "leads:edit", label: "Update Lead Details" },
      { id: "leads:delete", label: "Delete Leads" },
      { id: "leads:score:view", label: "View AI Priority Scoring" },
    ]
  },
  {
    id: "accounts",
    label: "Account CRM",
    icon: Building2,
    subPermissions: [
      { id: "accounts:view", label: "View Account Directory" },
      { id: "accounts:create", label: "Add New Accounts" },
      { id: "accounts:edit", label: "Update Account Profiles" },
      { id: "accounts:delete", label: "Archive/Delete Accounts" },
      { id: "accounts:contacts:manage", label: "Manage Secondary Contacts" },
    ]
  },
  {
    id: "seo",
    label: "SEO Tools",
    icon: Search,
    subPermissions: [
      { id: "seo:rankings:view", label: "View Keyword Rankings" },
      { id: "seo:rankings:manage", label: "Add/Remove Keywords" },
      { id: "seo:audit:view", label: "View Page Audits" },
      { id: "seo:mapping:manage", label: "Manage Page/Path Mapping" },
      { id: "seo:settings:edit", label: "Configure API Keys (Serper/DataforSEO)" },
    ]
  },
  {
    id: "hosting",
    label: "Hosting & Infrastructure",
    icon: Server,
    subPermissions: [
      { id: "hosting:view", label: "View Hosting Environments" },
      { id: "hosting:manage_servers", label: "Manage Physical Servers" },
      { id: "hosting:manage_vault", label: "Access Credential Vault" },
      { id: "hosting:lookup:dns", label: "Perform DNS/RDAP Lookups" },
    ]
  },
  {
    id: "tickets",
    label: "Ticketing System",
    icon: TicketIcon,
    subPermissions: [
      { id: "tickets:view", label: "View Assigned Tickets" },
      { id: "tickets:create", label: "Raise New Tickets" },
      { id: "tickets:manage:all", label: "Manage All Support Tickets" },
      { id: "tickets:settings:manage", label: "Configure SLA & RCA Settings" },
    ]
  },
  {
    id: "workflows",
    label: "Process Workflows",
    icon: Zap,
    subPermissions: [
      { id: "workflows:view", label: "View All Workflows" },
      { id: "workflows:edit", label: "Workflow Editor Access" },
      { id: "workflows:inbox:view", label: "Access Personal Inbox" },
      { id: "workflows:cases:manage", label: "Manage Global Developments" },
      { id: "workflows:history:view", label: "View Automation Logs" },
    ]
  },
  {
    id: "calendar",
    label: "Calendar Module",
    icon: Calendar,
    subPermissions: [
      { id: "calendar:view", label: "View Calendar Events" },
      { id: "calendar:create", label: "Create Calendar Events" },
      { id: "calendar:edit", label: "Edit Calendar Events" },
      { id: "calendar:delete", label: "Delete Calendar Events" },
    ]
  },
  {
    id: "reports",
    label: "Reporting Engine",
    icon: FileBarChart,
    subPermissions: [
      { id: "reports:view", label: "View Generated Reports" },
      { id: "reports:builder:manage", label: "Create Report Templates" },
      { id: "reports:scheduler:manage", label: "Configure Auto-Schedulers" },
    ]
  },
  {
    id: "ai",
    label: "AI Copywriter",
    icon: Sparkles,
    subPermissions: [
      { id: "ai:generate", label: "Run Generation Prompts" },
      { id: "ai:settings:manage", label: "Update Model/API Settings" },
      { id: "ai:history:view", label: "View Shared Generation History" },
    ]
  },
  {
    id: "marketing",
    label: "Marketing & Comms",
    icon: Mail,
    subPermissions: [
      { id: "marketing:campaigns:manage", label: "Manage Email Campaigns" },
      { id: "marketing:smtp:manage", label: "Configure SMTP Servers" },
    ]
  },
  {
    id: "templates",
    label: "System Templates",
    icon: Mail,
    subPermissions: [
      { id: "templates:email:manage", label: "Manage Email Templates" },
      { id: "templates:forms:manage", label: "Dynamic Form Builder" },
      { id: "templates:sla:manage", label: "SLA Policy Manager" },
    ]
  },
  {
    id: "settings",
    label: "System Admin",
    icon: Settings,
    subPermissions: [
      { id: "settings:users:manage", label: "User Management" },
      { id: "settings:groups:manage", label: "Group & Role Permissions" },
      { id: "settings:branding:edit", label: "Whitelabel/Branding Controls" },
      { id: "settings:security:manage", label: "IP Whitelisting & 2FA Global" },
    ]
  },
];

export function GroupModal({
  isOpen,
  onOpenChange,
  group,
  setGroup,
  onSave,
}: GroupModalProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  if (!group) return null;

  const toggleModuleExpansion = (moduleId: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const handlePermissionToggle = (permId: string, checked: boolean) => {
    const currentPerms = group.permissions || [];
    if (checked) {
      setGroup({ ...group, permissions: [...currentPerms, permId] });
    } else {
      setGroup({
        ...group,
        permissions: currentPerms.filter((p) => p !== permId),
      });
    }
  };

  const handleModuleToggle = (module: PermissionNode, checked: boolean) => {
    const currentPerms = group.permissions || [];
    const modulePermIds = module.subPermissions.map(p => p.id);
    
    if (modulePermIds.every(id => currentPerms.includes(id)) && !checked) {
      // Remove all module perms
      setGroup({
        ...group,
        permissions: currentPerms.filter(p => !modulePermIds.includes(p))
      });
    } else if (checked) {
      // Add all module perms
      const newPerms = Array.from(new Set([...currentPerms, ...modulePermIds]));
      setGroup({ ...group, permissions: newPerms });
      // Also expand the module
      setExpandedModules(prev => ({ ...prev, [module.id]: true }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
        <DialogHeader className="p-6 bg-white dark:bg-slate-900 border-b dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <ShieldCheck size={20} />
            </div>
            <div>
              <DialogTitle className="text-xl font-black">
                 {group.id ? "Edit Role Permissions" : "New Custom Role"}
              </DialogTitle>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Granular Access Control</p>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid gap-3">
            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Identifer</Label>
            <Input
              placeholder="e.g. Senior Account Manager"
              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
              value={group.name || ""}
              onChange={(e) => setGroup({ ...group, name: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Module Permissions</Label>
            <div className="space-y-2">
              {MODULE_PERMISSIONS.map((module) => {
                const isExpanded = expandedModules[module.id];
                const currentPerms = group.permissions || [];
                const selectedCount = module.subPermissions.filter(p => currentPerms.includes(p.id)).length;
                const isAllSelected = selectedCount === module.subPermissions.length;
                const isPartiallySelected = selectedCount > 0 && selectedCount < module.subPermissions.length;

                return (
                  <div key={module.id} className={cn(
                    "border-2 rounded-2xl transition-all duration-200",
                    isExpanded ? "border-indigo-100 dark:border-indigo-900 bg-indigo-50/5" : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200"
                  )}>
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Checkbox
                          id={`module-${module.id}`}
                          checked={isAllSelected}
                          className={cn(isPartiallySelected && "data-checked:bg-white data-checked:text-indigo-600 border-indigo-200")}
                          onCheckedChange={(checked) => handleModuleToggle(module, checked as boolean)}
                        />
                        <div 
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => toggleModuleExpansion(module.id)}
                        >
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center transition-colors",
                            selectedCount > 0 ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400" : "bg-slate-50 dark:bg-slate-800 text-slate-400"
                          )}>
                            <module.icon size={18} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{module.label}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              {selectedCount} of {module.subPermissions.length} enabled
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-xl h-8 w-8 text-slate-400"
                        onClick={() => toggleModuleExpansion(module.id)}
                      >
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      </Button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-14 pb-5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 border-t border-slate-100 dark:border-slate-800 mt-1">
                            {module.subPermissions.map((sub) => (
                              <div key={sub.id} className="flex items-center space-x-2 pt-3">
                                <Checkbox
                                  id={`perm-${sub.id}`}
                                  checked={currentPerms.includes(sub.id)}
                                  onCheckedChange={(checked) => handlePermissionToggle(sub.id, checked as boolean)}
                                />
                                <Label
                                  htmlFor={`perm-${sub.id}`}
                                  className="text-xs font-bold text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 transition-colors"
                                >
                                  {sub.label}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 dark:bg-slate-900 border-t dark:border-slate-800 shrink-0">
          <Button variant="ghost" className="rounded-xl font-bold px-6" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold px-8 shadow-lg shadow-indigo-200 dark:shadow-none" onClick={onSave}>
            {group.id ? "Update Permissions" : "Create Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
