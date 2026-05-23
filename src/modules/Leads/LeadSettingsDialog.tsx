import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { LeadSettings } from "@/types";

interface LeadSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LeadSettings;
  onUpdate: (settings: LeadSettings) => void;
  confirmAction: (title: string, description: string, onConfirm: () => void) => void;
}

export function LeadSettingsDialog({
  isOpen,
  onClose,
  settings,
  onUpdate,
  confirmAction,
}: LeadSettingsDialogProps) {
  const [localStatuses, setLocalStatuses] = useState<string[]>([]);
  const [localSources, setLocalSources] = useState<string[]>([]);
  const [newStatus, setNewStatus] = useState("");
  const [newSource, setNewSource] = useState("");

  const [editingStatusIndex, setEditingStatusIndex] = useState<number | null>(null);
  const [editingStatusValue, setEditingStatusValue] = useState("");

  const [editingSourceIndex, setEditingSourceIndex] = useState<number | null>(null);
  const [editingSourceValue, setEditingSourceValue] = useState("");

  useEffect(() => {
    if (isOpen) {
      setLocalStatuses([...settings.statuses]);
      setLocalSources([...settings.sources]);
      setEditingStatusIndex(null);
      setEditingSourceIndex(null);
    }
  }, [isOpen, settings]);

  const handleAddStatus = () => {
    if (newStatus && !localStatuses.includes(newStatus)) {
      setLocalStatuses([...localStatuses, newStatus]);
      setNewStatus("");
    }
  };

  const handleEditStatusClick = (index: number) => {
    setEditingStatusIndex(index);
    setEditingStatusValue(localStatuses[index]);
  };

  const handleSaveStatusEdit = (index: number) => {
    if (!editingStatusValue.trim() || editingStatusValue === localStatuses[index]) {
      setEditingStatusIndex(null);
      return;
    }
    confirmAction(
      "Edit Lead Status",
      `Are you sure you want to change "${localStatuses[index]}" to "${editingStatusValue}"? This might cause confusion if leads already have this status.`,
      () => {
        const newStatuses = [...localStatuses];
        newStatuses[index] = editingStatusValue.trim();
        setLocalStatuses(newStatuses);
        setEditingStatusIndex(null);
      }
    );
  };

  const handleRemoveStatus = (status: string, index: number) => {
    confirmAction(
      "Delete Lead Status",
      `Are you sure you want to delete the status "${status}"?`,
      () => {
        setLocalStatuses(localStatuses.filter((_, i) => i !== index));
      }
    );
  };

  const handleAddSource = () => {
    if (newSource && !localSources.includes(newSource)) {
      setLocalSources([...localSources, newSource]);
      setNewSource("");
    }
  };

  const handleEditSourceClick = (index: number) => {
    setEditingSourceIndex(index);
    setEditingSourceValue(localSources[index]);
  };

  const handleSaveSourceEdit = (index: number) => {
    if (!editingSourceValue.trim() || editingSourceValue === localSources[index]) {
      setEditingSourceIndex(null);
      return;
    }
    confirmAction(
      "Edit Lead Source",
      `Are you sure you want to change "${localSources[index]}" to "${editingSourceValue}"?`,
      () => {
        const newSources = [...localSources];
        newSources[index] = editingSourceValue.trim();
        setLocalSources(newSources);
        setEditingSourceIndex(null);
      }
    );
  };

  const handleRemoveSource = (source: string, index: number) => {
    confirmAction(
      "Delete Lead Source",
      `Are you sure you want to delete the source "${source}"?`,
      () => {
        setLocalSources(localSources.filter((_, i) => i !== index));
      }
    );
  };

  const handleSave = () => {
    onUpdate({
      statuses: localStatuses,
      sources: localSources,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Lead Module Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase text-slate-400 tracking-wider">Lead Statuses</h4>
            <div className="flex gap-2">
              <Input
                placeholder="New Status..."
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddStatus()}
              />
              <Button onClick={handleAddStatus} size="sm" className="shrink-0 bg-indigo-600">
                <Plus size={16} />
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              {localStatuses.map((status, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border border-slate-100 dark:border-slate-800 px-3 py-2 rounded-lg"
                >
                  {editingStatusIndex === index ? (
                    <div className="flex-1 flex items-center gap-2 mr-2">
                      <Input 
                        value={editingStatusValue} 
                        onChange={(e) => setEditingStatusValue(e.target.value)}
                        className="h-8"
                        autoFocus
                        onKeyPress={(e) => e.key === "Enter" && handleSaveStatusEdit(index)}
                      />
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600" onClick={() => handleSaveStatusEdit(index)}>
                        <Check size={14} />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400" onClick={() => setEditingStatusIndex(null)}>
                        <X size={14} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-medium">{status}</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-indigo-600"
                          onClick={() => handleEditStatusClick(index)}
                        >
                          <Edit2 size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-red-500"
                          onClick={() => handleRemoveStatus(status, index)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-sm font-bold uppercase text-slate-400 tracking-wider">Lead Sources</h4>
            <div className="flex gap-2">
              <Input
                placeholder="New Source..."
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddSource()}
              />
              <Button onClick={handleAddSource} size="sm" className="shrink-0 bg-indigo-600">
                <Plus size={16} />
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              {localSources.map((source, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border border-slate-100 dark:border-slate-800 px-3 py-2 rounded-lg"
                >
                  {editingSourceIndex === index ? (
                    <div className="flex-1 flex items-center gap-2 mr-2">
                      <Input 
                        value={editingSourceValue} 
                        onChange={(e) => setEditingSourceValue(e.target.value)}
                        className="h-8"
                        autoFocus
                        onKeyPress={(e) => e.key === "Enter" && handleSaveSourceEdit(index)}
                      />
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600" onClick={() => handleSaveSourceEdit(index)}>
                        <Check size={14} />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400" onClick={() => setEditingSourceIndex(null)}>
                        <X size={14} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-medium">{source}</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-indigo-600"
                          onClick={() => handleEditSourceClick(index)}
                        >
                          <Edit2 size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-red-500"
                          onClick={() => handleRemoveSource(source, index)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
