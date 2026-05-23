import React, { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  Send,
  Calendar,
  Layout,
  Clock,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Edit,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { GeneratedReport, Account, ReportTemplate, Contact, SMTPConfig } from "@/types";
import { ApiService } from "@/services/apiService";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SendReportModal } from "./SendReportModal";

interface ReportsViewProps {
  reports: GeneratedReport[];
  accounts: Account[];
  templates: ReportTemplate[];
  contacts: Contact[];
  smtpConfigs: SMTPConfig[];
  onAddReport: () => void;
  onGenerateReport: (accountId: string, templateId: string, id?: string) => void;
  onViewReport: (report: GeneratedReport) => void;
  onUpdateReport: (report: GeneratedReport) => void;
  onDeleteReport: (id: string) => void;
  onBulkDeleteReports: (ids: string[]) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
  confirmAction: (title: string, desc: string, action: () => void) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  reports,
  accounts,
  templates,
  contacts,
  smtpConfigs,
  onAddReport,
  onGenerateReport,
  onViewReport,
  onUpdateReport,
  onDeleteReport,
  onBulkDeleteReports,
  showToast,
  confirmAction
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [reportToSend, setReportToSend] = useState<GeneratedReport | null>(null);

  const handleGenerate = () => {
    if (!selectedAccountId || !selectedTemplateId) {
      showToast("Please select both an account and a template", "error");
      return;
    }
    
    onGenerateReport(selectedAccountId, selectedTemplateId, editingReportId || undefined);
    setIsGenerateModalOpen(false);
    setSelectedAccountId("");
    setSelectedTemplateId("");
    setEditingReportId(null);
  };

  const handleSendReport = (emails: string[], smtpServerId: string) => {
    if (!reportToSend) return;
    
    showToast(`Sending report to ${emails.length} recipients...`, "success");
    
    // Simulate API call
    setTimeout(() => {
      onUpdateReport({
        ...reportToSend,
        status: "Sent",
        smtpServerId
      });
      setIsSendModalOpen(false);
      showToast("Report sent successfully!");
    }, 1500);
  };

  const handleExport = () => {
    if (filteredReports.length === 0) {
      showToast("No reports to export", "error");
      return;
    }

    const headers = ["Account", "Template", "Date", "Status"];
    const csvContent = [
      headers.join(","),
      ...filteredReports.map(r => {
        const account = accounts.find(a => a.id === r.accountId);
        const template = templates.find(t => t.id === r.templateId);
        return [
          account?.name || "Unknown",
          template?.name || "Unknown",
          r.date,
          r.status
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `reports_export_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Reports exported successfully");
  };

  const handleBulkDelete = () => {
    onBulkDeleteReports(selectedIds);
    setSelectedIds([]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredReports.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReports.map(r => r.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const filteredReports = reports.filter(report => {
    const account = accounts.find(a => a.id === report.accountId);
    const template = templates.find(t => t.id === report.templateId);
    
    const matchesSearch = account?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          template?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "All" || report.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-950">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 tracking-tight uppercase">
              <FileText className="w-6 h-6 text-indigo-600" />
              Client Reports
            </h1>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
              Generated performance analytics
            </p>
          </div>
          <button
            onClick={() => setIsGenerateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none font-bold uppercase text-xs tracking-widest"
          >
            <Plus className="w-4 h-4" />
            Generate New Report
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-8">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              placeholder="Filter by account or template..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 outline-none transition-all shadow-inner dark:text-slate-100"
            />
          </div>
          <div className="flex items-center gap-3">
            {selectedIds.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-xs font-bold uppercase text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
                Delete ({selectedIds.length})
              </button>
            )}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold uppercase text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold uppercase text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 pt-2">
        <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 uppercase tracking-tighter text-[10px] font-black text-slate-500 dark:text-slate-400">
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                    checked={filteredReports.length > 0 && selectedIds.length === filteredReports.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-6 py-4 text-slate-900 dark:text-white font-black italic tracking-widest uppercase">Client / Account</th>
                <th className="px-6 py-4">Report Template</th>
                <th className="px-6 py-4">Generated Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence mode="popLayout">
                {filteredReports.map((report) => {
                  const account = accounts.find(a => a.id === report.accountId);
                  const template = templates.find(t => t.id === report.templateId);
                  const isSelected = selectedIds.includes(report.id);
                  
                  return (
                    <motion.tr
                      key={report.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={cn(
                        "group transition-colors cursor-pointer",
                        isSelected ? "bg-indigo-50/30 dark:bg-indigo-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-900/40"
                      )}
                      onClick={() => onViewReport(report)}
                    >
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                          checked={isSelected}
                          onChange={() => toggleSelect(report.id)}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                            report.status === "Sent" 
                              ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" 
                              : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                          )}>
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{account?.name || "Unknown Account"}</p>
                            <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-500">{account?.accountId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{template?.name || "Standard Template"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="text-xs font-medium">{report.date}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          report.status === "Sent" 
                            ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800" 
                            : "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800"
                        )}>
                          {report.status === "Sent" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {report.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-all outline-none">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 p-1 rounded-xl dark:bg-slate-900 dark:border-slate-800">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className="text-[10px] font-bold text-slate-400 uppercase tracking-widest p-2">Report Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator className="dark:bg-slate-800" />
                                <DropdownMenuItem 
                                  onClick={() => onViewReport(report)}
                                  className="flex items-center gap-2 p-2.5 cursor-pointer rounded-lg focus:bg-indigo-50 dark:focus:bg-indigo-900/40 focus:text-indigo-600 dark:focus:text-indigo-400"
                                >
                                  <Eye size={14} /> 
                                  <span className="text-xs font-bold font-mono uppercase tracking-tighter">View Report</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedAccountId(report.accountId);
                                    setSelectedTemplateId(report.templateId);
                                    setEditingReportId(report.id);
                                    setIsGenerateModalOpen(true);
                                  }}
                                  className="flex items-center gap-2 p-2.5 cursor-pointer rounded-lg focus:bg-indigo-50 dark:focus:bg-indigo-900/40 focus:text-indigo-600 dark:focus:text-indigo-400"
                                >
                                  <Edit size={14} /> 
                                  <span className="text-xs font-bold font-mono uppercase tracking-tighter">Edit Template</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    confirmAction(
                                      "Send Report",
                                      "Are you sure you want to open the send dialog for this report?",
                                      () => {
                                        setReportToSend(report);
                                        setIsSendModalOpen(true);
                                      }
                                    );
                                  }}
                                  className="flex items-center gap-2 p-2.5 cursor-pointer rounded-lg focus:bg-emerald-50 dark:focus:bg-emerald-900/40 focus:text-emerald-600 dark:focus:text-emerald-400"
                                >
                                  <Send size={14} /> 
                                  <span className="text-xs font-bold font-mono uppercase tracking-tighter">Send to Client</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="dark:bg-slate-800" />
                                <DropdownMenuItem 
                                  onClick={() => {
                                    confirmAction(
                                      "Delete Report",
                                      "Are you sure you want to permanently delete this report?",
                                      () => onDeleteReport(report.id)
                                    );
                                  }}
                                  className="flex items-center gap-2 p-2.5 cursor-pointer rounded-lg focus:bg-red-50 dark:focus:bg-red-900/40 text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                                >
                                  <Trash2 size={14} /> 
                                  <span className="text-xs font-bold font-mono uppercase tracking-tighter">Delete Item</span>
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredReports.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500">
              <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl mb-4 border border-slate-100 dark:border-slate-800 shadow-inner">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700" />
              </div>
              <p className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-600">No reports generated</p>
              <p className="text-xs mt-1 text-slate-400 dark:text-slate-600">Try generating your first report above</p>
            </div>
          )}
        </div>
      </div>

      {/* Generate Modal */}
      <AnimatePresence>
        {isGenerateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGenerateModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border dark:border-slate-800"
            >
              <div className="bg-indigo-600 p-6 flex flex-col gap-1">
                <h2 className="text-xl font-bold text-white uppercase tracking-tight">
                  {editingReportId ? "Edit Report" : "Generate Report"}
                </h2>
                <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest font-mono">Real-time ranking analysis</p>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Select Client Account</label>
                  <select
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-inner"
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                  >
                    <option value="">-- Choose Account --</option>
                    {accounts.filter(a => a.status === "Active").map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Select Template</label>
                  <select
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-inner"
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                  >
                    <option value="">-- Choose Template --</option>
                    {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                {templates.length === 0 && (
                  <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl">
                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                    <p className="text-[10px] text-amber-700 dark:text-amber-400 font-bold uppercase tracking-wider leading-relaxed">
                      No templates found. <button onClick={onAddReport} className="underline decoration-2 underline-offset-2">Go to Report Builder</button> to create a design first.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 gap-4">
                <button
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!selectedAccountId || !selectedTemplateId}
                  className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-indigo-100 dark:shadow-none transition-all"
                >
                  {editingReportId ? "Update Report" : "Create Now"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Send Modal */}
      <SendReportModal
        isOpen={isSendModalOpen}
        onClose={() => {
          setIsSendModalOpen(false);
          setReportToSend(null);
        }}
        report={reportToSend}
        account={accounts.find(a => a.id === reportToSend?.accountId) || null}
        contacts={contacts}
        smtpConfigs={smtpConfigs}
        onSend={handleSendReport}
      />
    </div>
  );
};
