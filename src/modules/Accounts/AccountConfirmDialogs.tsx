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
import { AlertCircle, Edit } from "lucide-react";
import { Account } from "@/types";

interface DeleteAccountConfirmationProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  accountName?: string;
  onConfirm: () => void;
}

export function DeleteAccountConfirmation({
  isOpen,
  onOpenChange,
  accountName,
  onConfirm,
}: DeleteAccountConfirmationProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle size={20} /> Confirm Delete
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{accountName}</strong>? This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
            onClick={onConfirm}
          >
            Delete Account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditAccountConfirmationProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  accountName?: string;
  onConfirm: () => void;
}

export function EditAccountConfirmation({
  isOpen,
  onOpenChange,
  accountName,
  onConfirm,
}: EditAccountConfirmationProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-indigo-600">
            <Edit size={20} /> Confirm Edit
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to modify the details for{" "}
            <strong>{accountName}</strong>?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={onConfirm}
          >
            Proceed to Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
