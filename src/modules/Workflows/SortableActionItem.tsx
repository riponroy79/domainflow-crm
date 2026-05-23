import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, Mail as MailIcon, Clock, User as UserIcon, UserPlus, ShieldCheck, MessageSquare, AlertCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectSeparator } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CommandGroup } from "@/components/ui/command";
import { WorkflowAction, EmailTemplate, User, Group, DynamicForm, TaskPriority } from "@/types";
import { cn } from "@/lib/utils";

export function SortableActionItem({
  action,
  idx,
  isLast,
  emailTemplates,
  users,
  groups,
  forms,
  onUpdateAction,
  onDeleteAction,
  confirmAction,
}: {
  action: WorkflowAction;
  idx: number;
  isLast: boolean;
  emailTemplates: EmailTemplate[];
  users: User[];
  groups: Group[];
  forms: DynamicForm[];
  onUpdateAction: (id: string, updates: Partial<WorkflowAction>) => void;
  onDeleteAction: (id: string) => void;
  confirmAction: (title: string, desc: string, onConfirm: () => void) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: action.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case "Email": return <MailIcon className="text-indigo-500" size={18} />;
      case "Wait": return <Clock className="text-amber-500" size={18} />;
      case "Task": return <AlertCircle className="text-rose-500" size={18} />;
      case "AssignTo": return <UserPlus className="text-blue-500" size={18} />;
      case "UpdateStatus": return <ShieldCheck className="text-emerald-500" size={18} />;
      case "Condition": return <Plus className="text-purple-500" size={18} />;
      case "UserInteraction": return <MessageSquare className="text-sky-500" size={18} />;
      default: return <Plus className="text-slate-500" size={18} />;
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {!isLast && (
        <div className="absolute left-[33px] top-[70px] bottom-[-20px] w-0.5 bg-slate-200 dark:bg-slate-800 z-0" />
      )}
      
      <div className="relative z-10 flex gap-4 items-start p-5 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-all group-hover:border-indigo-200 dark:group-hover:border-indigo-900">
        <div {...attributes} {...listeners} className="mt-2 cursor-grab active:cursor-grabbing text-slate-300 group-hover:text-slate-400 transition-colors">
          <GripVertical size={20} />
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                {getActionIcon(action.type)}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Step {idx + 1}: {action.type}
                  {action.priority && (
                    <Badge variant="outline" className={cn(
                      "text-[10px] uppercase tracking-wider font-extrabold px-2 py-0",
                      action.priority === "High" ? "border-rose-200 bg-rose-50 text-rose-600" :
                      action.priority === "Medium" ? "border-amber-200 bg-amber-50 text-amber-600" :
                      "border-emerald-200 bg-emerald-50 text-emerald-600"
                    )}>
                      {action.priority}
                    </Badge>
                  )}
                </h4>
                <p className="text-xs text-slate-500 font-medium capitalize">
                  {action.type === "Condition" ? "Branching Logic" : "Automated Workflow Step"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => confirmAction(
                "Delete Workflow Step",
                "Are you sure you want to remove this step? This cannot be undone.",
                () => onDeleteAction(action.id)
              )}
              className="opacity-0 group-hover:opacity-100 h-8 w-8 text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all"
            >
              <Trash2 size={16} />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {action.type === "Email" && (
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
                  Email Template
                  <span className="group/tooltip relative flex items-center ml-1">
                    <Info size={12} className="text-slate-400 cursor-help" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/tooltip:block w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg z-50 text-center normal-case tracking-normal">
                      Templates can use {"{{"}field_id{"}}"} for dynamic form data insertion
                    </span>
                  </span>
                </Label>
                <Select
                  value={action.config.template || ""}
                  onValueChange={(v) => onUpdateAction(action.id, { config: { ...action.config, template: v } })}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold">
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                    {emailTemplates.map(t => (
                      <SelectItem key={t.id} value={t.name} className="rounded-lg py-2 font-bold">{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {action.type === "Wait" && (
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Wait Duration</Label>
                <Input
                  value={action.config.duration}
                  placeholder="e.g. 1 day, 2 hours"
                  onChange={(e) => onUpdateAction(action.id, { config: { ...action.config, duration: e.target.value } })}
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold"
                />
              </div>
            )}

            {action.type === "Task" && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
                    Task Title
                    <span className="group/tooltip relative flex items-center ml-1">
                      <Info size={12} className="text-slate-400 cursor-help" />
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/tooltip:block w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-lg z-50 text-center normal-case tracking-normal">
                        Use {"{{"}field_id{"}}"} to insert form data dynamically
                      </span>
                    </span>
                  </Label>
                  <Input
                    value={action.config.title || ""}
                    placeholder="Task details..."
                    onChange={(e) => onUpdateAction(action.id, { config: { ...action.config, title: e.target.value } })}
                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Priority</Label>
                  <Select
                    value={action.priority || "Medium"}
                    onValueChange={(v: TaskPriority) => onUpdateAction(action.id, { priority: v })}
                  >
                    <SelectTrigger className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                      <SelectItem value="High" className="rounded-lg py-2 font-bold text-rose-600">High</SelectItem>
                      <SelectItem value="Medium" className="rounded-lg py-2 font-bold text-amber-600">Medium</SelectItem>
                      <SelectItem value="Low" className="rounded-lg py-2 font-bold text-emerald-600">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {action.type === "AssignTo" && (
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Assign To</Label>
                <Select
                  value={`${action.config.assignType || "User"}:${action.config.assigneeId || ""}`}
                  onValueChange={(v) => {
                    const [type, id] = v.split(":");
                    onUpdateAction(action.id, { config: { ...action.config, assignType: type, assigneeId: id } });
                  }}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold">
                    <SelectValue placeholder="Select assignee">
                      {action.config.assigneeId ? (
                        action.config.assignType === "Group"
                          ? `Team: ${groups.find(g => g.id === action.config.assigneeId)?.name || action.config.assigneeId}`
                          : `${users.find(u => u.id === action.config.assigneeId)?.name || action.config.assigneeId}`
                      ) : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                    <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Groups</div>
                    {groups.map(g => (
                      <SelectItem key={g.id} value={`Group:${g.id}`} className="rounded-lg py-2 font-bold">Group: {g.name}</SelectItem>
                    ))}
                    <SelectSeparator />
                    <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Users</div>
                    {users.map(u => (
                      <SelectItem key={u.id} value={`User:${u.id}`} className="rounded-lg py-2 font-bold">{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {action.type === "StatusUpdate" && (
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">New Status</Label>
                <Input
                  value={action.config.status || ""}
                  placeholder="e.g. Qualified, In-Review"
                  onChange={(e) => onUpdateAction(action.id, { config: { ...action.config, status: e.target.value } })}
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-10 rounded-xl text-sm font-bold"
                />
              </div>
            )}

            {action.type === "UserInteraction" && (
              <div className="space-y-1.5 col-span-2 capitalize">
                <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Interactive Form Trigger</Label>
                <Select
                  value={action.formId || "none"}
                  onValueChange={(v) => onUpdateAction(action.id, { formId: v })}
                >
                  <SelectTrigger className={cn("w-full bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-12 rounded-xl text-sm font-bold transition-all", action.formId && action.formId !== "none" && "border-indigo-400 bg-indigo-50/10 text-indigo-600")}>
                    <SelectValue placeholder="No form linked">
                      {action.formId && action.formId !== "none" ? (forms.find(f => f.id === action.formId)?.name || action.formId) : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-slate-200 shadow-2xl">
                    <SelectItem value="none" className="rounded-xl py-2.5 font-bold italic opacity-60">None (Optional)</SelectItem>
                    {forms.filter(f => f.isActive).map(f => (
                      <SelectItem key={f.id} value={f.id} className="rounded-xl py-2.5 font-bold">
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {action.type === "Condition" && (
              <div className="col-span-2 space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Branching Conditions</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Logic:</span>
                    <div className="flex bg-white dark:bg-slate-900 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                      <button
                        onClick={() => onUpdateAction(action.id, { config: { ...action.config, logicalOperator: 'AND' } })}
                        className={cn(
                          "px-3 py-1 text-[10px] font-bold rounded-md transition-all",
                          (action.config.logicalOperator || 'AND') === 'AND' ? "bg-indigo-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        AND
                      </button>
                      <button
                        onClick={() => onUpdateAction(action.id, { config: { ...action.config, logicalOperator: 'OR' } })}
                        className={cn(
                          "px-3 py-1 text-[10px] font-bold rounded-md transition-all",
                          action.config.logicalOperator === 'OR' ? "bg-indigo-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        OR
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {(action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : [])).map((rule: any, ruleIdx: number) => (
                    <div key={ruleIdx} className="flex gap-2 items-center">
                      <Input
                        value={rule.field || ""}
                        placeholder="Field Name"
                        onChange={(e) => {
                          const currentRules = (action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : []));
                          const newRules = [...currentRules];
                          newRules[ruleIdx] = { ...newRules[ruleIdx], field: e.target.value };
                          onUpdateAction(action.id, { config: { ...action.config, rules: newRules } });
                        }}
                        className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-sm font-bold"
                      />
                      <Select
                        value={rule.operator || "equals"}
                        onValueChange={(v) => {
                          const currentRules = (action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : []));
                          const newRules = [...currentRules];
                          newRules[ruleIdx] = { ...newRules[ruleIdx], operator: v };
                          onUpdateAction(action.id, { config: { ...action.config, rules: newRules } });
                        }}
                      >
                        <SelectTrigger className="h-9 w-[180px] bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-sm font-bold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="equals">Equals</SelectItem>
                          <SelectItem value="not_equals">Not Equals</SelectItem>
                          <SelectItem value="contains">Contains</SelectItem>
                          <SelectItem value="not_contains">Not Contains</SelectItem>
                          <SelectItem value="greater_than">Greater Than</SelectItem>
                          <SelectItem value="less_than">Less Than</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        value={rule.value || ""}
                        placeholder="Value"
                        onChange={(e) => {
                          const currentRules = (action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : []));
                          const newRules = [...currentRules];
                          newRules[ruleIdx] = { ...newRules[ruleIdx], value: e.target.value };
                          onUpdateAction(action.id, { config: { ...action.config, rules: newRules } });
                        }}
                        className="h-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-sm font-bold"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const currentRules = (action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : []));
                          const newRules = currentRules.filter((_: any, i: number) => i !== ruleIdx);
                          onUpdateAction(action.id, { config: { ...action.config, rules: newRules, field: undefined, operator: undefined, value: undefined } });
                        }}
                        className="h-9 w-9 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-dashed border-slate-300 h-9 font-bold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl"
                    onClick={() => {
                      const currentRules = (action.config.rules || (action.config.field ? [{ field: action.config.field, operator: action.config.operator || 'equals', value: action.config.value || '' }] : []));
                      const newRules = [...currentRules, { field: "", operator: "equals", value: "" }];
                      onUpdateAction(action.id, { config: { ...action.config, rules: newRules, field: undefined, operator: undefined, value: undefined } });
                    }}
                  >
                    <Plus size={14} className="mr-2" /> Add Rule
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
