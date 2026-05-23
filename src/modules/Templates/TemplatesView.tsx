import React from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { DynamicForm, SLA, EmailTemplate } from "@/types";
import { FormBuilderView } from "./FormBuilderView";
import { EmailTemplatesView } from "./EmailTemplatesView";
import { SLAView } from "./SLAView";

interface TemplatesViewProps {
  forms: DynamicForm[];
  setForms: React.Dispatch<React.SetStateAction<DynamicForm[]>>;
  slas: SLA[];
  setSlas: React.Dispatch<React.SetStateAction<SLA[]>>;
  emailTemplates: EmailTemplate[];
  setEmailTemplates: React.Dispatch<React.SetStateAction<EmailTemplate[]>>;
  confirmAction: (
    title: string,
    description: string,
    onConfirm: () => void,
  ) => void;
}

export function TemplatesView({
  forms,
  setForms,
  slas,
  setSlas,
  emailTemplates,
  setEmailTemplates,
  confirmAction,
}: TemplatesViewProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
      <Tabs defaultValue="form-builder" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 mb-6 flex-wrap">
          <TabsTrigger
            value="form-builder"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            Form Builder
          </TabsTrigger>
          <TabsTrigger
            value="email-template"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            Email Template
          </TabsTrigger>
          <TabsTrigger
            value="sla"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-4 py-2"
          >
            SLA
          </TabsTrigger>
        </TabsList>
        <TabsContent value="form-builder">
          <FormBuilderView
            forms={forms}
            setForms={setForms}
            slas={slas}
            confirmAction={confirmAction}
          />
        </TabsContent>
        <TabsContent value="email-template">
          <EmailTemplatesView
            templates={emailTemplates}
            setTemplates={setEmailTemplates}
            confirmAction={confirmAction}
          />
        </TabsContent>
        <TabsContent value="sla">
          <SLAView
            slas={slas}
            setSlas={setSlas}
            confirmAction={confirmAction}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
