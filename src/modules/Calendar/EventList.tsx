import React, { useState, useMemo } from "react";
import { CalendarEvent, Ticket, Account } from "../../types";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Download, Search } from "lucide-react";
import { formatDateTime24h } from "../../lib/utils";

interface EventListProps {
  events: CalendarEvent[];
  statusFilter: 'Upcoming' | 'Completed';
  accounts: Account[];
  onEventClick: (event: CalendarEvent) => void;
}

export function EventList({ events, statusFilter, accounts, onEventClick }: EventListProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<string>("startDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [type, setType] = useState('All');

  const filtered = useMemo(() => {
    return events.filter(e => {
        const matchesStatus = statusFilter === 'Completed' ? (e.status === 'Completed' || e.status === 'Cancelled') : (statusFilter === 'Upcoming' && (!e.status || e.status === 'Upcoming'));
        const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                              e.description.toLowerCase().includes(search.toLowerCase()) ||
                              (e.sessionId || "").toLowerCase().includes(search.toLowerCase());
        const matchesType = type === 'All' || e.type === type;
        return matchesStatus && matchesSearch && matchesType;
    }).sort((a, b) => {
        let valA: any;
        let valB: any;

        switch (sortBy) {
            case "sessionId":
                valA = a.sessionId || "";
                valB = b.sessionId || "";
                break;
            case "endDate":
                valA = new Date(a.endDate || 0).getTime();
                valB = new Date(b.endDate || 0).getTime();
                break;
            case "duration":
                valA = a.startDate && a.endDate ? (new Date(a.endDate).getTime() - new Date(a.startDate).getTime()) : 0;
                valB = b.startDate && b.endDate ? (new Date(b.endDate).getTime() - new Date(b.startDate).getTime()) : 0;
                break;
            default: // startDate
                valA = new Date(a.startDate).getTime();
                valB = new Date(b.startDate).getTime();
        }

        if (sortOrder === "asc") return valA > valB ? 1 : -1;
        return valA < valB ? 1 : -1;
    });
  }, [events, statusFilter, search, sortBy, sortOrder, type]);

  const handleExport = () => {
    const headers = ["Session ID", "Title", "Start Date", "End Date", "Duration (Hrs)", "Type", "Status", "Account"];
    const csv = [headers.join(","), ...filtered.map(e => [
        e.sessionId || "N/A",
        `"${e.title.replace(/"/g, '""')}"`,
        e.startDate,
        e.endDate || "N/A",
        e.startDate && e.endDate
            ? ((new Date(e.endDate).getTime() - new Date(e.startDate).getTime()) / (1000 * 60 * 60)).toFixed(1)
            : "0.0",
        e.type,
        e.status || "Upcoming",
        `"${(accounts.find(a => a.id === e.accountId)?.name || "").replace(/"/g, '""')}"`
    ].join(","))].join("\n");
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sessions_${statusFilter.toLowerCase()}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input placeholder="Search sessions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-32"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="Technical Session">Technical Session</SelectItem>
                <SelectItem value="Meeting">Meeting</SelectItem>
                <SelectItem value="Call">Call</SelectItem>
                <SelectItem value="Internal">Internal</SelectItem>
            </SelectContent>
        </Select>
        <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
            const [field, order] = val.split("-");
            setSortBy(field);
            setSortOrder(order as any);
        }}>
            <SelectTrigger className="w-40 bg-white dark:bg-slate-950">
                <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="startDate-desc">Date (Newest)</SelectItem>
                <SelectItem value="startDate-asc">Date (Oldest)</SelectItem>
                <SelectItem value="endDate-desc">End Date (Newest)</SelectItem>
                <SelectItem value="sessionId-asc">Session ID (A-Z)</SelectItem>
                <SelectItem value="sessionId-desc">Session ID (Z-A)</SelectItem>
                <SelectItem value="duration-desc">Duration (High-Low)</SelectItem>
                <SelectItem value="duration-asc">Duration (Low-High)</SelectItem>
            </SelectContent>
        </Select>
        <Button onClick={handleExport} variant="outline"><Download className="h-4 w-4 mr-2"/>Export</Button>
      </div>
      <div className="border rounded-md">
        <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b dark:border-slate-800">
                <tr>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">Session ID</th>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">Title</th>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">Start Date</th>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">End Date</th>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">Duration (Hrs)</th>
                    <th className="p-3 text-left font-semibold text-slate-600 dark:text-slate-400">Status</th>
                </tr>
            </thead>
            <tbody>
                {filtered.map(e => {
                    const now = new Date();
                    const startDate = new Date(e.startDate);
                    const isCompleted = e.status === 'Completed';
                    const isCancelled = e.status === 'Cancelled';
                    const isOverdue = !isCompleted && !isCancelled && startDate < now;
                    const statusText = isOverdue ? 'Overdue' : (e.status || "Upcoming");

                    return (
                        <tr 
                          key={e.id} 
                          className={`border-t cursor-pointer transition-colors ${
                              isOverdue ? 'bg-yellow-50/70 hover:bg-yellow-100/70' : 'hover:bg-slate-50'
                          }`} 
                          onClick={() => onEventClick(e)}
                        >
                            <td className={`p-3 ${isOverdue ? 'font-medium' : ''}`}>{e.sessionId || "N/A"}</td>
                            <td className={`p-3 font-medium ${isCancelled ? 'line-through text-red-500 opacity-60' : isOverdue ? 'text-amber-700 dark:text-amber-300' : ''}`}>
                                {e.title}
                            </td>
                            <td className={`p-3 ${isOverdue ? 'text-amber-700 dark:text-amber-300' : ''}`}>{formatDateTime24h(e.startDate)}</td>
                            <td className={`p-3 ${isOverdue ? 'text-amber-700 dark:text-amber-300' : ''}`}>{e.endDate ? formatDateTime24h(e.endDate) : "N/A"}</td>
                            <td className={`p-3 ${isOverdue ? 'text-amber-700 dark:text-amber-300' : ''}`}>
                                {e.startDate && e.endDate
                                    ? ((new Date(e.endDate).getTime() - new Date(e.startDate).getTime()) / (1000 * 60 * 60)).toFixed(1)
                                    : "0.0"}
                            </td>
                            <td className="p-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    isCancelled ? 'bg-red-100 text-red-600' :
                                    isCompleted ? 'bg-emerald-100 text-emerald-600' :
                                    isOverdue ? 'bg-yellow-200 text-amber-900 border border-amber-300' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                    {statusText}
                                </span>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
      </div>
    </div>
  );
}
