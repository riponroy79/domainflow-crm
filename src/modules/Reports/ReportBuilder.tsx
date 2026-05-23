import React, { useState } from "react";
import {
  Layout,
  Plus,
  Trash2,
  Save,
  Image as ImageIcon,
  Type,
  FileBox,
  CheckCircle2,
  Copy,
  ChevronRight,
  Info,
  Smartphone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { ReportTemplate } from "@/types";
import { ApiService } from "@/services/apiService";

interface ReportBuilderProps {
  templates: ReportTemplate[];
  onSaveTemplate: (template: ReportTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

export const ReportBuilder: React.FC<ReportBuilderProps> = ({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
  showToast
}) => {
  const [editingTemplate, setEditingTemplate] = useState<Partial<ReportTemplate> | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const handleCreateNew = () => {
    setEditingTemplate({
      id: Math.random().toString(36).substr(2, 9),
      name: "New Template",
      includeLogo: true,
      includeKeywordData: true,
      includeKeywordSummary: true,
      includeCharts: true,
      includeCompanyName: true,
      includeDomainName: true,
      showRankKeyword: true,
      showRankLocation: true,
      showRankCurrent: true,
      showRankChange: true,
      showRankLastMonth: true,
      showRankURL: true,
      customTitle: "",
      customFooter: "",
      createdAt: new Date().toISOString().split("T")[0]
    });
    setIsEditorOpen(true);
  };

  const handleEdit = (template: ReportTemplate) => {
    setEditingTemplate({ 
      ...template,
      showRankKeyword: template.showRankKeyword ?? true,
      showRankLocation: template.showRankLocation ?? true,
      showRankCurrent: template.showRankCurrent ?? true,
      showRankChange: template.showRankChange ?? true,
      showRankLastMonth: template.showRankLastMonth ?? true,
      showRankURL: template.showRankURL ?? true,
    });
    setIsEditorOpen(true);
  };

  const handleSave = async () => {
    if (editingTemplate && editingTemplate.name) {
      const templateToSave = editingTemplate as ReportTemplate;
      try {
        await ApiService.post("report_templates", templateToSave);
        onSaveTemplate(templateToSave);
        setIsEditorOpen(false);
        setEditingTemplate(null);
        showToast("Template saved successfully!");
      } catch (e) {
        showToast("Failed to save template", "error");
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-950">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Layout className="w-6 h-6 text-indigo-600" />
              Report Builder
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Create and customize report templates for your clients
            </p>
          </div>
          {!isEditorOpen && (
            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Template
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {!isEditorOpen ? (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 h-full overflow-auto"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                        <Layout className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(template)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md"
                        >
                          <Plus className="w-4 h-4 rotate-45 transform" />
                        </button>
                        <button
                          onClick={() => onDeleteTemplate(template.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{template.name}</h3>
                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <CheckCircle2 className={cn("w-3.5 h-3.5", template.includeLogo ? "text-green-500" : "text-slate-300 dark:text-slate-700")} />
                          Includes Logo
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <CheckCircle2 className={cn("w-3.5 h-3.5", template.includeKeywordData ? "text-green-500" : "text-slate-300 dark:text-slate-700")} />
                          Keyword Data
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <CheckCircle2 className={cn("w-3.5 h-3.5", template.includeKeywordSummary ? "text-green-500" : "text-slate-300 dark:text-slate-700")} />
                          Keyword Summary
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleEdit(template)}
                      className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                    >
                      <Layout className="w-4 h-4" />
                      Configure Template
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="editor"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex h-full"
            >
              {/* Sidebar Settings */}
              <div className="w-1/3 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider text-xs">Template Settings</h2>
                  <button onClick={() => setIsEditorOpen(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
                    <Trash2 className="w-4 h-4 rotate-45 transform" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Template Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-slate-100"
                      value={editingTemplate?.name || ""}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate!, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-medium text-slate-900 dark:text-white">Included Content</h3>
                    
                    <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <ImageIcon className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Company Logo</span>
                      </div>
                      <input
                        type="checkbox"
                        className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                        checked={editingTemplate?.includeLogo || false}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeLogo: e.target.checked })}
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <FileBox className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Keyword Data Table</span>
                      </div>
                      <input
                        type="checkbox"
                        className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                        checked={editingTemplate?.includeKeywordData || false}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeKeywordData: e.target.checked })}
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <Layout className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Include Charts & Graphs</span>
                      </div>
                      <input
                        type="checkbox"
                        className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                        checked={editingTemplate?.includeCharts || false}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeCharts: e.target.checked })}
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <Type className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Keyword Summary Table</span>
                      </div>
                      <input
                        type="checkbox"
                        className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                        checked={editingTemplate?.includeKeywordSummary || false}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeKeywordSummary: e.target.checked })}
                      />
                    </label>

                    {editingTemplate?.includeKeywordData && (
                      <div className="mt-4 p-3 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-900">
                        <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-widest mb-3">Ranking Table Fields</h4>
                         <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                           {[
                             { label: "Keyword", key: "showRankKeyword" },
                             { label: "Location", key: "showRankLocation" },
                             { label: "Rank", key: "showRankCurrent" },
                             { label: "Change +/-", key: "showRankChange" },
                             { label: "Last Month", key: "showRankLastMonth" },
                             { label: "URL", key: "showRankURL" },
                           ].map((field) => (
                             <label key={field.key} className="flex items-center gap-2 cursor-pointer">
                               <input
                                 type="checkbox"
                                 className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 dark:bg-slate-900 dark:border-slate-700"
                                 checked={!!(editingTemplate as any)[field.key]}
                                 onChange={(e) => setEditingTemplate({ ...editingTemplate!, [field.key]: e.target.checked })}
                               />
                               <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">{field.label}</span>
                             </label>
                           ))}
                         </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-medium text-slate-900 dark:text-white">Entity Details</h3>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                          checked={editingTemplate?.includeCompanyName || false}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeCompanyName: e.target.checked })}
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Show Company Name</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          className="rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700"
                          checked={editingTemplate?.includeDomainName || false}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate!, includeDomainName: e.target.checked })}
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Show Domain Name</span>
                      </label>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Custom Title</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none placeholder:text-slate-400 dark:text-slate-100"
                      placeholder="e.g Monthly SEO Performance Report"
                      value={editingTemplate?.customTitle || ""}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate!, customTitle: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Custom Footer Message</label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none placeholder:text-slate-400 dark:text-slate-100"
                      placeholder="e.g. For any questions, please contact your account manager."
                      value={editingTemplate?.customFooter || ""}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate!, customFooter: e.target.value })}
                    />
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={handleSave}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                    >
                      <Save className="w-4 h-4" />
                      Save Template
                    </button>
                    <button
                      onClick={() => setIsEditorOpen(false)}
                      className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview Canvas */}
              <div className="flex-1 bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-12 overflow-auto">
                <div className="w-[800px] aspect-[1/1.414] bg-white shadow-2xl p-16 flex flex-col">
                  {/* Preview Header */}
                  <div className="flex items-center justify-between border-b-2 border-slate-900 pb-8 mb-8">
                    {editingTemplate?.includeLogo ? (
                      <div className="w-32 h-12 bg-slate-200 animate-pulse rounded border border-dashed border-slate-400 flex items-center justify-center text-[10px] text-slate-400 uppercase font-bold">
                        Logo Placeholder
                      </div>
                    ) : <div></div>}
                      <div className="text-right">
                      <h1 className="text-2xl font-black text-slate-900 leading-tight">
                        {editingTemplate?.customTitle || "SEO PERFORMANCE REPORT"}
                      </h1>
                      <div className="flex flex-col items-end gap-0.5 mt-2">
                        {editingTemplate?.includeCompanyName && (
                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            Client: Promote UK Ltd
                          </div>
                        )}
                        {editingTemplate?.includeDomainName && (
                          <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                            Domain: promote-uk.com
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Preview Content */}
                  <div className="flex-1 space-y-12">
                    {editingTemplate?.includeKeywordSummary && (
                      <div className="space-y-4">
                        <h2 className="text-sm font-bold border-b border-slate-200 pb-2 uppercase tracking-wide">Keyword Summary</h2>
                        <div className="overflow-hidden border border-slate-200 rounded-lg">
                          <table className="w-full text-left text-[10px] border-collapse">
                            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                              <tr>
                                <th className="px-3 py-2">Keywords</th>
                                <th className="px-3 py-2">Avg. Rank</th>
                                <th className="px-3 py-2">1-10</th>
                                <th className="px-3 py-2">11-20</th>
                                <th className="px-3 py-2">21-50</th>
                                <th className="px-3 py-2">51-100</th>
                                <th className="px-3 py-2">Unranked</th>
                              </tr>
                            </thead>
                            <tbody className="text-slate-700">
                              <tr className="border-b border-slate-100">
                                <td className="px-3 py-2 font-bold">142</td>
                                <td className="px-3 py-2">14.2</td>
                                <td className="px-3 py-2 text-green-600 font-bold">45</td>
                                <td className="px-3 py-2">22</td>
                                <td className="px-3 py-2">38</td>
                                <td className="px-3 py-2 text-orange-600">15</td>
                                <td className="px-3 py-2 text-slate-400">22</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {editingTemplate?.includeCharts && (
                      <div className="space-y-4">
                         <h2 className="text-sm font-bold border-b border-slate-200 pb-2 uppercase tracking-wide">Traffic & Visibility</h2>
                         <div className="grid grid-cols-2 gap-6 h-32">
                           <div className="bg-slate-50 rounded-lg p-4 flex flex-col justify-end">
                             <div className="flex items-end gap-1.5 h-full">
                               {[40, 60, 45, 90, 65, 80, 55, 75, 45, 85].map((h, i) => (
                                 <div key={i} className="flex-1 bg-indigo-200 rounded-sm" style={{ height: `${h}%` }} />
                               ))}
                             </div>
                             <div className="mt-2 text-[8px] text-slate-400 font-bold uppercase text-center">Visibility Trend (Last 12 Months)</div>
                           </div>
                           <div className="bg-slate-50 rounded-lg p-4 flex flex-col justify-between">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-slate-500">Search Traffic</span>
                                <span className="text-xs font-black text-green-600">+18%</span>
                              </div>
                              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 w-[65%]" />
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-slate-500">Direct Traffic</span>
                                <span className="text-xs font-black text-slate-400">+2%</span>
                              </div>
                              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-slate-400 w-[15%]" />
                              </div>
                           </div>
                         </div>
                      </div>
                    )}

                    {editingTemplate?.includeKeywordData && (
                      <div className="space-y-4">
                        <h2 className="text-sm font-bold border-b border-slate-200 pb-2 uppercase tracking-wide">Individual Keyword Rankings</h2>
                        <div className="overflow-hidden border border-slate-200 rounded-lg">
                          <table className="w-full text-left text-[9px] border-collapse">
                            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-tighter">
                              <tr>
                                {editingTemplate.showRankKeyword && <th className="px-3 py-2">Keyword</th>}
                                {editingTemplate.showRankLocation && <th className="px-3 py-2">Location</th>}
                                {editingTemplate.showRankCurrent && <th className="px-3 py-2">Rank</th>}
                                {editingTemplate.showRankChange && <th className="px-3 py-2">Chg.</th>}
                                {editingTemplate.showRankLastMonth && <th className="px-3 py-2">Last</th>}
                                {editingTemplate.showRankURL && <th className="px-3 py-2">URL</th>}
                              </tr>
                            </thead>
                            <tbody className="text-slate-700">
                              {[1, 2, 3, 4, 5].map(i => (
                                <tr key={i} className="border-b border-slate-100">
                                  {editingTemplate.showRankKeyword && <td className="px-3 py-2 font-bold">bespoke kitchen london {i}</td>}
                                  {editingTemplate.showRankLocation && (
                                    <td className="px-3 py-2">
                                      <div className="flex items-center gap-1.5 min-w-fit">
                                        <Smartphone className="w-2.5 h-2.5 text-slate-400" />
                                        <div className="w-2.5 h-2.5 flex items-center justify-center bg-slate-100 rounded-[2px] text-[7px] font-black text-slate-500">G</div>
                                        <img src="https://flagcdn.com/w20/gb.png" className="w-3 h-2.5 object-cover rounded-[1px]" alt="UK" />
                                      </div>
                                    </td>
                                  )}
                                  {editingTemplate.showRankCurrent && <td className="px-3 py-2 font-black text-indigo-600 text-[11px]"># {i * 2}</td>}
                                  {editingTemplate.showRankChange && <td className="px-3 py-2 font-bold text-green-600">+{i}</td>}
                                  {editingTemplate.showRankLastMonth && <td className="px-3 py-2 text-slate-400"># {i * 2 + i}</td>}
                                  {editingTemplate.showRankURL && <td className="px-3 py-2 text-slate-400 truncate max-w-[120px]">/products/kitchens-page-{i}</td>}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    <div className="p-4 bg-indigo-50/50 rounded-lg border border-dashed border-indigo-100 flex items-start gap-3">
                      <Info className="w-4 h-4 text-indigo-500 mt-0.5" />
                      <p className="text-[11px] text-indigo-600 leading-normal italic">
                        This is a live preview. Actual report data will be fetched specifically for each client when generated.
                      </p>
                    </div>
                  </div>

                  {/* Preview Footer */}
                  <div className="mt-12 pt-8 border-t border-slate-100 text-[10px] text-slate-400 flex items-end justify-between uppercase font-bold tracking-tighter">
                    <div className="flex flex-col gap-1 max-w-[60%]">
                       <span>{editingTemplate?.customFooter || "© 2024 Domestic Flow. All rights reserved."}</span>
                    </div>
                    <span className="shrink-0">Page 1 of 1</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
