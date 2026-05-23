import React, { useState } from "react";
import {
  Plus,
  Clock,
  MoreHorizontal,
} from "lucide-react";
import { SLA } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SLAViewProps {
  slas: SLA[];
  setSlas: React.Dispatch<React.SetStateAction<SLA[]>>;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
}

export function SLAView({
  slas,
  setSlas,
  confirmAction,
}: SLAViewProps) {
  const [isAddSLAOpen, setIsAddSLAOpen] = useState(false);
  const [newSLA, setNewSLA] = useState<Partial<SLA>>({
    name: "",
    alias: "",
    type: "Normal",
    responseTime: 24,
    resolutionTime: 72,
    description: "",
  });
  const [editingSLAId, setEditingSLAId] = useState<string | null>(null);

  const handleSaveSLA = () => {
    if (!newSLA.name) return;

    if (editingSLAId) {
      setSlas(
        slas.map((s) =>
          s.id === editingSLAId ? { ...s, ...(newSLA as SLA) } : s,
        ),
      );
    } else {
      const slaToAdd: SLA = {
        ...(newSLA as SLA),
        id: Math.random().toString(36).substr(2, 9),
        alias: newSLA.alias || "",
        isActive: true,
      };
      setSlas([...slas, slaToAdd]);
    }
    setIsAddSLAOpen(false);
    setNewSLA({
      name: "",
      alias: "",
      type: "Normal",
      responseTime: 24,
      resolutionTime: 72,
      description: "",
    });
    setEditingSLAId(null);
  };

  const handleDeleteSLA = (id: string) => {
    confirmAction(
      "Delete SLA",
      "Are you sure you want to delete this SLA?",
      () => {
        setSlas(slas.filter((s) => s.id !== id));
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Service Level Agreements
          </h2>
          <p className="text-slate-500 mt-1">
            Define response and resolution times for different priority levels.
          </p>
        </div>
        <Button
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={() => {
            setNewSLA({
              name: "",
              alias: "",
              type: "Normal",
              responseTime: 24,
              resolutionTime: 72,
              description: "",
            });
            setEditingSLAId(null);
            setIsAddSLAOpen(true);
          }}
        >
          <Plus size={16} className="mr-2" /> Create SLA
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {slas.map((sla) => (
          <Card key={sla.id} className="border-none shadow-sm dark:bg-slate-900/50">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div
                  className={`p-2 rounded-lg ${
                    sla.type === "Critical"
                      ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                      : sla.type === "Urgent"
                        ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                  }`}
                >
                  <Clock size={20} />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={sla.isActive}
                    onCheckedChange={(checked) =>
                      setSlas(
                        slas.map((s) =>
                          s.id === sla.id ? { ...s, isActive: checked } : s,
                        ),
                      )
                    }
                  />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal size={14} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          confirmAction(
                            "Edit SLA",
                            "Are you sure you want to edit this SLA?",
                            () => {
                              setEditingSLAId(sla.id);
                              setNewSLA(sla);
                              setIsAddSLAOpen(true);
                            },
                          )
                        }
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDeleteSLA(sla.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardTitle className="mt-4">{sla.name}</CardTitle>
              <div className="flex gap-2 mt-1">
                <Badge variant="outline">{sla.type}</Badge>
                {sla.alias && (
                  <Badge variant="secondary">Shown as: {sla.alias}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Response
                  </p>
                  <p className="text-sm font-medium">
                    {sla.responseTime} Hours
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Resolution
                  </p>
                  <p className="text-sm font-medium">
                    {sla.resolutionTime} Hours
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2">
                {sla.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddSLAOpen} onOpenChange={setIsAddSLAOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>
              {editingSLAId ? "Edit SLA" : "Create New SLA"}
            </DialogTitle>
            <DialogDescription>
              Set the performance standards for this agreement.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>SLA Name</Label>
                <Input
                  value={newSLA.name}
                  onChange={(e) =>
                    setNewSLA({ ...newSLA, name: e.target.value })
                  }
                  placeholder="e.g., Premium Support"
                />
              </div>
              <div className="space-y-2">
                <Label>Shown AS (Alias)</Label>
                <Input
                  value={newSLA.alias}
                  onChange={(e) =>
                    setNewSLA({ ...newSLA, alias: e.target.value })
                  }
                  placeholder="e.g., High"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>SLA Type</Label>
              <Select
                value={newSLA.type}
                onValueChange={(v: any) => setNewSLA({ ...newSLA, type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Response Time (Hrs)</Label>
                <Input
                  type="number"
                  value={newSLA.responseTime}
                  onChange={(e) =>
                    setNewSLA({
                      ...newSLA,
                      responseTime: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Resolution Time (Hrs)</Label>
                <Input
                  type="number"
                  value={newSLA.resolutionTime}
                  onChange={(e) =>
                    setNewSLA({
                      ...newSLA,
                      resolutionTime: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newSLA.description}
                onChange={(e) =>
                  setNewSLA({ ...newSLA, description: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
             <Button variant="outline" onClick={() => setIsAddSLAOpen(false)}>Cancel</Button>
             <Button onClick={handleSaveSLA} className="bg-indigo-600">Save SLA</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
