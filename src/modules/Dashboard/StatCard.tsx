import React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ReactNode;
}

export function StatCard({
  title,
  value,
  change,
  trend,
  icon,
}: StatCardProps) {
  return (
    <Card className="border-none shadow-none dark:bg-slate-900/50 dark:border dark:border-slate-800">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
            {icon}
          </div>
          <Badge
            variant={trend === "up" ? "secondary" : "destructive"}
            className={
              trend === "up"
                ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-none"
                : "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-none"
            }
          >
            {change}
          </Badge>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          {title}
        </p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </CardContent>
    </Card>
  );
}
