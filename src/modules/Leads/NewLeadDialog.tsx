import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lead } from "@/types";

interface NewLeadDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  newLeadForm: Partial<Lead>;
  setNewLeadForm: (lead: Partial<Lead>) => void;
  onSave: () => void;
  sources: string[];
}

export function NewLeadDialog({
  isOpen,
  onOpenChange,
  newLeadForm,
  setNewLeadForm,
  onSave,
  sources,
}: NewLeadDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Lead</DialogTitle>
          <DialogDescription>
            Enter the details for your new prospective client.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Full Name</Label>
            <Input
              placeholder="e.g., John Smith"
              value={newLeadForm.name}
              onChange={(e) =>
                setNewLeadForm({ ...newLeadForm, name: e.target.value })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Company Name</Label>
            <Input
              placeholder="e.g., Acme Corp"
              value={newLeadForm.company}
              onChange={(e) =>
                setNewLeadForm({ ...newLeadForm, company: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Email Address</Label>
              <Input
                type="email"
                placeholder="john@example.com"
                value={newLeadForm.email}
                onChange={(e) =>
                  setNewLeadForm({ ...newLeadForm, email: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Contact Number</Label>
              <Input
                type="tel"
                placeholder="+44..."
                value={newLeadForm.phone || ""}
                onChange={(e) =>
                  setNewLeadForm({ ...newLeadForm, phone: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Source</Label>
            <Select
              value={newLeadForm.source}
              onValueChange={(v) =>
                setNewLeadForm({ ...newLeadForm, source: v })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sources.map((source) => (
                  <SelectItem key={source} value={source}>
                    {source}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-indigo-600" onClick={onSave}>
            Create Lead
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
