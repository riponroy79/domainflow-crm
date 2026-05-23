import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { DynamicForm, Account } from "@/types";
import { SearchableAccountPicker } from "../Accounts/SearchableAccountPicker";

interface WorkflowStepFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  activeStepForm: DynamicForm | null;
  onSave: (data: Record<string, any>) => void;
  accounts: Account[];
}

export function WorkflowStepFormDialog({
  isOpen,
  onOpenChange,
  activeStepForm,
  onSave,
  accounts,
}: WorkflowStepFormDialogProps) {
  const [formData, setFormData] = React.useState<Record<string, any>>({});

  React.useEffect(() => {
    if (isOpen) {
      setFormData({});
    }
  }, [isOpen, activeStepForm]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Step Component: {activeStepForm?.name}</DialogTitle>
          <DialogDescription>
            Additional information required for this workflow step.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          {activeStepForm?.rows.map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {row.fields.map((field) => (
                <div key={field.id} className="grid gap-2">
                  <Label className="flex items-center gap-1">
                    {field.label}
                    {field.required && <span className="text-red-500">*</span>}
                  </Label>
                  {field.type === "textarea" ? (
                    <Textarea 
                      placeholder={field.placeholder} 
                      value={formData[field.id] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                    />
                  ) : field.type === "select" ? (
                    <Select 
                      value={formData[field.id] || ""}
                      onValueChange={(v) => setFormData({ ...formData, [field.id]: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={field.placeholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === "checkbox" ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={field.id}
                        checked={formData[field.id] || false}
                        onChange={(e) => setFormData({ ...formData, [field.id]: e.target.checked })}
                        className="w-4 h-4 rounded border-slate-300"
                      />
                      <label htmlFor={field.id} className="text-sm text-slate-600">
                        {field.placeholder || "Yes / No"}
                      </label>
                    </div>
                  ) : field.type === "account" ? (
                    <SearchableAccountPicker
                      value={formData[field.id] || ""}
                      onChange={(v) => setFormData({ ...formData, [field.id]: v })}
                      accounts={accounts}
                    />
                  ) : (
                    <Input
                      type={field.type === "number" ? "number" : field.type === "email" ? "email" : "text"}
                      placeholder={field.placeholder}
                      value={formData[field.id] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button className="bg-indigo-600" onClick={() => onSave(formData)}>
              Submit & Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
