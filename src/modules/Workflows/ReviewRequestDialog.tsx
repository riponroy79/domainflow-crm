import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ReviewRequestDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  instructions?: string;
  onApprove: (comment: string) => void;
  onSendBack: (comment: string, sendBackTo: string) => void;
}

export function ReviewRequestDialog({
  isOpen,
  onOpenChange,
  instructions,
  onApprove,
  onSendBack,
}: ReviewRequestDialogProps) {
  const [comment, setComment] = useState("");
  const [isSendingBack, setIsSendingBack] = useState(false);
  const [sendBackTo, setSendBackTo] = useState("Initiating User");

  const handleApprove = () => {
    onApprove(comment);
    setComment("");
    setIsSendingBack(false);
    onOpenChange(false);
  };

  const handleSendBack = () => {
    if (!isSendingBack) {
      setIsSendingBack(true);
      return;
    }
    onSendBack(comment, sendBackTo);
    setComment("");
    setIsSendingBack(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) setIsSendingBack(false);
    }}>
      <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl bg-slate-50 dark:bg-slate-900">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent">
            Request Review
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          {instructions && (
            <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border-l-4 border-amber-500 rounded-lg text-sm text-amber-800 dark:text-amber-200">
              {instructions}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Comments
            </Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Provide your feedback here..."
              className="resize-none h-32 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 shadow-inner"
            />
          </div>

          {isSendingBack && (
            <div className="space-y-2 p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Return Case To
              </Label>
              <Select value={sendBackTo} onValueChange={setSendBackTo}>
                <SelectTrigger className="h-12 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 font-bold">
                  <SelectValue placeholder="Select who to return this to..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Initiating User" className="py-3 font-bold">Initiating User</SelectItem>
                  <SelectItem value="Immediate User" className="py-3 font-bold">Immediate User</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter className="flex-row sm:justify-end gap-2">
          {isSendingBack ? (
            <>
              <Button
                variant="ghost"
                className="rounded-xl font-bold"
                onClick={() => setIsSendingBack(false)}
              >
                Cancel
              </Button>
              <Button
                className="rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold"
                onClick={handleSendBack}
              >
                Confirm Send Back
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="rounded-xl border-rose-200 hover:bg-rose-50 text-rose-600 font-bold"
                onClick={handleSendBack}
              >
                Send Back
              </Button>
              <Button
                className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                onClick={handleApprove}
              >
                Approve
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
