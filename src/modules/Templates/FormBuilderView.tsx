import React, { useState } from "react";
import {
  Plus,
  FileText,
  Edit,
  Trash2,
  MoreHorizontal,
  ChevronsUpDown,
  Check,
} from "lucide-react";
import { DynamicForm, SLA, FormRow, FormField } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface FormBuilderViewProps {
  forms: DynamicForm[];
  setForms: React.Dispatch<React.SetStateAction<DynamicForm[]>>;
  slas: SLA[];
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
}

export function FormBuilderView({
  forms,
  setForms,
  slas,
  confirmAction,
}: FormBuilderViewProps) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [newForm, setNewForm] = useState<Partial<DynamicForm>>({
    name: "",
    alias: "",
    description: "",
    rows: [],
  });
  const [editingFormId, setEditingFormId] = useState<string | null>(null);

  const handleDeleteForm = (id: string) => {
    confirmAction(
      "Delete Form",
      "Are you sure you want to delete this form?",
      () => {
        setForms(forms.filter((f) => f.id !== id));
      },
    );
  };

  const handleAddRow = () => {
    const newRow: FormRow = {
      id: Math.random().toString(36).substr(2, 9),
      fields: [],
    };
    setNewForm({ ...newForm, rows: [...(newForm.rows || []), newRow] });
  };

  const handleAddField = (rowId: string) => {
    const newField: FormField = {
      id: Math.random().toString(36).substr(2, 9),
      label: "New Field",
      type: "text",
      required: false,
      characterLimit: 30,
    };
    setNewForm({
      ...newForm,
      rows: newForm.rows?.map((r) =>
        r.id === rowId ? { ...r, fields: [...r.fields, newField] } : r,
      ),
    });
  };

  const handleUpdateField = (
    rowId: string,
    fieldId: string,
    updates: Partial<FormField>,
  ) => {
    setNewForm({
      ...newForm,
      rows: newForm.rows?.map((r) =>
        r.id === rowId
          ? {
              ...r,
              fields: r.fields.map((f) =>
                f.id === fieldId ? { ...f, ...updates } : f,
              ),
            }
          : r,
      ),
    });
  };

  const handleRemoveField = (rowId: string, fieldId: string) => {
    setNewForm({
      ...newForm,
      rows: newForm.rows?.map((r) =>
        r.id === rowId
          ? { ...r, fields: r.fields.filter((f) => f.id !== fieldId) }
          : r,
      ),
    });
  };

  const handleSaveForm = () => {
    if (!newForm.name) return;

    if (editingFormId) {
      setForms(
        forms.map((f) =>
          f.id === editingFormId ? { ...f, ...(newForm as DynamicForm) } : f,
        ),
      );
    } else {
      const formToAdd: DynamicForm = {
        ...(newForm as DynamicForm),
        id: Math.random().toString(36).substr(2, 9),
        isActive: true,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setForms([...forms, formToAdd]);
    }
    setIsAddFormOpen(false);
    setNewForm({ name: "", description: "", rows: [] });
    setEditingFormId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Form Builder</h2>
          <p className="text-slate-500 mt-1">
            Create and manage dynamic forms.
          </p>
        </div>
        <Button
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={() => {
            setNewForm({ name: "", description: "", rows: [] });
            setEditingFormId(null);
            setIsAddFormOpen(true);
          }}
        >
          <Plus size={16} className="mr-2" /> Create Form
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forms.map((form) => (
          <Card key={form.id} className="border-none shadow-sm">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
                  <FileText size={20} />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={(checked) =>
                      setForms(
                        forms.map((f) =>
                          f.id === form.id ? { ...f, isActive: checked } : f,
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
                            "Edit Form",
                            "Are you sure you want to edit this form?",
                            () => {
                              setEditingFormId(form.id);
                              setNewForm(form);
                              setIsAddFormOpen(true);
                            },
                          )
                        }
                      >
                        <Edit size={14} className="mr-2" /> Edit Form
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDeleteForm(form.id)}
                      >
                        <Trash2 size={14} className="mr-2" /> Delete Form
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardTitle className="mt-4">{form.name}</CardTitle>
              {form.alias && (
                <Badge variant="secondary" className="mt-1">
                  Shown as: {form.alias}
                </Badge>
              )}
              <CardDescription>{form.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-slate-400">
                {(form.rows || []).reduce(
                  (acc, row) => acc + (row.fields?.length || 0),
                  0,
                )}{" "}
                Fields
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddFormOpen} onOpenChange={setIsAddFormOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingFormId ? "Edit Form" : "Create New Form"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Form Name</Label>
                <Input
                  value={newForm.name || ""}
                  onChange={(e) =>
                    setNewForm({ ...newForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Shown AS (Alias)</Label>
                <Input
                  value={newForm.alias || ""}
                  onChange={(e) =>
                    setNewForm({ ...newForm, alias: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newForm.description || ""}
                onChange={(e) =>
                  setNewForm({ ...newForm, description: e.target.value })
                }
              />
            </div>

            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-bold">Form Structure</Label>
                <Button variant="outline" size="sm" onClick={handleAddRow}>
                  <Plus size={14} className="mr-1" /> Add Row
                </Button>
              </div>

              <div className="space-y-4">
                {newForm.rows?.map((row, rowIdx) => (
                  <div
                    key={row.id}
                    className="p-4 border rounded-xl bg-slate-50 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <Label className="font-semibold">Row {rowIdx + 1}</Label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddField(row.id)}
                      >
                        <Plus size={14} className="mr-1" /> Add Field
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {row.fields.map((field) => (
                        <div
                          key={field.id}
                          className="p-3 border rounded-lg bg-white space-y-2"
                        >
                          <div className="flex justify-between items-center">
                            <Input
                              value={field.label}
                              onChange={(e) =>
                                handleUpdateField(row.id, field.id, {
                                  label: e.target.value,
                                })
                              }
                              className="h-7 text-sm font-medium"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-red-500"
                              onClick={() =>
                                handleRemoveField(row.id, field.id)
                              }
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                          <Select
                            value={field.type}
                            onValueChange={(v: any) =>
                              handleUpdateField(row.id, field.id, { type: v })
                            }
                          >
                            <SelectTrigger className="h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text</SelectItem>
                              <SelectItem value="number">Number</SelectItem>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="select">Select</SelectItem>
                              <SelectItem value="textarea">Textarea</SelectItem>
                              <SelectItem value="checkbox">Checkbox</SelectItem>
                              <SelectItem value="account">Account</SelectItem>
                              <SelectItem value="sla">SLA</SelectItem>
                            </SelectContent>
                          </Select>

                          {field.type === "sla" && (
                            <div className="space-y-1">
                              <Label className="text-[10px] text-slate-500">
                                Select SLAs (Multiple)
                              </Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full h-7 text-xs justify-between"
                                  >
                                    {field.slaIds?.length
                                      ? `${field.slaIds.length} Selected`
                                      : "Choose SLAs"}
                                    <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-[200px] p-0"
                                  align="start"
                                >
                                  <Command>
                                    <CommandInput
                                      placeholder="Search SLAs..."
                                      className="h-8"
                                    />
                                    <CommandList>
                                      <CommandEmpty>
                                        No SLAs found.
                                      </CommandEmpty>
                                      <CommandGroup>
                                        {slas.map((sla) => (
                                          <CommandItem
                                            key={sla.id}
                                            onSelect={() => {
                                              const currentIds =
                                                field.slaIds || [];
                                              const newIds =
                                                currentIds.includes(sla.id)
                                                  ? currentIds.filter(
                                                      (id) => id !== sla.id,
                                                    )
                                                  : [...currentIds, sla.id];
                                              handleUpdateField(
                                                row.id,
                                                field.id,
                                                { slaIds: newIds },
                                              );
                                            }}
                                            className="flex items-center gap-2"
                                          >
                                            <div
                                              className={cn(
                                                "w-4 h-4 border rounded flex items-center justify-center",
                                                field.slaIds?.includes(sla.id) ? "bg-indigo-600 border-indigo-600" : "border-slate-300"
                                              )}
                                            >
                                              {field.slaIds?.includes(
                                                sla.id,
                                              ) && (
                                                <Check
                                                  size={10}
                                                  className="text-white"
                                                />
                                              )}
                                            </div>
                                            {sla.name}
                                          </CommandItem>
                                        ))}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}

                          {["text", "number", "email", "textarea"].includes(
                            field.type,
                          ) && (
                            <div className="flex items-center gap-2 text-xs">
                              <Label className="text-[10px] text-slate-500">Limit</Label>
                              <Input
                                type="number"
                                value={field.characterLimit || ""}
                                onChange={(e) =>
                                    handleUpdateField(row.id, field.id, { characterLimit: parseInt(e.target.value) || 0 })
                                }
                                className="h-6 w-16"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t sticky bottom-0 bg-white">
             <Button variant="outline" onClick={() => setIsAddFormOpen(false)}>Cancel</Button>
             <Button onClick={handleSaveForm} className="bg-indigo-600">Save Form</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
