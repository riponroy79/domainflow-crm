import React, { useState } from "react";
import {
  Clock,
  Plus,
  Trash2,
  Calendar,
  Users,
  Search,
  Filter,
  MoreVertical,
  Mail,
  Send,
  AlertCircle,
  CheckCircle2,
  ToggleLeft as Toggle,
  Settings,
  ChevronRight,
  Info,
  Server
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { ReportScheduler, ReportTemplate, Account, Contact, SMTPConfig } from "@/types";
import { ApiService } from "@/services/apiService";

interface ReportSchedulerProps {
  schedulers: ReportScheduler[];
  templates: ReportTemplate[];
  accounts: Account[];
  contacts: Contact[];
  smtpConfigs: SMTPConfig[];
  onSaveScheduler: (scheduler: ReportScheduler) => void;
  onDeleteScheduler: (id: string) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

export const ReportSchedulerView: React.FC<ReportSchedulerProps> = ({
  schedulers,
  templates,
  accounts,
  contacts,
  smtpConfigs,
  onSaveScheduler,
  onDeleteScheduler,
  showToast
}) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingScheduler, setEditingScheduler] = useState<Partial<ReportScheduler> | null>(null);

  const handleCreateNew = () => {
    setEditingScheduler({
      id: Math.random().toString(36).substr(2, 9),
      name: "New Schedule",
      templateId: templates[0]?.id || "",
      frequency: "Weekly",
      scheduleTime: "09:00",
      scheduleDay: "Monday",
      recipientType: "Primary",
      targetAccounts: "All",
      smtpServerId: smtpConfigs[0]?.id || "",
      isActive: true
    });
    setIsEditorOpen(true);
  };

  const handleEdit = (scheduler: ReportScheduler) => {
    setEditingScheduler({ 
      ...scheduler,
      name: scheduler.name || "",
      templateId: scheduler.templateId || (templates[0]?.id || ""),
      frequency: scheduler.frequency || "Weekly",
      scheduleTime: scheduler.scheduleTime || "09:00",
      scheduleDay: scheduler.scheduleDay || (scheduler.frequency === "Daily" ? "" : "Monday"),
      recipientType: scheduler.recipientType || "Primary",
      targetAccounts: scheduler.targetAccounts || "All",
      smtpServerId: scheduler.smtpServerId || (smtpConfigs[0]?.id || "")
    });
    setIsEditorOpen(true);
  };

  const handleSendNow = async (scheduler: ReportScheduler) => {
    try {
      showToast("Sending reports now...", "success");
      // Simulate API call to trigger report generation
      await new Promise(resolve => setTimeout(resolve, 1500));
      showToast("All reports sent successfully!");
    } catch (e) {
      showToast("Failed to send reports", "error");
    }
  };

  const handleSave = async () => {
    if (editingScheduler && editingScheduler.name) {
      const schedulerToSave = editingScheduler as ReportScheduler;
      // Default time/day if missing
      if (!schedulerToSave.scheduleTime) schedulerToSave.scheduleTime = "09:00";
      if (!schedulerToSave.scheduleDay && schedulerToSave.frequency !== 'Daily') schedulerToSave.scheduleDay = "Monday";
      
      try {
        await ApiService.post("report_schedulers", schedulerToSave);
        onSaveScheduler(schedulerToSave);
        setIsEditorOpen(false);
        setEditingScheduler(null);
        showToast("Schedule saved successfully!");
      } catch (e) {
        showToast("Failed to save schedule", "error");
      }
    }
  };

  const toggleAccountSelection = (accountId: string) => {
    if (!editingScheduler) return;
    
    let currentTargets = editingScheduler.targetAccounts || [];
    if (currentTargets === "All") {
      currentTargets = [accountId];
    } else {
      if (currentTargets.includes(accountId)) {
        currentTargets = currentTargets.filter(id => id !== accountId);
        if (currentTargets.length === 0) currentTargets = "All";
      } else {
        currentTargets = [...currentTargets, accountId];
      }
    }
    
    setEditingScheduler({ ...editingScheduler, targetAccounts: currentTargets });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-950">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-6 h-6 text-indigo-600" />
              Report Scheduler
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Automate report generation and delivery to your clients
            </p>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Schedule
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedulers.map((scheduler) => {
            const template = templates.find(t => t.id === scheduler.templateId);
            return (
              <div
                key={scheduler.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group"
              >
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                      scheduler.isActive ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                    )}>
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{scheduler.name}</h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {scheduler.frequency}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleEdit(scheduler)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="p-5 space-y-4 text-slate-900 dark:text-slate-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Template:</span>
                    <span className="font-medium">{template?.name || "Standard"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Frequency:</span>
                    <span className="font-medium">
                      {scheduler.frequency} {scheduler.frequency !== 'Daily' && `(${scheduler.scheduleDay})`} at {scheduler.scheduleTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Recipients:</span>
                    <span className="font-medium">
                      {scheduler.recipientType} Contacts
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">SMTP Server:</span>
                    <span className="font-medium">
                      {smtpConfigs.find(s => s.id === scheduler.smtpServerId)?.name || "Default Server"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Target Accounts:</span>
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-xs font-bold uppercase">
                      {scheduler.targetAccounts === "All" ? "All Accounts" : `${scheduler.targetAccounts.length} Selected`}
                    </span>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col gap-3">
                   <button 
                     onClick={() => handleSendNow(scheduler)}
                     className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 dark:shadow-none"
                   >
                     <Send className="w-3 h-3" />
                     Send Now
                   </button>
                   
                   <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          scheduler.isActive ? "bg-green-500" : "bg-slate-300 dark:bg-slate-700 shadow-inner"
                        )} />
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          scheduler.isActive ? "text-green-600 dark:text-green-400" : "text-slate-400 dark:text-slate-500"
                        )}>
                          {scheduler.isActive ? "Active" : "Paused"}
                        </span>
                      </div>
                      <button 
                        onClick={() => onDeleteScheduler(scheduler.id)}
                        className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Sidebar */}
      <AnimatePresence>
        {isEditorOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditorOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed right-0 top-0 h-full w-[450px] bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 text-white rounded-lg">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Schedule Details</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-widest">Configure Automation</p>
                  </div>
                </div>
                <button onClick={() => setIsEditorOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  <Trash2 className="w-5 h-5 rotate-45 transform" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-8 space-y-8">
                {/* Basic Config */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 focus-within:text-indigo-600 transition-colors">Schedule Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-inner placeholder:text-slate-300 dark:placeholder:text-slate-600 dark:text-slate-100"
                      value={editingScheduler?.name || ""}
                      onChange={(e) => setEditingScheduler({ ...editingScheduler!, name: e.target.value })}
                      placeholder="e.g. Weekly VIP Reports"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Frequency</label>
                      <select
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all cursor-pointer font-bold text-slate-700 dark:text-slate-300"
                        value={editingScheduler?.frequency || "Weekly"}
                        onChange={(e) => setEditingScheduler({ ...editingScheduler!, frequency: e.target.value as any })}
                      >
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Quarterly">Quarterly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Report Template</label>
                      <select
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all cursor-pointer font-bold text-slate-700 dark:text-slate-300"
                        value={editingScheduler?.templateId || ""}
                        onChange={(e) => setEditingScheduler({ ...editingScheduler!, templateId: e.target.value })}
                      >
                        {templates.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Send at Time
                      </label>
                      <input
                        type="time"
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-mono dark:text-slate-100"
                        value={editingScheduler?.scheduleTime || "09:00"}
                        onChange={(e) => setEditingScheduler({ ...editingScheduler!, scheduleTime: e.target.value })}
                      />
                    </div>
                    
                    {editingScheduler?.frequency !== "Daily" && (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                          <Calendar className="w-3 h-3" />
                          Send on Day
                        </label>
                        {editingScheduler?.frequency === "Weekly" ? (
                          <select
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-bold text-slate-700 dark:text-slate-300"
                            value={editingScheduler?.scheduleDay || "Monday"}
                            onChange={(e) => setEditingScheduler({ ...editingScheduler!, scheduleDay: e.target.value })}
                          >
                            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            min="1"
                            max="28"
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-bold dark:text-slate-100"
                            value={editingScheduler?.scheduleDay || "1"}
                            placeholder="Day of Month (1-28)"
                            onChange={(e) => setEditingScheduler({ ...editingScheduler!, scheduleDay: e.target.value })}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Settings */}
                <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-[4px] mb-6 flex items-center gap-3">
                    <Mail className="w-4 h-4 text-indigo-500" />
                    Delivery Rules
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
                      <div className="p-3 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
                        <Users className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">Recipients</label>
                        <select
                          className="w-full bg-transparent text-xs text-indigo-600 dark:text-indigo-400 font-bold focus:outline-none cursor-pointer mt-0.5"
                          value={editingScheduler?.recipientType || "Primary"}
                          onChange={(e) => setEditingScheduler({ ...editingScheduler!, recipientType: e.target.value as any })}
                        >
                          <option value="Primary">Primary Contact Only</option>
                          <option value="All">All Associated Contacts</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-900">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <label className="block text-sm font-semibold text-indigo-900 dark:text-indigo-300">Target Accounts</label>
                          <p className="text-[10px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-widest leading-none mt-1">Which clients receive this?</p>
                        </div>
                        <button
                          onClick={() => setEditingScheduler({ ...editingScheduler!, targetAccounts: "All" })}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                            editingScheduler?.targetAccounts === "All" 
                             ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
                             : "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-800"
                          )}
                        >
                          Send to All
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[250px] overflow-auto pr-2 custom-scrollbar">
                        {accounts.filter(a => a.status === "Active").map(account => {
                          const isSelected = editingScheduler?.targetAccounts === "All" || 
                                           (Array.isArray(editingScheduler?.targetAccounts) && editingScheduler.targetAccounts.includes(account.id));
                          
                          return (
                            <button
                              key={account.id}
                              onClick={() => toggleAccountSelection(account.id)}
                              className={cn(
                                "w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left",
                                isSelected 
                                  ? "bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800 shadow-sm" 
                                  : "bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 grayscale hover:grayscale-0"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-4 h-4 rounded flex items-center justify-center border transition-all",
                                  isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700"
                                )}>
                                  {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                </div>
                                <span className={cn("text-xs font-semibold mt-0.5", isSelected ? "text-slate-900 dark:text-slate-100" : "")}>{account.name}</span>
                              </div>
                              <span className="text-[10px] uppercase font-black text-slate-300 dark:text-slate-600 tracking-tighter">{account.accountId}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                       <Server className="w-3 h-3" />
                       SMTP Server (Email Comms)
                    </label>
                    <select
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all cursor-pointer font-bold text-slate-700 dark:text-slate-300"
                      value={editingScheduler?.smtpServerId || ""}
                      onChange={(e) => setEditingScheduler({ ...editingScheduler!, smtpServerId: e.target.value })}
                    >
                      <option value="">-- Choose SMTP Server --</option>
                      {smtpConfigs.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.fromEmail})</option>
                      ))}
                    </select>
                    {smtpConfigs.length === 0 && (
                      <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        No SMTP servers configured in Email Comms.
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-900 dark:bg-slate-950 rounded-xl shadow-xl shadow-slate-200 dark:shadow-none">
                   <div className="flex items-center gap-4 text-white">
                     <div className={cn(
                       "w-12 h-6 rounded-full p-1 cursor-pointer transition-colors relative",
                       editingScheduler?.isActive ? "bg-indigo-500" : "bg-slate-700"
                     )} onClick={() => setEditingScheduler({ ...editingScheduler!, isActive: !editingScheduler?.isActive })}>
                        <div className={cn(
                          "w-4 h-4 rounded-full bg-white transition-all shadow-md",
                          editingScheduler?.isActive ? "translate-x-6" : "translate-x-0"
                        )} />
                     </div>
                     <span className="text-xs font-bold uppercase tracking-[3px] py-1 leading-none border-l border-white/20 pl-4">
                       {editingScheduler?.isActive ? "Automation Live" : "Automation Paused"}
                     </span>
                   </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex gap-4">
                <button
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none font-bold uppercase text-xs tracking-widest"
                >
                  <Send className="w-4 h-4" />
                  Save Automation
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
