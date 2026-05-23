import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Plus, X, Pencil, Clock, Palette, ChevronUp, ChevronDown, Star } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "../../services/apiService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { PrioritySLA } from "../../types";

interface TicketSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEFAULT_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const COLORS = [
  { name: "Red", value: "#ef4444" },
  { name: "Orange", value: "#f97316" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Yellow", value: "#eab308" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Pink", value: "#ec4899" },
  { name: "Fuchsia", value: "#d946ef" },
  { name: "Purple", value: "#a855f7" },
];

export function TicketSettingsDialog({ open, onOpenChange }: TicketSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState("rca");
  const [rcaOptions, setRcaOptions] = useState<{ value: string; isDefault?: boolean }[]>([]);
  const [newOption, setNewOption] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [optionToDelete, setOptionToDelete] = useState<{ value: string; index: number } | null>(null);

  const [slaSettings, setSlaSettings] = useState<PrioritySLA[]>([]);
  const [newPrioritySla, setNewPrioritySla] = useState<PrioritySLA>({
    priority: "Medium",
    duration: 24,
    violationColor: "#ef4444"
  });

  const [ticketIdSettings, setTicketIdSettings] = useState({
    prefix: "TCK",
    includeYear: true,
    includeMonth: true,
    includeDate: true,
    prefixSeparator: "-",
    dateSeparator: "-",
    zeroCount: 4,
    nextNumber: 1,
  });

  const queryClient = useQueryClient();

  const { data: settings } = useQuery<any[]>({
    queryKey: ["settings"],
    queryFn: () => ApiService.get("settings"),
  });

  useEffect(() => {
    if (settings) {
      // RCA Settings
      const rcaSetting = settings.find(s => s.id === 'ticket_rca_settings');
      if (rcaSetting && rcaSetting.value) {
        let val = rcaSetting.value;
        if (typeof val === 'string') {
          try {
            val = JSON.parse(val);
          } catch (e) {
            console.error("Failed to parse RCA:", e);
          }
        }
        
        if (Array.isArray(val)) {
          if (val.length > 0 && typeof val[0] === 'string') {
             setRcaOptions(val.map((v: string) => ({ value: v })));
          } else {
             setRcaOptions(val);
          }
        }
      } else {
        setRcaOptions([
          { value: "Bug", isDefault: true },
          { value: "User Error" },
          { value: "Enhancement" },
          { value: "Documentation" },
          { value: "Outage" }
        ]);
      }

      // SLA Settings
      const slaSetting = settings.find(s => s.id === 'ticket_sla_settings');
      if (slaSetting && slaSetting.value) {
        let val = slaSetting.value;
        if (typeof val === 'string') {
          try {
            val = JSON.parse(val);
          } catch (e) {
            console.error("Failed to parse SLA:", e);
          }
        }
        if (Array.isArray(val)) {
          setSlaSettings(val);
        }
      } else {
        setSlaSettings([
          { priority: "Critical", duration: 2, violationColor: "#ef4444" },
          { priority: "High", duration: 4, violationColor: "#f97316" },
          { priority: "Medium", duration: 8, violationColor: "#f59e0b" },
          { priority: "Low", duration: 24, violationColor: "#eab308" },
        ]);
      }

      // Ticket ID Generation Settings
      const idSetting = settings.find(s => s.id === 'ticket_id_settings');
      if (idSetting && idSetting.value) {
        let val = idSetting.value;
        if (typeof val === 'string') {
          try {
            val = JSON.parse(val);
          } catch (e) {
            console.error("Failed to parse Ticket ID settings:", e);
          }
        }
        if (val && typeof val === 'object') {
          setTicketIdSettings(prev => ({ ...prev, ...val }));
        }
      }
    }
  }, [settings]);

  useEffect(() => {
    if (!open) {
      setEditingIndex(null);
      setOptionToDelete(null);
      setNewOption("");
      setActiveTab("rca");
    }
  }, [open]);

  const updateRcaMutation = useMutation({
    mutationFn: (newValue: string) => {
      return ApiService.put('settings/ticket_rca_settings', { value: newValue }).catch(() => 
        ApiService.post('settings', { id: 'ticket_rca_settings', value: newValue })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const updateSlaMutation = useMutation({
    mutationFn: (newValue: string) => {
      return ApiService.put('settings/ticket_sla_settings', { value: newValue }).catch(() => 
        ApiService.post('settings', { id: 'ticket_sla_settings', value: newValue })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const updateTicketIdSettingsMutation = useMutation({
    mutationFn: (newValue: string) => {
      return ApiService.put('settings/ticket_id_settings', { value: newValue }).catch(() => 
        ApiService.post('settings', { id: 'ticket_id_settings', value: newValue })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const handleAddOption = () => {
    if (newOption.trim()) {
      setRcaOptions([...rcaOptions, { value: newOption.trim(), isDefault: rcaOptions.length === 0 }]);
      setNewOption("");
    }
  };

  const setRcaDefault = (index: number) => {
    setRcaOptions(rcaOptions.map((o, i) => ({
      ...o,
      isDefault: i === index
    })));
  };

  const moveRca = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const newOptions = [...rcaOptions];
      [newOptions[index], newOptions[index - 1]] = [newOptions[index - 1], newOptions[index]];
      setRcaOptions(newOptions);
    } else if (direction === 'down' && index < rcaOptions.length - 1) {
      const newOptions = [...rcaOptions];
      [newOptions[index], newOptions[index + 1]] = [newOptions[index + 1], newOptions[index]];
      setRcaOptions(newOptions);
    }
  };

  const handleAddSla = () => {
    if (!newPrioritySla.priority.trim()) return;
    
    const existingIndex = slaSettings.findIndex(s => s.priority.toLowerCase() === newPrioritySla.priority.toLowerCase());
    if (existingIndex !== -1) {
      if (window.confirm(`Update SLA for "${newPrioritySla.priority}"?`)) {
        const newSlas = [...slaSettings];
        newSlas[existingIndex] = { ...newPrioritySla };
        setSlaSettings(newSlas);
        setNewPrioritySla({ priority: "Medium", duration: 24, violationColor: "#ef4444" });
      }
    } else {
      setSlaSettings([...slaSettings, { ...newPrioritySla, isDefault: slaSettings.length === 0 }]);
      setNewPrioritySla({ priority: "Medium", duration: 24, violationColor: "#ef4444" });
    }
  };

  const setSlaDefault = (priority: string) => {
    setSlaSettings(slaSettings.map(s => ({
      ...s,
      isDefault: s.priority === priority
    })));
  };

  const moveSla = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const newSlas = [...slaSettings];
      [newSlas[index], newSlas[index - 1]] = [newSlas[index - 1], newSlas[index]];
      setSlaSettings(newSlas);
    } else if (direction === 'down' && index < slaSettings.length - 1) {
      const newSlas = [...slaSettings];
      [newSlas[index], newSlas[index + 1]] = [newSlas[index + 1], newSlas[index]];
      setSlaSettings(newSlas);
    }
  };

  const handleSave = async () => {
    try {
      await updateRcaMutation.mutateAsync(JSON.stringify(rcaOptions));
      await updateSlaMutation.mutateAsync(JSON.stringify(slaSettings));
      await updateTicketIdSettingsMutation.mutateAsync(JSON.stringify(ticketIdSettings));
      alert("Ticket settings saved successfully!");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert("Failed to save settings.");
    }
  };

  const handleSaveEdit = (index: number) => {
    if (editValue.trim()) {
      const newOptions = [...rcaOptions];
      newOptions[index].value = editValue.trim();
      setRcaOptions(newOptions);
      setEditingIndex(null);
    }
  };

  const confirmRemoveOption = () => {
    if (optionToDelete) {
      const newOptions = rcaOptions.filter((_, i) => i !== optionToDelete.index);
      // Ensure one is default if we deleted the default
      if (optionToDelete.index < rcaOptions.length && rcaOptions[optionToDelete.index].isDefault && newOptions.length > 0) {
        newOptions[0].isDefault = true;
      }
      setRcaOptions(newOptions);
      setOptionToDelete(null);
    }
  };

  const removeSla = (priority: string) => {
    if (window.confirm(`Are you sure you want to delete the SLA for ${priority}?`)) {
      setSlaSettings(slaSettings.filter(s => s.priority !== priority));
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Ticket Settings</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="pt-2">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="rca">RCA Options</TabsTrigger>
            <TabsTrigger value="sla">Priority-SLA</TabsTrigger>
            <TabsTrigger value="id_gen">Ticket ID Gen</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rca" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Root Cause Analysis (RCA) Options</Label>
              <div className="flex gap-2">
                <Input 
                  value={newOption} 
                  onChange={(e) => setNewOption(e.target.value)} 
                  placeholder="New RCA Option" 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddOption();
                  }}
                />
                <Button onClick={handleAddOption} type="button" variant="outline" size="icon">
                  <Plus size={16} />
                </Button>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 pt-2 max-h-60 overflow-y-auto">
              {rcaOptions.map((option, index) => (
                <div key={index} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-md group">
                  {editingIndex === index ? (
                    <div className="flex w-full gap-2 items-center">
                      <Input 
                        value={editValue} 
                        onChange={e => setEditValue(e.target.value)}
                        className="h-8"
                        autoFocus
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleSaveEdit(index);
                          if (e.key === 'Escape') setEditingIndex(null);
                        }}
                      />
                      <Button size="sm" variant="ghost" onClick={() => handleSaveEdit(index)}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingIndex(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col gap-0">
                          <Button variant="ghost" size="icon" className="h-4 w-4 p-0 hover:bg-slate-100 dark:hover:bg-slate-800" disabled={index === 0} onClick={() => moveRca(index, 'up')}>
                            <ChevronUp size={12} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-4 w-4 p-0 hover:bg-slate-100 dark:hover:bg-slate-800" disabled={index === rcaOptions.length - 1} onClick={() => moveRca(index, 'down')}>
                            <ChevronDown size={12} />
                          </Button>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{option.value}</span>
                            {option.isDefault && <Badge className="text-[8px] px-1 h-3 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">Default</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className={`h-6 w-6 ${option.isDefault ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500'}`} onClick={() => setRcaDefault(index)} title={option.isDefault ? "Default RCA" : "Set as Default"}>
                          <Star size={12} fill={option.isDefault ? "currentColor" : "none"} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-500 hover:text-indigo-600" onClick={() => {
                          setEditingIndex(index);
                          setEditValue(option.value);
                          if (window.confirm(`Edit RCA option "${option.value}"?`)) {
                            // Already set state, just confirmation
                          } else {
                            setEditingIndex(null);
                          }
                        }}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-500 hover:text-red-600" onClick={() => setOptionToDelete({ value: option.value, index })}>
                          <X size={14} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {rcaOptions.length === 0 && (
                  <span className="text-slate-500 text-sm text-center py-4">No options configured</span>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="sla" className="space-y-4 pt-4">
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-md space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Add / Edit Priority SLA</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[10px]">Priority Name</Label>
                  <Input 
                    value={newPrioritySla.priority} 
                    onChange={e => setNewPrioritySla({...newPrioritySla, priority: e.target.value})}
                    placeholder="e.g. Critical, VIP"
                    className="h-8 text-xs"
                    list="priority-suggestions"
                  />
                  <datalist id="priority-suggestions">
                    {DEFAULT_PRIORITIES.map(p => <option key={p} value={p} />)}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Duration (Hours)</Label>
                  <Input 
                    type="number" 
                    value={newPrioritySla.duration} 
                    onChange={e => setNewPrioritySla({...newPrioritySla, duration: parseInt(e.target.value) || 0})}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">Violation Color</Label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(c => (
                    <button 
                      key={c.value} 
                      type="button"
                      className={`w-6 h-6 rounded-full border-2 ${newPrioritySla.violationColor === c.value ? 'border-slate-900 dark:border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: c.value }}
                      onClick={() => setNewPrioritySla({...newPrioritySla, violationColor: c.value})}
                      title={c.name}
                    />
                  ))}
                  <Input 
                    type="color" 
                    value={newPrioritySla.violationColor} 
                    onChange={e => setNewPrioritySla({...newPrioritySla, violationColor: e.target.value})}
                    className="w-8 h-8 p-0 border-none bg-transparent"
                  />
                </div>
              </div>
              <Button onClick={handleAddSla} size="sm" className="w-full bg-slate-800 hover:bg-slate-900 text-white h-8 text-xs" disabled={!newPrioritySla.priority.trim()}>
                Add / Update SLA
              </Button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {slaSettings.map((sla, index) => (
                <div key={sla.priority} className="flex items-center justify-between bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-md group">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col gap-0 mr-1">
                      <Button variant="ghost" size="icon" className="h-4 w-4 p-0 hover:bg-slate-100 dark:hover:bg-slate-800" disabled={index === 0} onClick={() => moveSla(index, 'up')}>
                        <ChevronUp size={12} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-4 w-4 p-0 hover:bg-slate-100 dark:hover:bg-slate-800" disabled={index === slaSettings.length - 1} onClick={() => moveSla(index, 'down')}>
                        <ChevronDown size={12} />
                      </Button>
                    </div>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: sla.violationColor }} />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{sla.priority}</span>
                        {sla.isDefault && <Badge className="text-[8px] px-1 h-3 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">Default</Badge>}
                      </div>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock size={10} /> SLA: {sla.duration}h
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className={`h-6 w-6 ${sla.isDefault ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500'}`} onClick={() => setSlaDefault(sla.priority)} title={sla.isDefault ? "Default Priority" : "Set as Default"}>
                      <Star size={12} fill={sla.isDefault ? "currentColor" : "none"} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-indigo-600" onClick={() => {
                        if (window.confirm(`Load ${sla.priority} SLA for editing?`)) {
                           setNewPrioritySla({ ...sla });
                        }
                    }}>
                      <Pencil size={12} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-red-600" onClick={() => removeSla(sla.priority)}>
                      <X size={12} />
                    </Button>
                  </div>
                </div>
              ))}
              {slaSettings.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">No SLA settings configured.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="id_gen" className="space-y-4 pt-4">
            <div className="grid gap-2">
              <Label htmlFor="tck-prefix">ID Prefix</Label>
              <Input
                id="tck-prefix"
                placeholder="TCK"
                value={ticketIdSettings.prefix || ""}
                onChange={(e) =>
                  setTicketIdSettings({
                    ...ticketIdSettings,
                    prefix: e.target.value.toUpperCase(),
                  })
                }
              />
            </div>

            <div className="grid grid-cols-3 gap-4 border p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <div className="flex flex-col gap-2">
                <Label className="font-semibold text-xs text-slate-500 uppercase">
                  Include Date Parts
                </Label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="tck-include-year"
                    checked={ticketIdSettings.includeYear !== false}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        includeYear: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                  />
                  <Label htmlFor="tck-include-year" className="text-xs">Year (YY)</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="tck-include-month"
                    checked={ticketIdSettings.includeMonth !== false}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        includeMonth: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                  />
                  <Label htmlFor="tck-include-month" className="text-xs">Month (MM)</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="tck-include-date"
                    checked={ticketIdSettings.includeDate !== false}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        includeDate: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-600"
                  />
                  <Label htmlFor="tck-include-date" className="text-xs">Date (DD)</Label>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="font-semibold text-xs text-slate-500 uppercase">
                  Separators
                </Label>
                <div className="grid gap-1">
                  <Label htmlFor="tck-prefix-separator" className="text-[10px]">
                    After Prefix
                  </Label>
                  <Input
                    id="tck-prefix-separator"
                    value={ticketIdSettings.prefixSeparator || ""}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        prefixSeparator: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    placeholder="e.g. -"
                  />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="tck-date-separator" className="text-[10px]">
                    After Date
                  </Label>
                  <Input
                    id="tck-date-separator"
                    value={ticketIdSettings.dateSeparator || ""}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        dateSeparator: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    placeholder="e.g. -"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="font-semibold text-xs text-slate-500 uppercase">
                  Sequence
                </Label>
                <div className="grid gap-1">
                  <Label className="text-[10px]">Padding</Label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={ticketIdSettings.zeroCount || 4}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        zeroCount: parseInt(e.target.value) || 4,
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="grid gap-1">
                  <Label className="text-[10px]">Next ID No</Label>
                  <Input
                    type="number"
                    min="1"
                    value={ticketIdSettings.nextNumber}
                    onChange={(e) =>
                      setTicketIdSettings({
                        ...ticketIdSettings,
                        nextNumber: parseInt(e.target.value) || 1,
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold flex items-center justify-between">
              <span className="text-xs text-slate-500 uppercase">Live Preview:</span>
              <span className="text-sm text-indigo-700 dark:text-indigo-400 tracking-wider font-mono">
                {(() => {
                  const s = ticketIdSettings;
                  const now = new Date();
                  let datePart = "";
                  if (s.includeYear !== false)
                    datePart += now.toISOString().substring(2, 4);
                  if (s.includeMonth !== false)
                    datePart += now.toISOString().substring(5, 7);
                  if (s.includeDate !== false)
                    datePart += now.toISOString().substring(8, 10);

                  let res = s.prefix || "";
                  if (res && datePart && s.prefixSeparator)
                    res += s.prefixSeparator;
                  res += datePart;
                  if (res && s.dateSeparator) res += s.dateSeparator;
                  res += String(s.nextNumber).padStart(
                    s.zeroCount || 4,
                    "0",
                  );
                  return res;
                })()}
              </span>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="pt-4 border-t mt-4 dark:border-slate-800">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700 text-white" disabled={updateRcaMutation.isPending || updateSlaMutation.isPending}>
            Save All Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog open={!!optionToDelete} onOpenChange={(open) => !open && setOptionToDelete(null)}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Delete RCA Option</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the "{optionToDelete?.value}" option? This will not affect existing tickets using this RCA.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOptionToDelete(null)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmRemoveOption}>Confirm Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
