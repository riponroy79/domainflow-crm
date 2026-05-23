import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface MarketingEditorDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  onSave: () => void;
}

export const MarketingEditorDialog: React.FC<MarketingEditorDialogProps> = ({
  isOpen,
  onOpenChange,
  onClose,
  onSave,
}) => {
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
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-indigo-600" onClick={onSave}>
            Save Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
