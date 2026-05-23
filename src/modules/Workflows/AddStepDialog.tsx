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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Plus,
  Mail,
  Check,
  ChevronsUpDown,
  Clock,
  Shield,
  FileText,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { TaskPriority, User, EmailTemplate, SLA, DynamicForm } from "@/types";

interface AddStepDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  newStepType: string;
  setNewStepType: (type: string) => void;
  newStepConfig: string;
  setNewStepConfig: (config: string) => void;
  newStepPriority: TaskPriority;
  setNewStepPriority: (priority: TaskPriority) => void;
  emailTemplates: EmailTemplate[];
  users: User[];
  groups: any[];
  slas: SLA[];
  forms?: DynamicForm[];
  isEmailSearchOpen: boolean;
  setIsEmailSearchOpen: (open: boolean) => void;
  onSave: () => void;
}

export const AddStepDialog: React.FC<AddStepDialogProps> = ({
  isOpen,
  onOpenChange,
  newStepType,
  setNewStepType,
  newStepConfig,
  setNewStepConfig,
  newStepPriority,
  setNewStepPriority,
  emailTemplates,
  users,
  groups,
  slas,
  forms = [],
  isEmailSearchOpen,
  setIsEmailSearchOpen,
  onSave,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-[450px] p-0 border-none rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white relative">
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <Plus size={20} className="text-white" strokeWidth={3} />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">
                New Automation Step
              </DialogTitle>
              <DialogDescription className="text-indigo-100 text-xs mt-0.5">
                Extend your workflow with fresh logic.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6 bg-white dark:bg-slate-950">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Action Type
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between h-11 rounded-xl bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800"
                  >
                    {[
                      { value: "Email", label: "Email Dispatch" },
                      { value: "Task", label: "Task Generation" },
                      { value: "Wait", label: "Timed Delay" },
                      { value: "StatusUpdate", label: "Status Transition" },
                      { value: "AssignSLA", label: "SLA Assignment" },
                      { value: "AssignTo", label: "Team Assignment" },
                      { value: "Condition", label: "Conditional Branch" },
                      { value: "UserInteraction", label: "Wait for Approval" },
                      { value: "Form", label: "Form Submission" },
                    ].find((t) => t.value === newStepType)?.label || "Select action type..."}
                    <ChevronsUpDown size={16} className="opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0 rounded-xl shadow-2xl border-slate-200" align="start">
                  <Command>
                    <CommandInput placeholder="Search action type..." className="h-11" />
                    <CommandList>
                      <CommandEmpty>No action type found.</CommandEmpty>
                      <CommandGroup>
                        {[
                          { value: "Email", label: "Email Dispatch" },
                          { value: "Task", label: "Task Generation" },
                          { value: "Wait", label: "Timed Delay" },
                          { value: "StatusUpdate", label: "Status Transition" },
                          { value: "AssignSLA", label: "SLA Assignment" },
                          { value: "AssignTo", label: "Team Assignment" },
                          { value: "Condition", label: "Conditional Branch" },
                          { value: "UserInteraction", label: "Wait for Approval" },
                          { value: "Form", label: "Form Submission" },
                        ].map((type) => (
                          <CommandItem
                            key={type.value}
                            value={type.label}
                            onSelect={() => {
                              setNewStepType(type.value);
                              setNewStepConfig("");
                            }}
                            className="rounded-lg m-1"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                newStepType === type.value ? "opacity-100 text-indigo-500" : "opacity-0"
                              )}
                            />
                            {type.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={newStepType}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {newStepType === "Email" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Select Template
                    </Label>
                    <Popover
                      open={isEmailSearchOpen}
                      onOpenChange={setIsEmailSearchOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between h-11 rounded-xl bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-2">
                            <Mail size={16} className="text-indigo-500" />
                            <span className="truncate max-w-[200px]">
                              {newStepConfig
                                ? emailTemplates.find(
                                    (t) => t.name === newStepConfig,
                                  )?.name
                                : "Choose a template..."}
                            </span>
                          </div>
                          <ChevronsUpDown size={16} className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-[300px] p-0 rounded-xl shadow-2xl border-slate-200"
                        align="start"
                      >
                        <Command>
                          <CommandInput
                            placeholder="Search templates..."
                            className="h-11"
                          />
                          <CommandList>
                            <CommandEmpty>No template found.</CommandEmpty>
                            <CommandGroup>
                              {emailTemplates
                                .filter((t) => t.isActive)
                                .map((t) => (
                                  <CommandItem
                                    key={t.id}
                                    value={t.name}
                                    onSelect={(currentValue) => {
                                      setNewStepConfig(currentValue);
                                      setIsEmailSearchOpen(false);
                                    }}
                                    className="rounded-lg m-1"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        newStepConfig === t.name
                                          ? "opacity-100 text-indigo-500"
                                          : "opacity-0",
                                      )}
                                    />
                                    {t.name}
                                  </CommandItem>
                                ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                {newStepType === "AssignTo" && (
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="flex-1 space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Type
                        </Label>
                        <Select
                          value={newStepConfig.split(":")[0] || "User"}
                          onValueChange={(v) => setNewStepConfig(v + ":")}
                        >
                          <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="User">Individual</SelectItem>
                            <SelectItem value="Group">Team/Group</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex-[2] space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Target
                        </Label>
                        <Popover
                          open={isEmailSearchOpen}
                          onOpenChange={setIsEmailSearchOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between h-11 rounded-xl bg-slate-50 border-slate-200"
                            >
                              <span className="truncate">
                                {newStepConfig.split(":")[1]
                                  ? newStepConfig.split(":")[0] === "Group"
                                    ? groups.find(
                                        (g) =>
                                          g.id === newStepConfig.split(":")[1],
                                      )?.name
                                    : users.find(
                                        (u) =>
                                          u.id === newStepConfig.split(":")[1],
                                      )?.name
                                  : `Select ${
                                      newStepConfig.split(":")[0] || "User"
                                    }...`}
                              </span>
                              <ChevronsUpDown
                                size={16}
                                className="opacity-50"
                              />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[240px] p-0 rounded-xl shadow-2xl border-slate-200"
                            align="end"
                          >
                            <Command>
                              <CommandInput
                                placeholder={`Search ${
                                  newStepConfig.split(":")[0] || "User"
                                }s...`}
                                className="h-11"
                              />
                              <CommandList>
                                <CommandEmpty>No results found.</CommandEmpty>
                                <CommandGroup>
                                  {(newStepConfig.split(":")[0] === "Group"
                                    ? groups
                                    : users.filter((u) => u.status === "Active")
                                  ).map((item: any) => (
                                    <CommandItem
                                      key={item.id}
                                      value={item.name}
                                      onSelect={() => {
                                        setNewStepConfig(
                                          newStepConfig.split(":")[0] +
                                            ":" +
                                            item.id,
                                        );
                                        setIsEmailSearchOpen(false);
                                      }}
                                      className="rounded-lg m-1"
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          newStepConfig.split(":")[1] ===
                                            item.id
                                            ? "opacity-100 text-indigo-500"
                                            : "opacity-0",
                                        )}
                                      />
                                      {item.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>
                )}

                {newStepType === "Wait" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Delay Period
                    </Label>
                    <div className="relative">
                      <Clock
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300"
                        size={18}
                      />
                      <Input
                        placeholder="e.g., 2 days"
                        value={newStepConfig}
                        onChange={(e) => setNewStepConfig(e.target.value)}
                        className="h-11 rounded-xl pl-10 bg-slate-50 border-slate-200"
                      />
                    </div>
                  </div>
                )}

                {newStepType === "Task" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                        Task Title
                      </Label>
                      <Input
                        placeholder="e.g., Final courtesy call"
                        value={newStepConfig}
                        onChange={(e) => setNewStepConfig(e.target.value)}
                        className="h-11 rounded-xl bg-slate-50 border-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                        Priority Level
                      </Label>
                      <Select
                        value={newStepPriority}
                        onValueChange={(v: TaskPriority) =>
                          setNewStepPriority(v)
                        }
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="High" className="rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-red-500" />
                              Emergency High
                            </div>
                          </SelectItem>
                          <SelectItem value="Medium" className="rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-orange-500" />
                              Standard Medium
                            </div>
                          </SelectItem>
                          <SelectItem value="Low" className="rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-blue-500" />
                              Background Low
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {newStepType === "StatusUpdate" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Destination Status
                    </Label>
                    <Select
                      value={newStepConfig || "Qualified"}
                      onValueChange={setNewStepConfig}
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 shadow-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="Qualified" className="rounded-lg">
                          Qualified
                        </SelectItem>
                        <SelectItem value="Contacted" className="rounded-lg">
                          Contacted
                        </SelectItem>
                        <SelectItem value="Lost" className="rounded-lg">
                          Lost
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {newStepType === "Condition" && (
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                      <Zap size={16} className="text-indigo-600" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-indigo-900">Branching Logic</p>
                      <p className="text-[11px] text-indigo-600 font-medium">
                        Adds an IF/ELSE branch. You can configure complex AND/OR rules after appending this step.
                      </p>
                    </div>
                  </div>
                )}

                {newStepType === "AssignSLA" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Service Level
                    </Label>
                    <Select value={newStepConfig} onValueChange={setNewStepConfig}>
                      <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 shadow-none">
                        <SelectValue>
                          {newStepConfig ? (
                            slas.find((s) => s.id === newStepConfig)?.name +
                            " (" +
                            (slas.find((s) => s.id === newStepConfig)?.type || "") +
                            ")"
                          ) : (
                            "Pick a policy..."
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {slas.map((sla) => (
                          <SelectItem
                            key={sla.id}
                            value={sla.id}
                            className="rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <Shield
                                size={14}
                                className={cn(
                                  sla.type === "Urgent"
                                    ? "text-red-500"
                                    : "text-emerald-500",
                                )}
                              />
                              {sla.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {newStepType === "Form" && (
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Select Form
                    </Label>
                    <Select value={newStepConfig} onValueChange={setNewStepConfig}>
                      <SelectTrigger className="h-11 rounded-xl bg-slate-50 border-slate-200 shadow-none">
                        <SelectValue>
                          {newStepConfig ? (
                            forms.find((f) => f.id === newStepConfig)?.name || "Unknown Form"
                          ) : (
                            "Choose a form..."
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {forms.map((form) => (
                          <SelectItem
                            key={form.id}
                            value={form.id}
                            className="rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <FileText size={14} className="text-indigo-500" />
                              {form.name}
                            </div>
                          </SelectItem>
                        ))}
                        {forms.length === 0 && (
                          <div className="p-3 text-sm text-slate-500 text-center">No forms available</div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <DialogFooter className="bg-slate-50/50 dark:bg-slate-900/50 p-6 -mx-6 -mb-6 border-t dark:border-slate-800 gap-3 mt-6">
            <Button
              variant="outline"
              className="flex-1 h-12 rounded-2xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none font-bold"
              onClick={onSave}
            >
              Append Step
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
