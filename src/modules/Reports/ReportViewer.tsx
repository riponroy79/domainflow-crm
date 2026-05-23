import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Printer, 
  Mail, 
  ExternalLink,
  ChevronLeft,
  Calendar,
  User,
  Layout,
  BarChart3,
  Smartphone,
  Globe
} from "lucide-react";
import { GeneratedReport, ReportTemplate, Account } from "@/types";
import { motion } from "motion/react";

interface ReportViewerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  report: GeneratedReport | null;
  template: ReportTemplate | null;
  account: Account | null;
  branding: any;
}

export function ReportViewer({
  isOpen,
  onOpenChange,
  report,
  template,
  account,
  branding
}: ReportViewerProps) {
  if (!report || !template) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col p-0">
        <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Layout size={20} />
            </div>
            <div>
              <DialogTitle className="text-lg">{template.name}</DialogTitle>
              <p className="text-xs text-slate-500">
                Generated for {account?.name} • {report.date}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Printer size={14} className="mr-2" /> Print
            </Button>
            <Button variant="outline" size="sm">
              <Mail size={14} className="mr-2" /> Email
            </Button>
            <Button className="bg-indigo-600 focus:ring-2 focus:ring-indigo-500" size="sm">
              <Download size={14} className="mr-2" /> Download PDF
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-100/50">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-[800px] mx-auto bg-white shadow-xl rounded-sm border border-slate-200 min-h-[1000px] p-12 flex flex-col"
          >
            {/* Header section as configured in template */}
            <div className="flex justify-between items-start mb-12 border-b-2 border-slate-100 pb-8">
              <div className="space-y-4">
                {template.includeLogo && branding.logo && (
                  <img src={branding.logo} alt="Company Logo" className="h-12 object-contain" referrerPolicy="no-referrer" />
                )}
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Monthly SEO Performance</h1>
                  <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs">Analytics & Ranking Report</p>
                </div>
              </div>
              <div className="text-right space-y-1">
                {template.includeCompanyName && <p className="text-sm font-bold text-slate-900">{account?.name || "Client Name"}</p>}
                {template.includeDomainName && <p className="text-xs text-slate-500 font-medium">example-domain.co.uk</p>}
                <div className="pt-4">
                   <p className="text-[10px] font-bold text-slate-400 uppercase">Report Period</p>
                   <p className="text-xs font-bold text-slate-700">{report.date}</p>
                </div>
              </div>
            </div>

            {/* Summary Data section */}
            <div className="grid grid-cols-3 gap-6 mb-12">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Avg. Position</p>
                <p className="text-2xl font-black text-slate-900">14.2</p>
                <p className="text-xs font-bold text-emerald-600 mt-1">↑ 2.4 positions</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Impressions</p>
                <p className="text-2xl font-black text-slate-900">42.8k</p>
                <p className="text-xs font-bold text-emerald-600 mt-1">↑ 12% improvement</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Click-Through Rate</p>
                <p className="text-2xl font-black text-slate-900">3.8%</p>
                <p className="text-xs font-bold text-slate-500 mt-1">Consistent with last month</p>
              </div>
            </div>

            {/* Charts section if included */}
            {template.includeCharts && (
              <div className="mb-12">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6 border-l-4 border-indigo-600 pl-3">Visibility Growth</h3>
                <div className="h-64 w-full bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center">
                  <div className="flex items-center gap-2 text-slate-400 font-medium text-xs">
                    <BarChart3 size={16} />
                    <span>Interactive Performance Visualization would render here</span>
                  </div>
                </div>
              </div>
            )}

            {/* Main Ranking Table section */}
            {template.includeKeywordData && (
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6 border-l-4 border-indigo-600 pl-3">Keyword Rankings</h3>
                <div className="overflow-hidden border border-slate-200 rounded-sm">
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-tighter">
                      <tr>
                        {template.showRankKeyword && <th className="px-4 py-3">Keyword</th>}
                        {template.showRankLocation && <th className="px-4 py-3">Location</th>}
                        {template.showRankCurrent && <th className="px-4 py-3">Rank</th>}
                        {template.showRankChange && <th className="px-4 py-3">Chg.</th>}
                        {template.showRankLastMonth && <th className="px-4 py-3">Last</th>}
                        {template.showRankURL && <th className="px-4 py-3">Landing Page URL</th>}
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          {template.showRankKeyword && <td className="px-4 py-3 font-bold text-slate-900">bespoke kitchen london {i}</td>}
                          {template.showRankLocation && (
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Smartphone className="w-3 h-3 text-slate-400" />
                                <div className="w-3 h-3 flex items-center justify-center bg-slate-100 rounded-[2px] text-[8px] font-black text-slate-500">G</div>
                                <img src="https://flagcdn.com/w20/gb.png" className="w-4 h-3 object-cover rounded-[1px]" alt="UK" />
                              </div>
                            </td>
                          )}
                          {template.showRankCurrent && <td className="px-4 py-3 font-black text-indigo-600 text-sm"># {i * 2 + 1}</td>}
                          {template.showRankChange && <td className={`px-4 py-3 font-bold ${i % 2 === 0 ? 'text-green-600' : 'text-slate-400'}`}>{i % 2 === 0 ? `+${i}` : '-'}</td>}
                          {template.showRankLastMonth && <td className="px-4 py-3 text-slate-400 font-medium"># {i * 2 + 1 + (i%2 === 0 ? i : 0)}</td>}
                          {template.showRankURL && <td className="px-4 py-3 text-slate-400 truncate max-w-[200px] hover:text-indigo-600 cursor-pointer">/products/kitchens-page-{i}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-20 pt-8 border-t-2 border-slate-100 flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidential Report</p>
                <p className="text-xs text-slate-500 font-medium">{branding.copyright}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Generated On</p>
                <p className="text-xs font-bold text-slate-700">{new Date().toLocaleString()}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
