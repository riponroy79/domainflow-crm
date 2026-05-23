import React, { useState } from "react";
import {
  MoreHorizontal,
  Mail,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";
import { EmailTemplate } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EmailTemplatesViewProps {
  templates: EmailTemplate[];
  setTemplates: React.Dispatch<React.SetStateAction<EmailTemplate[]>>;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
}

export function EmailTemplatesView({
  templates,
  setTemplates,
  confirmAction,
}: EmailTemplatesViewProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState<Partial<EmailTemplate>>({
    name: "",
    alias: "",
    subject: "",
    body: "",
  });
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(
    null,
  );

  const handleSave = () => {
    if (editingTemplate) {
      setTemplates(
        templates.map((t) =>
          t.id === editingTemplate.id ? (newTemplate as EmailTemplate) : t,
        ),
      );
    } else {
      setTemplates([
        ...templates,
        {
          ...newTemplate,
          id: Math.random().toString(36).substr(2, 9),
          alias: newTemplate.alias || "",
          isActive: true,
        } as EmailTemplate,
      ]);
    }
    setIsAddOpen(false);
    setNewTemplate({ name: "", alias: "", subject: "", body: "" });
    setEditingTemplate(null);
  };

  const handleDelete = (id: string) => {
    confirmAction(
      "Delete Template",
      "Are you sure you want to delete this template?",
      () => {
        setTemplates(templates.filter((t) => t.id !== id));
      },
    );
  };

  const variables = ["{{name}}", "{{email}}", "{{company}}"];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Email Templates</h3>
        <Button
          onClick={() => {
            setIsAddOpen(true);
            setEditingTemplate(null);
            setNewTemplate({ name: "", alias: "", subject: "", body: "" });
          }}
        >
          Create Template
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t) => (
          <Card key={t.id} className="border-none shadow-sm dark:bg-slate-900/50">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg dark:bg-indigo-900/30 dark:text-indigo-400">
                  <Mail size={20} />
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={t.isActive ? "secondary" : "outline"}
                    className={
                      t.isActive
                        ? "bg-emerald-50 text-emerald-700 border-none dark:bg-emerald-900/30 dark:text-emerald-400"
                        : ""
                    }
                  >
                    {t.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <Switch
                    checked={t.isActive}
                    onCheckedChange={(checked) =>
                      setTemplates(
                        templates.map((tmp) =>
                          tmp.id === t.id ? { ...tmp, isActive: checked } : tmp,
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
                        onClick={() => {
                          setIsPreviewOpen(true);
                          setEditingTemplate(t);
                        }}
                      >
                        <Eye size={14} className="mr-2" /> Preview
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          confirmAction(
                            "Edit Template",
                            "Are you sure you want to edit this template?",
                            () => {
                              setIsAddOpen(true);
                              setEditingTemplate(t);
                              setNewTemplate(t);
                            },
                          )
                        }
                      >
                        <Edit size={14} className="mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDelete(t.id)}
                      >
                        <Trash2 size={14} className="mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardTitle className="mt-4">{t.name}</CardTitle>
              {t.alias && (
                <Badge variant="secondary" className="mt-1 w-fit">
                  Shown as: {t.alias}
                </Badge>
              )}
              <CardDescription className="line-clamp-1 mt-1 font-medium text-slate-700 dark:text-slate-300">
                Subject: {t.subject}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/80 rounded-lg border border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 line-clamp-3 font-mono whitespace-pre-wrap">
                  {t.body}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {isAddOpen && (
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingTemplate
                  ? "Edit Email Template"
                  : "Create Email Template"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input
                    placeholder="Name"
                    value={newTemplate.name || ""}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shown AS (Alias)</Label>
                  <Input
                    placeholder="Alias"
                    value={newTemplate.alias || ""}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, alias: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  placeholder="Subject"
                  value={newTemplate.subject || ""}
                  onChange={(e) =>
                    setNewTemplate({ ...newTemplate, subject: e.target.value })
                  }
                />
              </div>
              <div className="flex gap-2">
                {variables.map((v) => (
                  <Badge
                    key={v}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() =>
                      setNewTemplate({
                        ...newTemplate,
                        body: (newTemplate.body || "") + v,
                      })
                    }
                  >
                    {v}
                  </Badge>
                ))}
              </div>
              <Textarea
                placeholder="Body"
                value={newTemplate.body || ""}
                onChange={(e) =>
                  setNewTemplate({ ...newTemplate, body: e.target.value })
                }
                rows={10}
              />
              <Button onClick={handleSave} className="bg-indigo-600">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {isPreviewOpen && editingTemplate && (
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Preview: {editingTemplate.name}</DialogTitle>
            </DialogHeader>
            <div className="p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <p className="font-bold">Subject: {editingTemplate.subject}</p>
              <p className="mt-4 whitespace-pre-wrap">{editingTemplate.body}</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
