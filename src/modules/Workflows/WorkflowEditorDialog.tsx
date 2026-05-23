import React, { useState, useEffect, useCallback, useMemo, createContext, useContext } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Workflow as WorkflowIcon,
  Save,
  Trash2,
  Plus,
  Play,
  X,
  Mail,
  Clock,
  AlertCircle,
  UserPlus,
  ShieldCheck,
  MessageSquare,
  Zap,
  Undo2,
  Redo2,
  LayoutDashboard,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ReactFlow, 
  Background, 
  Controls, 
  NodeProps,
  Handle,
  Position,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Workflow as WorkflowType, DynamicForm, SLA, User, Group, EmailTemplate, TaskPriority, WorkflowStepType, WorkflowNode } from "@/types";
import { cn } from "@/lib/utils";
import { ApiService } from "@/services/apiService";
import { useWorkflowStore } from "./useWorkflowStore";

const WorkflowContext = createContext<{
  forms: DynamicForm[];
  slas: SLA[];
  users: User[];
  groups: Group[];
  emailTemplates: EmailTemplate[];
}>({ forms: [], slas: [], users: [], groups: [], emailTemplates: [] });

const ActionNode = ({ data, selected }: NodeProps<WorkflowNode>) => {
  const stepConfig = data.stepConfig;
  const context = useContext(WorkflowContext);
  
  const getSubLabel = () => {
    switch (stepConfig.type) {
      case "Email": return stepConfig.config.subject || "No Template Selected";
      case "Wait": return stepConfig.config.durationMinutes ? `Wait ${stepConfig.config.durationMinutes} min` : "0 min";
      case "Task": return (stepConfig.config as any).title || "Untitled Task";
      case "AssignTo": {
         let uid = (stepConfig.config as any).userId;
         if (!uid) {
           const oldAssigneeId = (stepConfig.config as any).assigneeId;
           const oldAssignType = (stepConfig.config as any).assignType;
           if (oldAssigneeId) {
             uid = oldAssignType === "Group" ? `group_${oldAssigneeId}` : oldAssigneeId;
           }
         }
         if (!uid) return "Unassigned";

         if (typeof uid === "string" && uid.startsWith('Group:')) uid = `group_${uid.split(":")[1]}`;
         if (typeof uid === "string" && uid.startsWith('User:')) uid = uid.split(":")[1];

         if (uid.startsWith('group_')) {
            const g = context.groups?.find(g => `group_${g.id}` === uid);
            return g ? g.name : "Group";
         }
         const u = context.users?.find(u => u.id === uid);
         return u ? u.name : "Unknown User";
      }
      case "StatusUpdate": {
         const newStatus = (stepConfig.config as any).newStatus;
         return newStatus ? `Change to ${newStatus}` : "No Status Set";
      }
      case "AssignSLA": {
         const sid = (stepConfig.config as any).slaId;
         const s = context.slas?.find(s => s.id === sid);
         return s ? s.name : "No SLA Selected";
      }
      case "Form": {
         const fid = (stepConfig.config as any).formId;
         const f = context.forms?.find(f => f.id === fid);
         return f ? f.name : "No Form Selected";
      }
      case "UserInteraction": return (stepConfig.config as any).message || "No Message Sent";
      default: return stepConfig.type;
    }
  };

  const getIcon = () => {
    switch (stepConfig.type) {
      case "Email": return <Mail className="text-indigo-500" size={16} />;
      case "Wait": return <Clock className="text-amber-500" size={16} />;
      case "Task": return <AlertCircle className="text-rose-500" size={16} />;
      case "AssignTo": return <UserPlus className="text-blue-500" size={16} />;
      case "AssignSLA": return <ShieldCheck className="text-emerald-500" size={16} />;
      case "StatusUpdate": return <Zap className="text-sky-500" size={16} />;
      case "UserInteraction": return <MessageSquare className="text-amber-500" size={16} />;
      default: return <Zap className="text-slate-500" size={16} />;
    }
  };

  return (
    <div className={cn(
      "px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 shadow-sm min-w-[200px] max-w-[250px] transition-all",
      selected ? "border-indigo-500 ring-4 ring-indigo-500/10" : "border-slate-200 dark:border-slate-800"
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-indigo-500 border-2 border-white dark:border-slate-900" />
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-700">
          {getIcon()}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{data.label}</p>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5" title={getSubLabel()}>
            {getSubLabel()}
          </p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-indigo-500 border-2 border-white dark:border-slate-900" />
    </div>
  );
};

const ConditionNode = ({ data, selected }: NodeProps<WorkflowNode>) => {
  const stepConfig = data.stepConfig;
  return (
    <div className={cn(
      "px-5 py-4 rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-lg min-w-[240px] transition-all",
      selected ? "border-purple-500 ring-4 ring-purple-500/10" : "border-slate-200 dark:border-slate-800"
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-500 border-2 border-white dark:border-slate-900" />
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center mx-auto mb-2 text-purple-600 border border-purple-100 dark:border-purple-800">
          <WorkflowIcon size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Logic Branch</p>
          <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700 mt-1">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
              {stepConfig.type === 'Condition' ? `${stepConfig.config.logicalOperator} ${stepConfig.config.rules?.length || 0} Rules` : "Logic"}
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex justify-between mt-4 -mb-1 px-4 relative">
        <div className="flex flex-col items-center">
          <Badge className="bg-emerald-500 text-white border-none py-0 px-2 h-4 text-[8px] font-black uppercase mb-1">Yes</Badge>
          <Handle type="source" position={Position.Bottom} id="yes" className="!left-[25%] w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900" />
        </div>
        <div className="flex flex-col items-center">
          <Badge className="bg-rose-500 text-white border-none py-0 px-2 h-4 text-[8px] font-black uppercase mb-1">No</Badge>
          <Handle type="source" position={Position.Bottom} id="no" className="!left-[75%] w-3 h-3 bg-rose-500 border-2 border-white dark:border-slate-900" />
        </div>
      </div>
    </div>
  );
};

const RequestReviewNode = ({ data, selected }: NodeProps<WorkflowNode>) => {
  const stepConfig = data.stepConfig;
  return (
    <div className={cn(
      "px-5 py-4 rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-lg min-w-[240px] transition-all",
      selected ? "border-amber-500 ring-4 ring-amber-500/10" : "border-slate-200 dark:border-slate-800"
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-amber-500 border-2 border-white dark:border-slate-900" />
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-2 text-amber-600 border border-amber-100 dark:border-amber-800">
          <CheckCircle2 size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{data.label}</p>
          <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700 mt-1">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate">
              {(stepConfig.config as any).routedTo || "Unassigned"}
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex justify-between mt-4 -mb-1 px-4 relative">
        <div className="flex flex-col items-center">
          <Badge className="bg-emerald-500 text-white border-none py-0 px-2 h-4 text-[8px] font-black uppercase mb-1">Approve</Badge>
          <Handle type="source" position={Position.Bottom} id="approve" className="!left-[25%] w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900" />
        </div>
        <div className="flex flex-col items-center">
          <Badge className="bg-rose-500 text-white border-none py-0 px-2 h-4 text-[8px] font-black uppercase mb-1">Send Back</Badge>
          <Handle type="source" position={Position.Bottom} id="sendBack" className="!left-[75%] w-3 h-3 bg-rose-500 border-2 border-white dark:border-slate-900" />
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  Email: ActionNode,
  Task: ActionNode,
  Wait: ActionNode,
  AssignTo: ActionNode,
  AssignSLA: ActionNode,
  Form: ActionNode,
  UserInteraction: ActionNode,
  StatusUpdate: ActionNode,
  Condition: ConditionNode,
  RequestReview: RequestReviewNode,
};

interface WorkflowEditorDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedWorkflow: WorkflowType | null;
  setSelectedWorkflow: (w: WorkflowType | null) => void;
  onSave: (updated?: WorkflowType) => void;
  setIsAddStepDialogOpen: (open: boolean) => void;
  forms: DynamicForm[];
  slas: SLA[];
  users: User[];
  groups: Group[];
  emailTemplates: EmailTemplate[];
  confirmAction: (title: string, description: string, onConfirm: () => void) => void;
  theme: "light" | "dark";
}

export function WorkflowEditorDialog({
  isOpen,
  onOpenChange,
  selectedWorkflow,
  setSelectedWorkflow,
  onSave,
  setIsAddStepDialogOpen,
  forms,
  slas,
  users,
  groups,
  emailTemplates,
  confirmAction,
  theme,
}: WorkflowEditorDialogProps) {
  const store = useWorkflowStore();
  const { pastStates, futureStates, undo, redo } = useWorkflowStore.temporal.getState();

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedWorkflow && isOpen) {
      store.setNodes(selectedWorkflow.nodes || []);
      store.setEdges(selectedWorkflow.edges || []);
      useWorkflowStore.temporal.getState().clear();
      setSelectedNodeId(null);
    }
  }, [selectedWorkflow, isOpen]);

  const onNodeClick = (_: any, node: any) => {
    setSelectedNodeId(node.id);
  };

  const selectedNode = useMemo(() => store.nodes.find(n => n.id === selectedNodeId), [store.nodes, selectedNodeId]);

  const handleSaveDraft = async () => {
    if (!selectedWorkflow) return;
    
    const { isValid, warnings } = store.validateLoops();
    if (!isValid) {
      alert("Warning: " + warnings.join("\n"));
      // We can still save a draft even if invalid
    }

    let workflowToSave: WorkflowType;
    if (!selectedWorkflow.isDraft) {
      workflowToSave = {
        ...selectedWorkflow,
        id: Math.random().toString(36).substr(2, 9),
        isDraft: true,
        isActive: false,
        publishedAt: undefined,
        canonicalId: selectedWorkflow.canonicalId || selectedWorkflow.id,
        nodes: store.nodes,
        edges: store.edges,
      };
    } else {
      workflowToSave = {
        ...selectedWorkflow,
        nodes: store.nodes,
        edges: store.edges,
      };
    }
    
    await ApiService.post("workflows", workflowToSave);
    setSelectedWorkflow(workflowToSave);
    onSave(workflowToSave);
  };

  const handlePublish = async () => {
    if (!selectedWorkflow) return;

    const { isValid, warnings } = store.validateLoops();
    if (!isValid) {
      alert("Cannot publish workflows with infinite loops:\n" + warnings.join("\n"));
      return;
    }

    confirmAction(
      "Publish Workflow",
      "This will create a new live version of this workflow. All previous versions will be deactivated. Continue?",
      async () => {
        const newVersion = (selectedWorkflow.version || 0) + 1;
        const workflowToPublish: WorkflowType = {
          ...selectedWorkflow,
          id: Math.random().toString(36).substr(2, 9),
          isDraft: false,
          isActive: true,
          version: newVersion,
          publishedAt: new Date().toISOString(),
          canonicalId: selectedWorkflow.canonicalId || selectedWorkflow.id,
          nodes: store.nodes,
          edges: store.edges,
        };

        await ApiService.post("workflows", workflowToPublish);
        setSelectedWorkflow(workflowToPublish);
        onSave(workflowToPublish);
      }
    );
  };

  const deleteNode = () => {
    if (!selectedNodeId) return;
    confirmAction(
      "Remove Workflow Step",
      "Are you sure you want to delete this step from the canvas?",
      () => {
        store.deleteNode(selectedNodeId);
        setSelectedNodeId(null);
      }
    );
  };

  const onAddStep = (type: WorkflowStepType) => {
    store.addNode(type, { x: 300, y: 100 });
  };

  if (!selectedWorkflow) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[95vw] sm:!max-w-[95vw] md:!max-w-[95vw] lg:!max-w-[95vw] !w-[95vw] !h-[95vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl rounded-3xl bg-slate-50 dark:bg-slate-900">
        <div className="bg-white dark:bg-slate-950 p-6 border-b border-slate-100 dark:border-slate-800 flex-shrink-0 z-50 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                <WorkflowIcon size={24} />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold flex items-center gap-3">
                  <Input
                    value={selectedWorkflow.name}
                    onChange={(e) =>
                      setSelectedWorkflow({
                        ...selectedWorkflow,
                        name: e.target.value,
                      })
                    }
                    className="text-xl font-black h-auto p-0 border-none bg-transparent focus-visible:ring-0 w-auto min-w-[200px]"
                    placeholder="Workflow Name"
                  />
                  <Badge className={cn(
                    "border-none uppercase text-[10px] font-black tracking-widest",
                    selectedWorkflow.isDraft ? "bg-amber-500/10 text-amber-600" : "bg-emerald-500/10 text-emerald-600"
                  )}>
                    {selectedWorkflow.isDraft ? "Draft" : `Version ${selectedWorkflow.version}`}
                  </Badge>
                </DialogTitle>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter">
                  Visual Logic Architect • {store.nodes.length} Components
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-800 pr-4 mr-2">
              <Button variant="ghost" size="icon" onClick={() => undo()} disabled={pastStates.length === 0} title="Undo">
                <Undo2 size={18} />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => redo()} disabled={futureStates.length === 0} title="Redo">
                <Redo2 size={18} />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => store.layoutNodes()} title="Auto Layout">
                <LayoutDashboard size={18} />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Select onValueChange={(val: any) => onAddStep(val)}>
                <SelectTrigger className="w-[180px] h-10 rounded-xl">
                  <SelectValue placeholder="Add Component" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Wait">Wait</SelectItem>
                  <SelectItem value="Condition">Condition</SelectItem>
                  <SelectItem value="Task">Task</SelectItem>
                  <SelectItem value="StatusUpdate">Status Update</SelectItem>
                  <SelectItem value="AssignTo">Assign To</SelectItem>
                  <SelectItem value="AssignSLA">Assign SLA</SelectItem>
                  <SelectItem value="Form">Form</SelectItem>
                  <SelectItem value="UserInteraction">User Interaction</SelectItem>
                  <SelectItem value="RequestReview">Request Review</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="rounded-xl border-slate-200 h-10 px-6 font-bold text-slate-600 dark:text-slate-400"
                onClick={handleSaveDraft}
              >
                <Save size={16} className="mr-2" /> Save Draft
              </Button>
              <Button
                variant="outline"
                className="rounded-xl border-emerald-200 hover:bg-emerald-50 text-emerald-600 h-10 px-6 font-bold"
                onClick={handlePublish}
              >
                <Play size={16} className="mr-2" /> Publish Live
              </Button>
            </div>
          </div>
        </div>

        <WorkflowContext.Provider value={{ forms, slas, users, groups, emailTemplates }}>
          <div className="flex-1 relative overflow-hidden flex">
            <div className="flex-1 w-full h-full min-h-0">
              <ReactFlow
                nodes={store.nodes}
              edges={store.edges}
              onNodesChange={store.onNodesChange}
              onEdgesChange={store.onEdgesChange}
              onConnect={store.onConnect}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              className="bg-slate-50 dark:bg-slate-950"
            >
              <Background color={theme === 'dark' ? '#1e293b' : '#cbd5e1'} gap={20} size={1} />
              <Controls className="!bg-white dark:!bg-slate-900 !shadow-2xl !border-none !rounded-xl overflow-hidden !fill-slate-900 dark:!fill-white" />
              <Panel position="bottom-right" className="bg-white/80 dark:bg-slate-950/80 backdrop-blur-md p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl mb-4 mr-4">
                 <div className="flex items-center gap-4 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-indigo-500" />
                      <span className="text-[10px] font-black text-slate-500">Action</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="text-[10px] font-black text-slate-500">Logic</span>
                    </div>
                 </div>
              </Panel>
            </ReactFlow>
          </div>

          <AnimatePresence>
            {selectedNode && (
              <motion.div 
                initial={{ x: 400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 400, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-[400px] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500">
                      <Zap size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tighter">Configure Step</h3>
                      <p className="text-[10px] font-bold text-slate-400 tracking-widest">{selectedNode.data.stepConfig.type}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setSelectedNodeId(null)}>
                    <X size={20} />
                  </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                         <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Node Label</Label>
                         <Input
                           value={selectedNode.data.label}
                           onChange={(e) => store.updateNodeData(selectedNode.id, { label: e.target.value })}
                           className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                         />
                      </div>

                      <div className="space-y-2">
                         <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Step Description / Purpose</Label>
                         <Input
                           value={selectedNode.data.description || ""}
                           onChange={(e) => store.updateNodeData(selectedNode.id, { description: e.target.value })}
                           className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                           placeholder="e.g. This step notifies the manager..."
                         />
                      </div>
                      
                      {selectedNode.data.stepConfig.type === "Email" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Template</Label>
                            <Select
                              value={selectedNode.data.stepConfig.config.subject || ""}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Email", config: { ...selectedNode.data.stepConfig.config as any, subject: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Choose a template subject..." />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                {emailTemplates.map(t => (
                                  <SelectItem key={t.id} value={t.subject} className="rounded-xl py-3 font-bold">{t.subject}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "Task" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Task Title</Label>
                            <Input
                              value={(selectedNode.data.stepConfig.config as any).title || ""}
                              onChange={(e) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Task", config: { ...selectedNode.data.stepConfig.config as any, title: e.target.value } as any } })}
                              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                              placeholder="Follow up with prospect"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Priority</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).priority || "Medium"}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Task", config: { ...selectedNode.data.stepConfig.config as any, priority: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Priority Level" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="High" className="rounded-xl py-3 font-bold">High</SelectItem>
                                <SelectItem value="Medium" className="rounded-xl py-3 font-bold">Medium</SelectItem>
                                <SelectItem value="Low" className="rounded-xl py-3 font-bold">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "Wait" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Wait Duration (Minutes)</Label>
                            <Input
                              type="number"
                              value={(selectedNode.data.stepConfig.config as any).durationMinutes || ""}
                              onChange={(e) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Wait", config: { ...selectedNode.data.stepConfig.config as any, durationMinutes: parseInt(e.target.value, 10) } as any } })}
                              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                            />
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "StatusUpdate" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Entity Type</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).entityType || "Lead"}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "StatusUpdate", config: { ...selectedNode.data.stepConfig.config as any, entityType: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Entity Type" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="Lead" className="rounded-xl py-3 font-bold">Lead</SelectItem>
                                <SelectItem value="Deal" className="rounded-xl py-3 font-bold">Deal</SelectItem>
                                <SelectItem value="Account" className="rounded-xl py-3 font-bold">Account</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">New Status</Label>
                            <Input
                              value={(selectedNode.data.stepConfig.config as any).newStatus || ""}
                              onChange={(e) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "StatusUpdate", config: { ...selectedNode.data.stepConfig.config as any, newStatus: e.target.value } as any } })}
                              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                              placeholder="e.g. Contacted, Qualified..."
                            />
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "AssignSLA" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Select SLA</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).slaId || ""}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "AssignSLA", config: { ...selectedNode.data.stepConfig.config as any, slaId: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Choose an SLA...">
                                  {(() => {
                                    const v = (selectedNode.data.stepConfig.config as any).slaId;
                                    if (!v) return undefined;
                                    return slas.find(s => s.id === v)?.name || v;
                                  })()}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                {slas.map(s => (
                                  <SelectItem key={s.id} value={s.id} className="rounded-xl py-3 font-bold">{s.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "AssignTo" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Assign to User or Group</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).userId || ""}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "AssignTo", config: { ...selectedNode.data.stepConfig.config as any, userId: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Select user or group...">
                                  {(() => {
                                    let v = (selectedNode.data.stepConfig.config as any).userId;
                                    if (!v) {
                                      const oldAssigneeId = (selectedNode.data.stepConfig.config as any).assigneeId;
                                      const oldAssignType = (selectedNode.data.stepConfig.config as any).assignType;
                                      if (oldAssigneeId) {
                                        v = oldAssignType === "Group" ? `group_${oldAssigneeId}` : oldAssigneeId;
                                      } else {
                                        return undefined;
                                      }
                                    }

                                    if (typeof v === "string" && v.startsWith('Group:')) v = `group_${v.split(":")[1]}`;
                                    if (typeof v === "string" && v.startsWith('User:')) v = v.split(":")[1];

                                    if (typeof v === "string" && v.startsWith('group_')) {
                                      return groups.find(g => `group_${g.id}` === v)?.name || "Group";
                                    }
                                    return users.find(u => u.id === v)?.name || v;
                                  })()}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl max-h-[300px]">
                                {users.length > 0 && <div className="px-2 py-1 text-xs font-bold text-slate-400 uppercase">Users</div>}
                                {users.map(u => (
                                  <SelectItem key={u.id} value={u.id} className="rounded-xl py-2 font-bold">{u.name}</SelectItem>
                                ))}
                                {groups.length > 0 && <div className="px-2 py-1 mt-2 text-xs font-bold text-slate-400 uppercase">Groups</div>}
                                {groups.map(g => (
                                  <SelectItem key={g.id} value={`group_${g.id}`} className="rounded-xl py-2 font-bold">{g.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "Form" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Form</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).formId || ""}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Form", config: { ...selectedNode.data.stepConfig.config as any, formId: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Choose a form...">
                                  {(() => {
                                    const v = (selectedNode.data.stepConfig.config as any).formId;
                                    if (!v) return undefined;
                                    return forms.find(f => f.id === v)?.name || v;
                                  })()}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                {forms.map(f => (
                                  <SelectItem key={f.id} value={f.id} className="rounded-xl py-3 font-bold">{f.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "Condition" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Logical Operator</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).logicalOperator || "AND"}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "Condition", config: { ...selectedNode.data.stepConfig.config as any, logicalOperator: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Logical Operator" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="AND" className="rounded-xl py-3 font-bold">Match ALL conditions (AND)</SelectItem>
                                <SelectItem value="OR" className="rounded-xl py-3 font-bold">Match ANY condition (OR)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                             <p className="text-xs text-slate-500">Note: Complex condition rules setup can be managed via the Advanced Logic builder.</p>
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "UserInteraction" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Interaction Message</Label>
                            <Input
                              value={(selectedNode.data.stepConfig.config as any).message || ""}
                              onChange={(e) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "UserInteraction", config: { ...selectedNode.data.stepConfig.config as any, message: e.target.value } as any } })}
                              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                              placeholder="Please approve or reject this request."
                            />
                          </div>
                        </div>
                      )}

                      {selectedNode.data.stepConfig.type === "RequestReview" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Route Review To</Label>
                            <Select
                              value={(selectedNode.data.stepConfig.config as any).routedTo || ""}
                              onValueChange={(v) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "RequestReview", config: { ...selectedNode.data.stepConfig.config as any, routedTo: v } as any } })}
                            >
                              <SelectTrigger className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold">
                                <SelectValue placeholder="Select who reviews..." />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="Initiating User" className="rounded-xl py-3 font-bold">Initiating User</SelectItem>
                                <SelectItem value="Immediate Manager" className="rounded-xl py-3 font-bold">Immediate Manager</SelectItem>
                                <SelectItem value="System Admin" className="rounded-xl py-3 font-bold">System Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Instructions</Label>
                            <Input
                              value={(selectedNode.data.stepConfig.config as any).instructions || ""}
                              onChange={(e) => store.updateNodeData(selectedNode.id, { stepConfig: { type: "RequestReview", config: { ...selectedNode.data.stepConfig.config as any, instructions: e.target.value } as any } })}
                              className="h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 font-bold"
                              placeholder="Please review these changes..."
                            />
                          </div>
                        </div>
                      )}

                      {/* Loop Limits (Circuit Breaker) */}
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <Label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">Maximum Loop Count</Label>
                        <Input 
                            type="number"
                            value={selectedNode.data.executionLimits?.maxLoopCount || 5}
                            onChange={(e) => store.updateNodeData(selectedNode.id, { executionLimits: { maxLoopCount: parseInt(e.target.value, 10) } })}
                        />
                        <p className="text-[10px] text-slate-500 mt-2">Safety circuit breaker. Halts execution if visited more than this amount of times.</p>
                      </div>

                   </div>
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-slate-900">
                  <Button 
                    variant="destructive" 
                    className="w-full rounded-2xl h-12 font-bold shadow-lg shadow-rose-500/20"
                    onClick={deleteNode}
                  >
                    <Trash2 size={16} className="mr-2" /> Delete Component
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </WorkflowContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
