import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Clock, AlertCircle } from "lucide-react";
import {
  DynamicForm,
  Account,
  SLA,
} from "@/types";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";
import { cn } from "@/lib/utils";

interface CaseFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  activeCaseForm: DynamicForm | null;
  caseFormData: Record<string, any>;
  setCaseFormData: (data: Record<string, any>) => void;
  caseFormErrors: Record<string, string>;
  accounts: Account[];
  slas: SLA[];
  onSubmit: () => void;
}

export function CaseFormDialog({
  isOpen,
  onOpenChange,
  activeCaseForm,
  caseFormData,
  setCaseFormData,
  caseFormErrors,
  accounts,
  slas,
  onSubmit,
}: CaseFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-2xl md:max-w-4xl lg:max-w-5xl h-[92vh] flex flex-col p-0 border-slate-200 dark:border-slate-800 shadow-2xl rounded-3xl overflow-hidden bg-slate-50 dark:bg-slate-900/50">
        <div className="p-8 border-b bg-slate-50 dark:bg-slate-900/50 shrink-0">
          <DialogHeader>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2">
                <FileText size={24} />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold">
                  {activeCaseForm?.alias || activeCaseForm?.name}
                </DialogTitle>
                <DialogDescription className="text-slate-500">
                  {activeCaseForm?.description}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10 bg-white dark:bg-slate-950 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {activeCaseForm?.rows.map((row, ridx) => (
            <div
              key={row.id}
              className={cn(
                "grid grid-cols-1 md:grid-cols-2 gap-10 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 shadow-sm",
                activeCaseForm.rows.length === 1 &&
                  "border-none bg-transparent p-0 shadow-none",
              )}
            >
              {row.fields.map((field) => (
                <div
                  key={field.id}
                  className={cn(
                    "space-y-3",
                    field.type === "textarea" || row.fields.length === 1
                      ? "md:col-span-2"
                      : "md:col-span-1",
                  )}
                >
                  <Label className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 px-1">
                    {field.label}
                    {field.required && (
                      <span className="text-red-500 font-black">*</span>
                    )}
                  </Label>
                  {field.type === "text" && (
                    <Input
                      placeholder={`Enter ${field.label.toLowerCase()}...`}
                      maxLength={field.characterLimit}
                      value={caseFormData[field.id] || ""}
                      onChange={(e) =>
                        setCaseFormData({
                          ...caseFormData,
                          [field.id]: e.target.value,
                        })
                      }
                      className={cn(
                        "bg-white dark:bg-slate-900 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 h-12 rounded-xl text-base shadow-sm hover:border-slate-300",
                        caseFormErrors[field.id]
                          ? "border-red-400 ring-2 ring-red-100 bg-red-50/20"
                          : "",
                      )}
                    />
                  )}
                  {field.type === "number" && (
                    <Input
                      type="number"
                      placeholder="0"
                      value={caseFormData[field.id] || ""}
                      onChange={(e) =>
                        setCaseFormData({
                          ...caseFormData,
                          [field.id]: e.target.value,
                        })
                      }
                      className={cn(
                        "bg-white dark:bg-slate-900 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 h-12 rounded-xl text-base shadow-sm hover:border-slate-300",
                        caseFormErrors[field.id]
                          ? "border-red-400 ring-2 ring-red-100 bg-red-50/20"
                          : "",
                      )}
                    />
                  )}
                  {field.type === "email" && (
                    <Input
                      type="email"
                      placeholder="example@domain.com"
                      value={caseFormData[field.id] || ""}
                      onChange={(e) =>
                        setCaseFormData({
                          ...caseFormData,
                          [field.id]: e.target.value,
                        })
                      }
                      className={cn(
                        "bg-white dark:bg-slate-900 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 h-12 rounded-xl text-base shadow-sm hover:border-slate-300",
                        caseFormErrors[field.id]
                          ? "border-red-400 ring-2 ring-red-100 bg-red-50/20"
                          : "",
                      )}
                    />
                  )}
                  {field.type === "textarea" && (
                    <Textarea
                      placeholder={`Provide details for ${field.label.toLowerCase()}...`}
                      maxLength={field.characterLimit}
                      value={caseFormData[field.id] || ""}
                      onChange={(e) =>
                        setCaseFormData({
                          ...caseFormData,
                          [field.id]: e.target.value,
                        })
                      }
                      className={cn(
                        "bg-white dark:bg-slate-900 border-slate-200 min-h-[120px] focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200",
                        caseFormErrors[field.id]
                          ? "border-red-400 ring-1 ring-red-100"
                          : "",
                      )}
                    />
                  )}
                  {field.type === "select" && (
                    <Select
                      value={caseFormData[field.id] || ""}
                      onValueChange={(v) =>
                        setCaseFormData({ ...caseFormData, [field.id]: v })
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          "bg-white dark:bg-slate-900 border-slate-200 h-11",
                          caseFormErrors[field.id]
                            ? "border-red-400 ring-1 ring-red-100"
                            : "",
                        )}
                      >
                        <SelectValue placeholder={`Select ${field.label}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {field.type === "checkbox" && (
                    <div className="flex items-center space-x-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <input
                        type="checkbox"
                        id={field.id}
                        checked={caseFormData[field.id] || false}
                        onChange={(e) =>
                          setCaseFormData({
                            ...caseFormData,
                            [field.id]: e.target.checked,
                          })
                        }
                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      />
                      <label
                        htmlFor={field.id}
                        className="text-sm font-medium text-slate-600 dark:text-slate-400 cursor-pointer"
                      >
                        {field.label}
                      </label>
                    </div>
                  )}
                  {field.type === "account" && (
                    <SearchableAccountPicker
                      value={caseFormData[field.id] || ""}
                      onChange={(v) =>
                        setCaseFormData({ ...caseFormData, [field.id]: v })
                      }
                      accounts={accounts}
                      hasError={!!caseFormErrors[field.id]}
                    />
                  )}
                  {field.type === "sla" && (
                    <div className="space-y-3">
                      <Select
                        value={caseFormData[field.id] || ""}
                        onValueChange={(v) =>
                          setCaseFormData({ ...caseFormData, [field.id]: v })
                        }
                      >
                        <SelectTrigger
                          className={cn(
                            "bg-white dark:bg-slate-900 border-slate-200 h-12 rounded-xl text-base shadow-sm hover:border-slate-300 transition-all duration-300",
                            caseFormErrors[field.id]
                              ? "border-red-400 ring-2 ring-red-100 bg-red-50/20"
                              : "",
                          )}
                        >
                          <SelectValue>
                            {caseFormData[field.id]
                              ? slas.find((s) => s.id === caseFormData[field.id])
                                  ?.name || caseFormData[field.id]
                              : "Select Service Level"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {(field.slaIds || []).map((id) => {
                            const sla = slas.find((s) => s.id === id);
                            return sla ? (
                              <SelectItem key={sla.id} value={sla.id}>
                                <div className="flex items-center gap-2">
                                  <div
                                    className={cn(
                                      "w-2 h-2 rounded-full",
                                      sla.type === "Urgent"
                                        ? "bg-red-500"
                                        : "bg-green-500",
                                    )}
                                  />
                                  {sla.alias || sla.name}
                                </div>
                              </SelectItem>
                            ) : null;
                          })}
                        </SelectContent>
                      </Select>
                      {caseFormData[field.id] && (
                        <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/40 animate-in fade-in slide-in-from-top-2">
                          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 mb-2">
                            <Clock size={16} />
                            <span className="text-xs font-bold uppercase tracking-wider">
                              Service Level Targets
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-[10px] uppercase text-slate-500 mb-0.5">
                                Response
                              </p>
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {
                                  slas.find(
                                    (s) => s.id === caseFormData[field.id],
                                  )?.responseTime
                                }{" "}
                                Hours
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] uppercase text-slate-500 mb-0.5">
                                Resolution
                              </p>
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {
                                  slas.find(
                                    (s) => s.id === caseFormData[field.id],
                                  )?.resolutionTime
                                }{" "}
                                Hours
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-2 italic leading-relaxed pt-2 border-t border-indigo-100/50">
                            {
                              slas.find((s) => s.id === caseFormData[field.id])
                                ?.description
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  {caseFormErrors[field.id] && (
                    <p className="text-[11px] font-medium text-red-500 ml-1 mt-1.5 flex items-center gap-1">
                      <AlertCircle size={10} /> {caseFormErrors[field.id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="p-6 sm:p-10 border-t bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row justify-end items-center gap-4 sm:gap-6">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto text-slate-500 hover:text-slate-700 h-12 px-6 sm:px-10 font-bold border-slate-200 hover:bg-slate-100 transition-all duration-300 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-extrabold h-12 px-8 sm:px-12 shadow-xl shadow-orange-500/30 transition-all duration-300 active:scale-[0.98] rounded-xl"
            onClick={onSubmit}
          >
            Submit & Run Workflow
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
