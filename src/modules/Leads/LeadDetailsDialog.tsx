import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lead, LeadSettings } from "@/types";

interface LeadDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onUpdateLead: (lead: Lead) => void;
  onConvertToDeal: (lead: Lead) => void;
  leadSettings: LeadSettings;
  currentUserName?: string;
  confirmAction?: (title: string, desc: string, onConfirm: () => void) => void;
}

export function LeadDetailsDialog({
  isOpen,
  onClose,
  lead,
  onUpdateLead,
  onConvertToDeal,
  leadSettings,
  currentUserName = "System",
  confirmAction,
}: LeadDetailsDialogProps) {
  const [editedLead, setEditedLead] = useState<Lead | null>(null);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (lead) {
      setEditedLead({ ...lead });
      setNewComment("");
    }
  }, [lead, isOpen]);

  if (!lead || !editedLead) return null;

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment = {
      id: Math.random().toString(36).substr(2, 9),
      text: newComment,
      user: currentUserName,
      timestamp: new Date().toLocaleString(),
    };
    setEditedLead({
      ...editedLead,
      comments: [...(editedLead.comments || []), comment],
    });
    setNewComment("");
  };

  const handleSave = () => {
    if (
      editedLead.status === "Qualified" &&
      lead?.status !== "Qualified" &&
      confirmAction
    ) {
      confirmAction(
        "Qualify Lead",
        "Are you sure you want to qualify this lead? It will be moved to the Pipeline.",
        () => {
          onConvertToDeal(editedLead);
          onClose();
        },
      );
    } else if (
      editedLead.status === "Disqualified" &&
      lead?.status !== "Disqualified" &&
      confirmAction
    ) {
      confirmAction(
        "Disqualify Lead",
        "Are you sure you want to disqualify this lead? It will remain in the designated tab.",
        () => {
          onUpdateLead(editedLead);
          onClose();
        },
      );
    } else {
      onUpdateLead(editedLead);
      onClose();
    }
  };

  const handleStatusChange = (status: string) => {
    const updated = { ...editedLead, status };
    setEditedLead(updated);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Lead Details</DialogTitle>
          <DialogDescription>
            Record ID: {lead.id} • Created: {lead.createdAt}
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="details" className="mt-4">
          <TabsList className="bg-slate-100 dark:bg-slate-900 border-none p-1 w-full flex justify-start">
            <TabsTrigger value="details" className="px-6">
              Details
            </TabsTrigger>
            <TabsTrigger value="activity" className="px-6">
              Activity History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6 py-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-lg font-bold">
                {lead.name[0]}
              </div>
              <div className="flex-1">
                <Input
                  value={editedLead.name}
                  onChange={(e) =>
                    setEditedLead({ ...editedLead, name: e.target.value })
                  }
                  className="font-bold text-lg h-auto py-1 px-2 mb-1"
                />
                <Input
                  value={editedLead.company}
                  onChange={(e) =>
                    setEditedLead({ ...editedLead, company: e.target.value })
                  }
                  className="text-slate-500 h-auto py-0.5 px-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-bold uppercase text-slate-400 tracking-wider">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={editedLead.status}
                  onValueChange={handleStatusChange}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {leadSettings.statuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Source</Label>
                <Select
                  value={editedLead.source}
                  onValueChange={(source) =>
                    setEditedLead({ ...editedLead, source })
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {leadSettings.sources.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Email Address
                </Label>
                <Input
                  type="email"
                  value={editedLead.email}
                  onChange={(e) =>
                    setEditedLead({ ...editedLead, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Contact Number
                </Label>
                <Input
                  type="tel"
                  value={editedLead.phone || ""}
                  onChange={(e) =>
                    setEditedLead({ ...editedLead, phone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-4">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Comments
                </Label>

                <div className="space-y-4 max-h-[250px] overflow-y-auto pr-2 flex flex-col p-2 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                  {editedLead.comments && editedLead.comments.length > 0 ? (
                    [...editedLead.comments].map((comment) => {
                      const isCurrentUser = comment.user === currentUserName;
                      return (
                        <div
                          key={comment.id}
                          className={`flex flex-col max-w-[85%] ${isCurrentUser ? "self-end items-end" : "self-start items-start"}`}
                        >
                          <div className="text-[10px] text-slate-400 mb-1 px-1">
                            {isCurrentUser ? "You" : comment.user} •{" "}
                            {new Date(comment.timestamp).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                            , {new Date(comment.timestamp).toLocaleDateString()}
                          </div>
                          <div
                            className={`p-3 text-sm shadow-sm ${isCurrentUser ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm" : "bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-sm"}`}
                          >
                            <p className="whitespace-pre-wrap leading-relaxed">
                              {comment.text}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-sm text-center py-8 text-slate-400 italic">
                      No comments in this conversation yet.
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Textarea
                    placeholder="Type your comment..."
                    className="min-h-[60px] flex-1 resize-none"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={handleAddComment}
                      className="bg-orange-600 hover:bg-orange-700 text-white h-8 font-semibold w-[72px]"
                      disabled={!newComment.trim()}
                    >
                      Post
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs text-slate-700 hover:text-slate-900 w-[72px]"
                      onClick={() => setNewComment("")}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {lead.aiScore !== undefined && (
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold">AI Lead Score</span>
                  <Badge className="bg-indigo-600 font-bold">
                    {lead.aiScore}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">{lead.scoringReason}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="py-4">
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4">
              {editedLead.activities && editedLead.activities.length > 0 ? (
                [...editedLead.activities].reverse().map((activity) => (
                  <div key={activity.id} className="flex gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div>
                      <p className="font-medium whitespace-pre-wrap">
                        {activity.action}
                      </p>
                      <p className="text-xs text-slate-500">
                        By {activity.user} • {activity.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex gap-3 text-sm italic text-slate-400">
                  No activity recorded for this lead yet.
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSave}
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
