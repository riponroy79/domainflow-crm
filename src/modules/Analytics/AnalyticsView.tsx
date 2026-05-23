import React from "react";
import {
  Download,
  Filter,
  TrendingUp,
  UserPlus,
  Globe,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { Deal, Lead, Account } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const REVENUE_DATA = [
  { name: "Jan", revenue: 4500, domain: 2100, hosting: 1800, seo: 600 },
  { name: "Feb", revenue: 5200, domain: 2400, hosting: 1900, seo: 900 },
  { name: "Mar", revenue: 4800, domain: 2200, hosting: 2000, seo: 600 },
  { name: "Apr", revenue: 6100, domain: 2800, hosting: 2100, seo: 1200 },
  { name: "May", revenue: 5900, domain: 2700, hosting: 2300, seo: 900 },
  { name: "Jun", revenue: 7200, domain: 3200, hosting: 2500, seo: 1500 },
];

const FUNNEL_DATA = [
  { name: "Leads", value: 450, fill: "#4f46e5", percentage: "100%" },
  { name: "Qualified", value: 280, fill: "#6366f1", percentage: "62%" },
  { name: "Proposal", value: 140, fill: "#818cf8", percentage: "31%" },
  { name: "Negotiation", value: 65, fill: "#a5b4fc", percentage: "14%" },
  { name: "Won", value: 42, fill: "#c7d2fe", percentage: "9%" },
];

interface AnalyticsViewProps {
  theme: "light" | "dark";
  deals: Deal[];
  leads: Lead[];
  accounts: Account[];
}

export function AnalyticsView({
  theme,
  deals,
  leads,
  accounts,
}: AnalyticsViewProps) {
  const dynamicRevenueData = deals.length > 0 ? REVENUE_DATA : [];
  const dynamicFunnelData = leads.length > 0 ? FUNNEL_DATA : [];
  
  const latestRevenue = dynamicRevenueData.length > 0 ? dynamicRevenueData[dynamicRevenueData.length - 1].revenue : 0;
  const previousRevenue = dynamicRevenueData.length > 1 ? dynamicRevenueData[dynamicRevenueData.length - 2].revenue : 0;
  const revenueGrowth = previousRevenue > 0 ? (
    ((latestRevenue - previousRevenue) / previousRevenue) *
    100
  ).toFixed(1) : "0";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white italic font-serif">
            Advanced Analytics
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-mono text-xs uppercase tracking-widest mt-1">
            Real-time performance metrics & forecasting
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="h-9 font-mono text-xs border-slate-200 dark:border-slate-800"
          >
            <Download size={14} className="mr-2" /> Export Report
          </Button>
          <Button className="bg-indigo-600 h-9 font-mono text-xs hover:bg-indigo-700">
            <Filter size={14} className="mr-2" /> Custom Filter
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Total Revenue",
            value: `$${latestRevenue.toLocaleString()}`,
            change: `+${revenueGrowth}%`,
            icon: <TrendingUp size={18} />,
            color: "text-indigo-600 dark:text-indigo-400",
          },
          {
            label: "Conversion Rate",
            value: "7.6%",
            change: "+0.4%",
            icon: <Filter size={18} />,
            color: "text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "New Leads",
            value: "70",
            change: "-10%",
            icon: <UserPlus size={18} />,
            color: "text-orange-600 dark:text-orange-400",
          },
          {
            label: "Active Services",
            value: "458",
            change: "+24",
            icon: <Globe size={18} />,
            color: "text-blue-600 dark:text-blue-400",
          },
        ].map((kpi, i) => (
          <Card
            key={i}
            className="border-none shadow-sm bg-white dark:bg-slate-900/50 overflow-hidden relative"
          >
            <div
              className={`absolute top-0 left-0 w-1 h-full ${kpi.color.replace("text", "bg").split(" ")[0]}`}
            />
            <CardHeader className="pb-2 space-y-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </CardTitle>
                <div className={`${kpi.color} opacity-40`}>{kpi.icon}</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight mb-1 dark:text-white">
                {kpi.value}
              </div>
              <div
                className={`text-[10px] font-bold ${kpi.change.startsWith("+") ? "text-emerald-500" : "text-rose-500"}`}
              >
                {kpi.change}{" "}
                <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">
                  vs last month
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <Card className="border-none shadow-sm dark:bg-slate-900/50">
          <CardHeader className="border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-serif italic dark:text-white">
                  Sales Conversion Funnel
                </CardTitle>
                <CardDescription className="text-xs font-mono dark:text-slate-400">
                  Lead lifecycle stage distribution
                </CardDescription>
              </div>
              <span className="text-[10px] px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full font-bold uppercase tracking-tighter">
                YTD Data
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-6 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={dynamicFunnelData}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                  stroke={theme === "dark" ? "#334155" : "#e2e8f0"}
                  strokeOpacity={theme === "dark" ? 0.5 : 0.4}
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: theme === "dark" ? "#94a3b8" : "#64748b",
                    fontWeight: 600,
                  }}
                  width={100}
                />
                <Tooltip
                  cursor={{ fill: "currentColor", opacity: 0.1 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl p-3 text-xs">
                          <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                            {data.name}
                          </p>
                          <div className="flex justify-between gap-4 mb-1">
                            <span className="text-slate-500 dark:text-slate-400 italic">
                              Volume:
                            </span>
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {data.value}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500 dark:text-slate-400 italic">
                              Conversion:
                            </span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {data.percentage}
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                  {dynamicFunnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Distribution (Stacked Area) */}
        <Card className="border-none shadow-sm dark:bg-slate-900/50">
          <CardHeader className="border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-serif italic dark:text-white">
                  Revenue Share by Service
                </CardTitle>
                <CardDescription className="text-xs font-mono dark:text-slate-400">
                  Monthly earnings distribution across categories
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    Domain
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-violet-500" />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    Hosting
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-pink-500" />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    SEO
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicRevenueData}>
                <defs>
                  <linearGradient id="colorDomain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHosting" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSEO" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={theme === "dark" ? "#334155" : "#e2e8f0"}
                  strokeOpacity={theme === "dark" ? 0.5 : 0.4}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: theme === "dark" ? "#94a3b8" : "#64748b",
                    fontWeight: 600,
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: theme === "dark" ? "#94a3b8" : "#64748b",
                    fontWeight: 600,
                  }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl p-3 text-xs">
                          <p className="font-bold text-slate-900 dark:text-slate-100 mb-2">
                            {payload[0].payload.name}
                          </p>
                          {payload.map((p, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between gap-4 mb-1"
                            >
                              <span className="text-slate-500 dark:text-slate-400 capitalize">
                                {p.name}:
                              </span>
                              <span
                                className="font-mono font-bold"
                                style={{ color: p.color }}
                              >
                                ${p.value}
                              </span>
                            </div>
                          ))}
                          <div className="mt-2 pt-2 border-t flex justify-between gap-4 font-bold">
                            <span className="text-slate-900 dark:text-slate-100">
                              Total:
                            </span>
                            <span className="font-mono">
                              $
                              {payload.reduce(
                                (acc, curr) => acc + (curr.value as number),
                                0,
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="domain"
                  stackId="1"
                  stroke="#4f46e5"
                  fillOpacity={1}
                  fill="url(#colorDomain)"
                  name="domain"
                />
                <Area
                  type="monotone"
                  dataKey="hosting"
                  stackId="1"
                  stroke="#8b5cf6"
                  fillOpacity={1}
                  fill="url(#colorHosting)"
                  name="hosting"
                />
                <Area
                  type="monotone"
                  dataKey="seo"
                  stackId="1"
                  stroke="#ec4899"
                  fillOpacity={1}
                  fill="url(#colorSEO)"
                  name="seo"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
