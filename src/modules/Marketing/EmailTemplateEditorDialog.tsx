import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface EmailTemplateEditorDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EmailTemplateEditorDialog({
  isOpen,
  onOpenChange,
}: EmailTemplateEditorDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Email Template Editor</DialogTitle>
          <DialogDescription>
            Design and refine your automated email content.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Template Name</Label>
            <Input placeholder="e.g., Welcome Email" />
          </div>
          <div className="grid gap-2">
            <Label>Subject Line</Label>
            <Input placeholder="Welcome to DomainFlow!" />
          </div>
          <div className="grid gap-2">
            <Label>Email Content (HTML/Markdown)</Label>
            <Textarea
              className="min-h-[200px]"
              placeholder="Hi {{name}}, welcome to..."
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-indigo-600"
            onClick={() => onOpenChange(false)}
          >
            Save Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
