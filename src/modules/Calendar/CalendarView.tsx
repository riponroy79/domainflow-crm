import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "../../services/apiService";
import { formatTime24h, formatFullSessionRange } from "../../lib/utils";
import { CalendarEvent, Ticket, Account, Contact, User } from "../../types";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Textarea } from "../../components/ui/textarea";
import { Checkbox } from "../../components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../components/ui/dialog";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Video,
  MapPin,
  Clock,
  User as UserIcon,
  Tag,
  Briefcase,
  X,
  ExternalLink,
  ChevronDown,
  Filter,
  Trash2,
  CalendarDays,
  CheckCircle,
  Users2,
  Settings,
  Check,
  ChevronsUpDown,
  AlertCircle
} from "lucide-react";
import { ViewTicketDialog } from "../Tickets/ViewTicketDialog";
import { EventList } from "./EventList";
import { cn } from "../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../../components/ui/command";

interface CalendarViewProps {
  currentUser?: User | null;
  sessionIdSettings: any;
  setSessionIdSettings: (s: any) => void;
  sessionTypes: string[];
  setSessionTypes: (s: string[]) => void;
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  hasPermission?: (perm: string) => boolean;
}

export function CalendarView({ 
    currentUser, 
    sessionIdSettings, 
    setSessionIdSettings,
    sessionTypes,
    setSessionTypes,
    events,
    setEvents,
    hasPermission
}: CalendarViewProps) {
  const checkPerm = (perm: string): boolean => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermission) return hasPermission(perm);
    return true; // Fallback
  };

  const queryClient = useQueryClient();

  // Range and date navigation state
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    // Default to platform local time context or May 20, 2026
    const baseDate = new Date("2026-05-20");
    return isNaN(baseDate.getTime()) ? new Date() : baseDate;
  });
  const [viewType, setViewType] = useState<"month" | "week" | "day">("month");
  const [activeCalendarTab, setActiveCalendarTab] = useState("calendar");

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("All");
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>("All");
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>("All");

  // Dynamic logged in user detection
  const activeUser = useMemo(() => {
    if (currentUser) return currentUser;
    try {
      const stored = localStorage.getItem("crm_current_user");
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return null;
  }, [currentUser]);

  // Dynamic Session Types state removed - now using props

  // Manage Session Types Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [warningAction, setWarningAction] = useState<{type: 'edit' | 'delete', index: number, value?: string} | null>(null);
  const [isWarningOpen, setIsWarningOpen] = useState(false);

  // Custom dialog state for iframe compatibility
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const [alertState, setAlertState] = useState<{
    open: boolean;
    title: string;
    description: string;
  } | null>(null);

  const askConfirmation = (description: string, onConfirm: () => void, title = "Confirm Action") => {
    setConfirmState({
      open: true,
      title,
      description,
      onConfirm: () => {
        onConfirm();
        setConfirmState(null);
      }
    });
  };

  const showAlert = (description: string, title = "Notification") => {
    setAlertState({
      open: true,
      title,
      description,
    });
  };

  // Dialog and form states
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Tagged ticket preview state
  const [viewingTicketId, setViewingTicketId] = useState<string | null>(null);

  // Form fields
  const [formId, setFormId] = useState<string>("");
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formType, setFormType] = useState<string>("Technical Session");
  const [formStartDate, setFormStartDate] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [formAccountId, setFormAccountId] = useState("");
  const [formContactId, setFormContactId] = useState("");
  const [formTicketId, setFormTicketId] = useState("");
  const [formColleagueIds, setFormColleagueIds] = useState<string[]>([]);
  const [formLocation, setFormLocation] = useState("");
  const [formStatus, setFormStatus] = useState<string>("Upcoming");

  // Fetch all tickets, accounts, contacts, and users
  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ["tickets"],
    queryFn: () => ApiService.get<Ticket>("tickets"),
  });

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["accounts"],
    queryFn: () => ApiService.get<Account>("accounts"),
  });

  const { data: contacts = [] } = useQuery<Contact[]>({
    queryKey: ["contacts"],
    queryFn: () => ApiService.get<Contact>("contacts"),
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => ApiService.get<User>("users"),
  });

  // Filter contacts by selected account ID in the scheduler form
  const filteredContactsInForm = useMemo(() => {
    if (!formAccountId) return [];
    return contacts.filter((c) => c.accountId === formAccountId);
  }, [formAccountId, contacts]);

  // Handle previous/next navigation
  const navigatePrevious = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewType === "month") {
        d.setMonth(d.getMonth() - 1);
      } else if (viewType === "week") {
        d.setDate(d.getDate() - 7);
      } else {
        d.setDate(d.getDate() - 1);
      }
      return d;
    });
  };

  const navigateNext = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewType === "month") {
        d.setMonth(d.getMonth() + 1);
      } else if (viewType === "week") {
        d.setDate(d.getDate() + 7);
      } else {
        d.setDate(d.getDate() + 1);
      }
      return d;
    });
  };

  const setToday = () => {
    setCurrentDate(new Date("2026-05-20"));
  };

  // Memoized lists of events filterable by search query, type, and associated account
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      // 1. Text search
      const query = searchQuery.toLowerCase().trim();
      let matchesSearch = true;
      if (query) {
        const ticketMatch = evt.ticketId
          ? tickets.find((t) => t.id === evt.ticketId)?.subject.toLowerCase().includes(query)
          : false;
        const accountMatch = evt.accountId
          ? accounts.find((a) => a.id === evt.accountId)?.name.toLowerCase().includes(query)
          : false;
        matchesSearch =
          evt.title.toLowerCase().includes(query) ||
          evt.description.toLowerCase().includes(query) ||
          (evt.location || "").toLowerCase().includes(query) ||
          ticketMatch ||
          accountMatch;
      }

      // 2. Type Filter
      const matchesType = selectedTypeFilter === "All" || evt.type === selectedTypeFilter;

      // 3. Account Filter
      const matchesAccount = selectedAccountFilter === "All" || evt.accountId === selectedAccountFilter;

      // 4. User Filter
      let matchesUser = true;
      if (selectedUserFilter !== "All") {
        const ticketOfEvent = evt.ticketId ? tickets.find((t) => t.id === evt.ticketId) : null;
        const isColleague = evt.colleagueIds?.includes(selectedUserFilter);
        const isTicketAssignee = ticketOfEvent?.assigneeId === selectedUserFilter;
        matchesUser = isColleague || isTicketAssignee;
      }

      return matchesSearch && matchesType && matchesAccount && matchesUser;
    });
  }, [events, searchQuery, selectedTypeFilter, selectedAccountFilter, selectedUserFilter, tickets, accounts]);

  // Compute meetings assigned to the logged-in/active user
  const myEventsCount = useMemo(() => {
    if (!activeUser) return 0;
    return events.filter((e) => {
      const ticketOfEvent = e.ticketId ? tickets.find((t) => t.id === e.ticketId) : null;
      return e.colleagueIds?.includes(activeUser.id) || ticketOfEvent?.assigneeId === activeUser.id;
    }).length;
  }, [events, activeUser, tickets]);

  // Mutations
  const saveEventMutation = useMutation({
    mutationFn: async (eventData: Partial<CalendarEvent>) => {
      if (formId) {
        return ApiService.put("calendar_events", { ...eventData, id: formId });
      } else {
        return ApiService.post("calendar_events", eventData);
      }
    },
    onSuccess: (savedEvent) => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setEvents(prev => {
        if (formId) {
          return prev.map(e => e.id === formId ? savedEvent as CalendarEvent : e);
        }
        return [...prev, savedEvent as CalendarEvent];
      });
      setIsEventModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      showAlert(err.message || "Failed to save calendar event", "Error");
    }
  });

  const updateEventStatusMutation = useMutation({
    mutationFn: async ({id, status}: {id: string, status: 'Completed' | 'Cancelled'}) => {
      // Find event first to get current data + status update
      const eventToUpdate = events.find(e => e.id === id);
      if (!eventToUpdate) throw new Error("Event not found");
      return ApiService.put("calendar_events", { ...eventToUpdate, status });
    },
    onSuccess: (updatedEvent) => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent as CalendarEvent : e));
      setIsDetailsOpen(false);
      setSelectedEvent(null);
    },
    onError: (err: any) => {
      showAlert(err.message || "Failed to update session status", "Error");
    }
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      return ApiService.delete("calendar_events", id);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setEvents(prev => prev.filter(e => e.id !== id));
      // Close details if they were open
      setIsDetailsOpen(false);
      setSelectedEvent(null);
    },
    onError: (err: any) => {
      showAlert(err.message || "Failed to cancel session", "Error");
    }
  });

  // Open modal for rescheduling or new creation
  const handleOpenNewEventModal = (initialDate?: Date) => {
    resetForm();
    
    const now = new Date();
    // Default Start Time: Auto show 5 Minutes ahead from current
    const start = new Date(now.getTime() + 5 * 60000);
    
    if (initialDate) {
      // If a specific date was picked from grid, use that date with current time + 5 mins
      start.setFullYear(initialDate.getFullYear());
      start.setMonth(initialDate.getMonth());
      start.setDate(initialDate.getDate());
    }
    
    // End Time: 30 Minutes ahead from Start Time
    const end = new Date(start.getTime() + 30 * 60000);
    
    const pad = (num: number) => String(num).padStart(2, '0');
    const formatDate = (date: Date) => 
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

    setFormStartDate(formatDate(start));
    setFormEndDate(formatDate(end));

    setIsEventModalOpen(true);
  };

  const handleOpenEditEventModal = (evt: CalendarEvent) => {
    setFormId(evt.id);
    setFormTitle(evt.title);
    setFormDescription(evt.description);
    setFormType(evt.type);
    setFormStartDate(evt.startDate);
    setFormEndDate(evt.endDate);
    setFormAccountId(evt.accountId || "");
    setFormContactId(evt.contactId || "");
    setFormTicketId(evt.ticketId || "");
    setFormColleagueIds(evt.colleagueIds || []);
    setFormLocation(evt.location || "");
    setFormStatus(evt.status || "Upcoming");
    
    setIsDetailsOpen(false);
    setIsEventModalOpen(true);
  };

  const resetForm = () => {
    setFormId("");
    setFormTitle("");
    setFormDescription("");
    setFormType("Technical Session");
    setFormStartDate("");
    setFormEndDate("");
    setFormAccountId("");
    setFormContactId("");
    setFormTicketId("");
    setFormColleagueIds([]);
    setFormLocation("");
    setFormStatus("Upcoming");
  };

  const handleSaveEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showAlert("Please enter a title for your session.", "Title Required");
      return;
    }
    if (!formStartDate || !formEndDate) {
      showAlert("Please select both start and end times to proceed.", "Invalid Date/Time");
      return;
    }

    const start = new Date(formStartDate);
    const end = new Date(formEndDate);
    const nowWithBuffer = new Date(Date.now() - 60000); // 1 minute buffer for "past" check

    if (!formId && start < nowWithBuffer) {
      setIsSavingEvent(false);
      showAlert("WARNING: Cannot book a session in the past. Please select a current or future date and time.", "Warning: Past Date");
      return;
    }

    if (start >= end) {
      setIsSavingEvent(false);
      showAlert("WARNING: The End Time must be strictly after the Start Time. Please check your session duration.", "Warning: Invalid Time Range");
      return;
    }
    
    if (formStatus === 'Cancelled' || formStatus === 'Completed') {
        showAlert("Cannot modify a session that is already cancelled or completed.", "Permission Denied");
        return;
    }

    setIsSavingEvent(true);
    const now = new Date();
    const prefix = sessionIdSettings.prefix || "";
    const dateSeparator = sessionIdSettings.dateSeparator || "-";
    const prefixSeparator = sessionIdSettings.prefixSeparator || "-";
    const zeroCount = sessionIdSettings.zeroCount || 3;

    const dateParts = [];
    if (sessionIdSettings.includeYear !== false) dateParts.push(now.getFullYear());
    if (sessionIdSettings.includeMonth !== false) dateParts.push(String(now.getMonth() + 1).padStart(2, '0'));
    if (sessionIdSettings.includeDate !== false) dateParts.push(String(now.getDate()).padStart(2, '0'));

    const idPrefix = [prefix, dateParts.join(dateSeparator)].filter(Boolean).join(prefixSeparator) + prefixSeparator;

    // Find the actual next number from existing events to prevent duplicates
    const existingNumbers = (events || [])
      .filter((e: any) => e.sessionId && e.sessionId.startsWith(idPrefix))
      .map((e: any) => {
        const parts = e.sessionId.split(prefixSeparator);
        const lastPart = parts[parts.length - 1];
        const num = parseInt(lastPart, 10);
        return isNaN(num) ? 0 : num;
      });

    const maxExisting = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
    const nextNumber = Math.max(sessionIdSettings.nextNumber || 1, maxExisting + 1);

    const generatedSessionId = idPrefix + String(nextNumber).padStart(zeroCount, '0');

    const eventPayload: Partial<CalendarEvent> = {
      id: formId || `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sessionId: formId ? undefined : generatedSessionId,
      title: formTitle,
      description: formDescription,
      type: formType as any,
      status: formStatus as any,
      startDate: formStartDate,
      endDate: formEndDate,
      ticketId: formTicketId || undefined,
      accountId: formAccountId || undefined,
      contactId: formContactId || undefined,
      colleagueIds: formColleagueIds,
      location: formLocation || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveEventMutation.mutate(eventPayload, {
      onSettled: () => {
        setIsSavingEvent(false);
      },
      onSuccess: () => {
        if (!formId) {
            setSessionIdSettings((prev: any) => ({ ...prev, nextNumber: nextNumber + 1 }));
        }
      }
    });
  };

  const handleDeleteEventClick = (id: string) => {
    askConfirmation("Are you sure you want to cancel this scheduled session permanently?", () => {
      deleteEventMutation.mutate(id);
    }, "Cancel Session");
  };

  const handleColleagueToggle = (colleagueId: string) => {
    setFormColleagueIds((prev) =>
      prev.includes(colleagueId)
        ? prev.filter((id) => id !== colleagueId)
        : [...prev, colleagueId]
    );
  };

  // Helper functions to manage Dynamic Session Types with warnings
  const handleAddSessionType = () => {
    const trimmed = newTypeName.trim();
    if (!trimmed) return;
    if (sessionTypes.includes(trimmed)) {
      showAlert("This session type category already exists in your list.", "Duplicate Warning");
      return;
    }
    const updated = [...sessionTypes, trimmed];
    setSessionTypes(updated);
    localStorage.setItem("crm_session_types", JSON.stringify(updated));
    setNewTypeName("");
  };

  const triggerEditWarning = (index: number, newValue: string) => {
    const val = newValue.trim();
    if (!val) return;
    if (val === sessionTypes[index]) {
      setEditingIndex(null);
      return;
    }
    setWarningAction({ type: "edit", index, value: val });
    setIsWarningOpen(true);
  };

  const triggerDeleteWarning = (index: number) => {
    setWarningAction({ type: "delete", index });
    setIsWarningOpen(true);
  };

  const confirmWarningAction = () => {
    if (!warningAction) return;
    const { type, index, value } = warningAction;
    const oldType = sessionTypes[index];

    if (type === "edit" && value) {
      const updated = [...sessionTypes];
      updated[index] = value;
      setSessionTypes(updated);
      localStorage.setItem("crm_session_types", JSON.stringify(updated));
      if (formType === oldType) {
        setFormType(value);
      }
      setEditingIndex(null);
    } else if (type === "delete") {
      const updated = sessionTypes.filter((_, i) => i !== index);
      setSessionTypes(updated);
      localStorage.setItem("crm_session_types", JSON.stringify(updated));
      if (formType === oldType) {
        setFormType(updated[0] || "Meeting");
      }
    }

    setIsWarningOpen(false);
    setWarningAction(null);
  };

  // Helper properties formatting details
  const currentMonthName = useMemo(() => {
    return currentDate.toLocaleString("default", { month: "long", year: "numeric" });
  }, [currentDate]);

  // Calendar logic helpers
  const calendarDays = useMemo(() => {
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const firstDayIndex = startOfMonth.getDay(); // Sunday-Saturday = 0-6
    const totalDays = endOfMonth.getDate();

    const days: { date: Date; isCurrentMonth: boolean; currentKey: string }[] = [];

    // Prior Month Fill In
    const prevMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    const totalDaysPrev = prevMonthEnd.getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, totalDaysPrev - i);
      days.push({
        date: d,
        isCurrentMonth: false,
        currentKey: `prev-${d.getDate()}`,
      });
    }

    // Current Month Days
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      days.push({
        date: d,
        isCurrentMonth: true,
        currentKey: `current-${i}`,
      });
    }

    // Next Month Fill In
    const remainingCount = 42 - days.length; // 6 rows of 7
    for (let i = 1; i <= remainingCount; i++) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i);
      days.push({
        date: d,
        isCurrentMonth: false,
        currentKey: `next-${i}`,
      });
    }

    return days;
  }, [currentDate]);

  // Week days helpers
  const currentWeekDays = useMemo(() => {
    const days: Date[] = [];
    const dayOfWeek = currentDate.getDay(); // 0 is Sun, 6 is Sat
    const sunday = new Date(currentDate);
    sunday.setDate(currentDate.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const day = new Date(sunday);
      day.setDate(sunday.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  // Event coloring selectors
  const getTypeColors = (type: string) => {
    switch (type) {
      case "Technical Session":
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800/30",
          badge: "bg-emerald-500",
          solidBg: "bg-emerald-600",
          border: "border-l-4 border-emerald-500",
        };
      case "Meeting":
        return {
          bg: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-800/30",
          badge: "bg-indigo-500",
          solidBg: "bg-indigo-600",
          border: "border-l-4 border-indigo-500",
        };
      case "Call":
        return {
          bg: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-800/30",
          badge: "bg-cyan-500",
          solidBg: "bg-cyan-600",
          border: "border-l-4 border-cyan-500",
        };
      case "Internal":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800/30",
          badge: "bg-amber-500",
          solidBg: "bg-amber-600",
          border: "border-l-4 border-amber-500",
        };
      default:
        return {
          bg: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/20 dark:text-slate-400 dark:border-slate-800/30",
          badge: "bg-slate-500",
          solidBg: "bg-slate-600",
          border: "border-l-4 border-slate-500",
        };
    }
  };

  const getDayFormatted = (d: Date) => {
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const dy = String(d.getDate()).padStart(2, "0");
    return `${yr}-${mo}-${dy}`;
  };

  // Maps events directly to their corresponding date (YYYY-MM-DD string) for Month View
  const eventsByDateMap = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    filteredEvents.forEach((evt) => {
      const dStr = evt.startDate.split("T")[0];
      if (!map[dStr]) {
        map[dStr] = [];
      }
      map[dStr].push(evt);
    });

    // Chronologically sort each date's events
    Object.keys(map).forEach((key) => {
      map[key].sort((a, b) => a.startDate.localeCompare(b.startDate));
    });

    return map;
  }, [filteredEvents]);

  return (
    <div id="calendar-workspace-panel" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Upper Brand Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-indigo-600" />
            Agenda & Session Scheduler
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Schedule Technical Sessions or Meetings with clients and colleagues. Tag events directly into Support Tickets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Stats Summary badges */}
          <div className="hidden sm:flex items-center gap-3 mr-2 text-xs">
            {activeUser && (
              <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 px-2 py-1 rounded-md font-bold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse"></span>
                My Bookings ({myEventsCount})
              </span>
            )}
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              Sessions ({events.length})
            </span>
          </div>

          {checkPerm("calendar:edit") && (
            <Button
              id="btn-settings-event-types"
              variant="outline"
              onClick={() => setIsSettingsOpen(true)}
              className="border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium flex items-center gap-1.5 shadow-sm h-10 px-3.5"
              title="Manage Session Types"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          )}

          {checkPerm("calendar:create") && (
            <Button
              id="btn-schedule-event"
              onClick={() => handleOpenNewEventModal()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center gap-1.5 shadow-sm h-10 px-4"
            >
              <Plus className="w-4 h-4" />
              Schedule Session
            </Button>
          )}
        </div>
      </div>

      {/* Primary Navigation & Control Ribbon */}
      <Tabs value={activeCalendarTab} onValueChange={setActiveCalendarTab} className="w-full">
        <TabsList className="bg-slate-100 p-1 mb-4 flex w-fit">
          <TabsTrigger value="calendar" className="px-4 py-2">Calendar</TabsTrigger>
          <TabsTrigger value="upcoming" className="px-4 py-2">Upcoming Sessions</TabsTrigger>
          <TabsTrigger value="completed" className="px-4 py-2">Completed Sessions</TabsTrigger>
        </TabsList>
        <TabsContent value="calendar">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Left: Month/Week/Day Date Navigator controls */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="border-slate-200 dark:border-slate-700 shadow-sm h-9 px-3"
                onClick={setToday}
              >
                Today
              </Button>
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-md shadow-sm">
                <Button
                  variant="ghost"
                  className="h-9 w-9 p-0 rounded-r-none border-r border-slate-200 dark:border-slate-700"
                  onClick={navigatePrevious}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  className="h-9 w-9 p-0 rounded-l-none"
                  onClick={navigateNext}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100 ml-2">
                {viewType === "month"
                  ? currentMonthName
                  : viewType === "week"
                  ? `Week of ${currentWeekDays[0].toLocaleDateString("default", { month: "short", day: "numeric" })}`
                  : currentDate.toLocaleDateString("default", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </span>
            </div>

            {/* Filters and View selector toggles */}
            <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-end">
              {/* Month/Week/Day Toggles */}
              <div className="flex p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg shadow-inner">
                <Button
                  variant={viewType === "month" ? "secondary" : "ghost"}
                  className={`h-8 px-3 text-xs font-semibold rounded-md ${
                    viewType === "month" ? "bg-white dark:bg-slate-800 text-slate-900 border border-slate-200 dark:border-slate-700" : "text-slate-600 dark:text-slate-400"
                  }`}
                  onClick={() => setViewType("month")}
                >
                  Month
                </Button>
                <Button
                  variant={viewType === "week" ? "secondary" : "ghost"}
                  className={`h-8 px-3 text-xs font-semibold rounded-md ${
                    viewType === "week" ? "bg-white dark:bg-slate-800 text-slate-900 border border-slate-200 dark:border-slate-700" : "text-slate-600 dark:text-slate-400"
                  }`}
                  onClick={() => setViewType("week")}
                >
                  Week
                </Button>
                <Button
                  variant={viewType === "day" ? "secondary" : "ghost"}
                  className={`h-8 px-3 text-xs font-semibold rounded-md ${
                    viewType === "day" ? "bg-white dark:bg-slate-800 text-slate-900 border border-slate-200 dark:border-slate-700" : "text-slate-600 dark:text-slate-400"
                  }`}
                  onClick={() => setViewType("day")}
                >
                  Day
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="upcoming">
          <EventList events={filteredEvents} statusFilter="Upcoming" accounts={accounts} onEventClick={(e) => { setSelectedEvent(e); setIsDetailsOpen(true); }} />
        </TabsContent>
        <TabsContent value="completed">
          <EventList events={filteredEvents} statusFilter="Completed" accounts={accounts} onEventClick={(e) => { setSelectedEvent(e); setIsDetailsOpen(true); }} />
        </TabsContent>
      </Tabs>

      {/* Multi-Dimensional Filter bar panel block */}
      <div className={`grid grid-cols-1 md:grid-cols-4 gap-3 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
        {/* Direct search query */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search keywords, accounts, titles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter by Type */}
        <div>
          <select
            value={selectedTypeFilter}
            onChange={(e) => setSelectedTypeFilter(e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus-visible:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Session Types</option>
            {sessionTypes.map((t) => (
              <option key={t} value={t}>{t}s</option>
            ))}
          </select>
        </div>

        {/* Filter by Associated Client Account */}
        <div>
          <select
            value={selectedAccountFilter}
            onChange={(e) => setSelectedAccountFilter(e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus-visible:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Associated Clients / Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Users */}
        <div>
          <select
            value={selectedUserFilter}
            onChange={(e) => setSelectedUserFilter(e.target.value)}
            className="w-full h-10 px-3 border border-indigo-200 dark:border-indigo-900 rounded-md text-sm bg-indigo-50/10 dark:bg-slate-950 text-indigo-700 dark:text-indigo-400 font-medium focus-visible:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Users & Colleagues</option>
            {activeUser && (
              <option value={activeUser.id}>👤 My Bookings Only ({activeUser.name})</option>
            )}
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid Renderers */}
      {(false) ? (
        <Card className="border-dashed border-slate-200 dark:border-slate-800">
          <CardContent className="h-64 flex flex-col items-center justify-center p-6 text-sm text-slate-500">
            <Clock className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
            Loading calendar grid, please stand by...
          </CardContent>
        </Card>
      ) : (
        <>
          {/* ==================== 1. MONTH VIEW LAYOUT ==================== */}
          {viewType === "month" && (
            <Card className={`border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm bg-white dark:bg-slate-900 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
              <div className={`grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-center font-semibold text-xs py-3 text-slate-700 dark:text-slate-300 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>

              <div className={`grid grid-cols-7 grid-rows-6 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
                {calendarDays.map((dayObj, idx) => {
                  const dFormatted = getDayFormatted(dayObj.date);
                  const daysEvents = eventsByDateMap[dFormatted] || [];
                  const isToday =
                    dayObj.date.getDate() === 20 &&
                    dayObj.date.getMonth() === 4 &&
                    dayObj.date.getFullYear() === 2026; // Highlight system simulated date May 20, 2026

                  return (
                    <div
                      key={dayObj.currentKey}
                      className={`min-h-[105px] md:min-h-[115px] border-b border-r border-slate-100 dark:border-slate-800/80 p-1 bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all flex flex-col justify-between group cursor-pointer relative ${
                        !dayObj.isCurrentMonth ? "opacity-40" : ""
                      }`}
                      onClick={(e) => {
                        // Avoid triggering if clicking child items specifically
                        if (e.target === e.currentTarget && checkPerm("calendar:create")) {
                          handleOpenNewEventModal(dayObj.date);
                        }
                      }}
                    >
                      {/* Day Number Label */}
                      <div className="flex items-center justify-between p-1">
                        <span
                          className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                            isToday
                              ? "bg-indigo-600 text-white font-bold"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {dayObj.date.getDate()}
                        </span>
                        
                        {/* Dynamic add button (visible on hover) */}
                        {checkPerm("calendar:create") && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenNewEventModal(dayObj.date);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-indigo-600"
                            title="Schedule event on this day"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Day's Event Stack (Month grid limits space, shows up to 3 inside cell) */}
                      <div className="flex-1 overflow-hidden space-y-1 mt-1 pr-1 pl-1">
                        {daysEvents.slice(0, 3).map((evt) => {
                          const customStyle = getTypeColors(evt.type);
                          return (
                            <div
                              key={evt.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(evt);
                                setIsDetailsOpen(true);
                              }}
                              className={`text-[10px] md:text-xs px-1.5 py-0.5 rounded border ${customStyle.bg} border-l-[3px] truncate cursor-pointer hover:font-medium transition-all shadow-sm`}
                              title={`${evt.title} (${evt.type})`}
                            >
                              {evt.title}
                            </div>
                          );
                        })}

                        {daysEvents.length > 3 && (
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              // Toggle to Day view of this date to view all
                              setCurrentDate(dayObj.date);
                              setViewType("day");
                            }}
                            className="text-[9px] font-bold text-slate-500 dark:text-slate-400 pl-1 py-0.5 hover:underline cursor-pointer"
                          >
                            + {daysEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* ==================== 2. WEEK VIEW LAYOUT ==================== */}
          {viewType === "week" && (
            <div className={`grid grid-cols-1 md:grid-cols-7 gap-4 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
              {currentWeekDays.map((day) => {
                const dFormatted = getDayFormatted(day);
                const daysEvents = eventsByDateMap[dFormatted] || [];
                const isToday =
                  day.getDate() === 20 &&
                  day.getMonth() === 4 &&
                  day.getFullYear() === 2026;

                return (
                  <Card
                    key={dFormatted}
                    className={`border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl overflow-hidden flex flex-col h-[520px] shadow-sm ${
                      isToday ? "ring-2 ring-indigo-500/80" : ""
                    }`}
                  >
                    {/* Weekday indicator header */}
                    <div className={`p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between ${
                      isToday ? "bg-indigo-50/50 dark:bg-indigo-950/20" : "bg-slate-50/50 dark:bg-slate-950/10"
                    }`}>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          {day.toLocaleDateString("default", { weekday: "short" })}
                        </p>
                        <p className={`text-base font-extrabold ${isToday ? "text-indigo-600 dark:text-indigo-400" : "text-slate-800 dark:text-slate-100"}`}>
                          {day.getDate()}
                        </p>
                      </div>
                      {checkPerm("calendar:create") && (
                        <Button
                          variant="ghost"
                          className="h-7 w-7 p-0 text-slate-400 hover:text-indigo-600"
                          onClick={() => handleOpenNewEventModal(day)}
                          title="Schedule event for this day"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Sequential Events stack inside the weekday card */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                      {daysEvents.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center text-[10px] text-slate-400 dark:text-slate-500 p-4 border-dashed border-2 border-slate-100 dark:border-slate-800 rounded-lg">
                          <Plus className="w-5 h-5 text-slate-300 dark:text-slate-700 mb-1" />
                          No Session
                        </div>
                      ) : (
                        daysEvents.map((evt) => {
                          const tc = getTypeColors(evt.type);
                          // Extract start/end hours
                          const sh = formatTime24h(evt.startDate) || "All-Day";
                          const eh = formatTime24h(evt.endDate) || "";
                          const rangeStr = eh ? `${sh} - ${eh}` : sh;

                          return (
                            <div
                              key={evt.id}
                              onClick={() => {
                                setSelectedEvent(evt);
                                setIsDetailsOpen(true);
                              }}
                              className={`p-2.5 rounded-lg border-l-4 ${tc.border} bg-slate-50 dark:bg-slate-900 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer shadow-sm group border border-slate-200 dark:border-slate-800`}
                            >
                              <div className="flex items-center gap-1 mb-1.5 flex-wrap">
                                <span className={`w-1.5 h-1.5 rounded-full ${tc.badge}`} />
                                <span className="text-[10px] font-bold text-indigo-500 truncate max-w-[120px]">
                                  {evt.type}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                                {evt.title}
                              </h4>
                              
                              <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{rangeStr}</span>
                              </div>

                              {evt.accountId && (
                                <div className="flex items-center gap-1 text-[9px] text-indigo-600 dark:text-indigo-400 mt-1 font-semibold truncate">
                                  <Briefcase className="w-2.5 h-2.5 text-slate-400" />
                                  <span>{accounts.find(a => a.id === evt.accountId)?.name}</span>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* ==================== 3. DAY VIEW LAYOUT ==================== */}
          {viewType === "day" && (
            <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${activeCalendarTab !== 'calendar' ? 'hidden' : ''}`}>
              {/* Daily timeline details panel */}
              <Card className="lg:col-span-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-xl">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-indigo-600" />
                    Sessions Stack for {currentDate.toLocaleDateString("default", { month: "long", day: "numeric" })}
                  </h3>
                  <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50/50">
                    {(eventsByDateMap[getDayFormatted(currentDate)] || []).length} Scheduled
                  </Badge>
                </div>

                <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
                  {(() => {
                    const daysEvents = eventsByDateMap[getDayFormatted(currentDate)] || [];
                    if (daysEvents.length === 0) {
                      return (
                        <div className="flex flex-col items-center justify-center p-12 bg-slate-50 dark:bg-slate-950/20 border-dashed border-2 border-slate-200 dark:border-slate-800 rounded-xl text-center">
                          <Users2 className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2" />
                          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No events or sessions booked</h4>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                            Keep clients engaged and support workflows active. Book a technical call or meeting on this day.
                          </p>
                          {checkPerm("calendar:create") && (
                            <Button
                              variant="outline"
                              className="mt-4 border-slate-200"
                              onClick={() => handleOpenNewEventModal(currentDate)}
                            >
                              Schedule Now
                            </Button>
                          )}
                        </div>
                      );
                    }

                    return daysEvents.map((evt) => {
                      const tc = getTypeColors(evt.type);
                      const account = accounts.find((a) => a.id === evt.accountId);
                      const ticket = tickets.find((t) => t.id === evt.ticketId);
                      const sh = formatTime24h(evt.startDate) || "All-Day";
                      const eh = formatTime24h(evt.endDate) || "";
                      const rangeStr = eh ? `${sh} - ${eh}` : sh;

                      return (
                        <div
                          key={evt.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex flex-col md:flex-row md:items-start md:justify-between gap-4 shadow-sm"
                        >
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${tc.solidBg}`}>
                                {evt.type}
                              </span>
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {rangeStr}
                              </span>
                            </div>

                            <h4 className="text-base font-bold text-slate-900 dark:text-white">
                              {evt.title}
                            </h4>

                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                              {evt.description}
                            </p>

                            {/* Linked objects references */}
                            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                              {account && (
                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Client Account:</span>
                                  <strong className="text-indigo-600 dark:text-indigo-400">{account.name}</strong>
                                </span>
                              )}

                              {ticket && (
                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium bg-indigo-50/30 dark:bg-indigo-950/10 px-2 py-0.5 rounded-md border border-indigo-100/50">
                                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Ticket:</span>
                                  <button
                                    onClick={() => setViewingTicketId(ticket.id)}
                                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                                  >
                                    #{ticket.id} - {ticket.subject}
                                  </button>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quick management action buttons */}
                          <div className="flex md:flex-col items-center justify-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-3 md:pt-0 md:pl-4">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full text-xs font-semibold"
                              onClick={() => {
                                setSelectedEvent(evt);
                                setIsDetailsOpen(true);
                              }}
                            >
                              Expand Detail
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-indigo-600 hover:text-indigo-700 text-xs w-full"
                              onClick={() => handleOpenEditEventModal(evt)}
                            >
                              Edit Session
                            </Button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </Card>

              {/* Sidebar helper block showing upcoming events general checklist */}
              <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase tracking-wider">
                    Quick Booking Context
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    Meetings can involve client stakeholders (Contacts) and support engineers or account managers assigned as colegas. 
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Tagging custom agenda events on a support ticket pins the scheduling detail inside the messaging thread and links actions immediately.
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 mt-8 space-y-2">
                  <h5 className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-widest pl-1">
                    Upcoming this Month
                  </h5>
                  <div className="space-y-2 text-xs">
                    {filteredEvents.slice(0, 3).map((upcoming) => {
                      const sh = formatTime24h(upcoming.startDate) || "";
                      const sd = upcoming.startDate.split("T")[0] || "";
                      return (
                        <div
                          key={upcoming.id}
                          className="flex items-center justify-between p-1.5 rounded hover:bg-white transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedEvent(upcoming);
                            setIsDetailsOpen(true);
                          }}
                        >
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">
                            {upcoming.title}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono italic shrink-0">
                            {sd} {sh}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            </div>
          )}
        </>
      )}

      {/* ==================== EVENT DETAIL SIDE-MODAL DETAILS ==================== */}
      {selectedEvent && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="w-[95vw] sm:w-full sm:max-w-2xl max-h-[90vh] flex flex-col gap-4 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 outline-none overflow-hidden">
            <DialogHeader className="flex-shrink-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ${getTypeColors(selectedEvent.type).badge}`} />
                <Badge variant="outline" className="border-indigo-100/50 text-indigo-700 bg-indigo-50/10">
                  {selectedEvent.type}
                </Badge>
              </div>
              <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white break-words">
                {selectedEvent.title}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-1 space-y-4 text-sm text-slate-600 dark:text-slate-400">
              {/* Description */}
              <div className="w-full">
                <Label className="text-xs text-slate-400 uppercase">Details / Description</Label>
                <p className="mt-1 text-slate-800 dark:text-slate-200 font-medium whitespace-pre-wrap break-words">
                  {selectedEvent.description || "No supplemental details provided."}
                </p>
              </div>

              {/* Session ID */}
              <div className="w-full">
                <Label className="text-xs text-slate-400 uppercase">Session ID</Label>
                <p className="mt-1 text-slate-800 dark:text-slate-200 font-mono font-medium truncate">
                  {selectedEvent.sessionId || "N/A"}
                </p>
              </div>

              {/* Time */}
              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div>
                  <Label className="text-xs text-slate-400 uppercase">Starts At</Label>
                  <div className="flex items-center gap-1.5 mt-1 text-slate-800 dark:text-slate-200 font-semibold">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <span>{selectedEvent.startDate.replace("T", " ")}</span>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400 uppercase">Ends At</Label>
                  <div className="flex items-center gap-1.5 mt-1 text-slate-800 dark:text-slate-200 font-semibold">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <span>{selectedEvent.endDate.replace("T", " ")}</span>
                  </div>
                </div>
              </div>

              {/* Location */}
              {selectedEvent.location && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Label className="text-xs text-slate-400 uppercase">Location / Conference Link</Label>
                  <div className="flex items-center gap-2 mt-1.5">
                    {selectedEvent.location.startsWith("http") ? (
                      <a
                        href={selectedEvent.location}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 py-1.5 px-3 rounded-md flex items-center gap-1.5 text-xs font-bold transition-all w-full justify-center"
                      >
                        <Video className="w-4 h-4 text-indigo-600" />
                        Join Virtual Video Call
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                        <MapPin className="w-4 h-4 text-indigo-500" />
                        <span className="font-semibold">{selectedEvent.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Linked Account Client */}
              {selectedEvent.accountId && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between">
                  <div>
                    <Label className="text-xs text-slate-400 uppercase">Client Account</Label>
                    <p className="font-bold text-slate-800 dark:text-slate-100 mt-1">
                      {accounts.find((a) => a.id === selectedEvent.accountId)?.name || "N/A"}
                    </p>
                  </div>

                  {selectedEvent.contactId && (
                    <div className="text-right">
                      <Label className="text-xs text-slate-400 uppercase">Client Contact</Label>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 mt-1">
                        {(() => {
                          const c = contacts.find((contact) => contact.id === selectedEvent.contactId);
                          return c ? `${c.firstName} ${c.lastName}` : "N/A";
                        })()}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Tagged Tickets details */}
              {selectedEvent.ticketId && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 bg-indigo-50/20 dark:bg-indigo-950/15 p-3 rounded-lg border border-indigo-150">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold uppercase tracking-wide flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-indigo-500" />
                      Tagged Ticketing reference
                    </Label>
                    <span className="text-[10px] font-mono italic text-slate-400">ID: #{selectedEvent.ticketId}</span>
                  </div>
                  {(() => {
                    const t = tickets.find((ticket) => ticket.id === selectedEvent.ticketId);
                    if (!t) return <p className="text-xs text-slate-400">Ticket ref not found</p>;

                    return (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                          {t.subject}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[9px] uppercase font-extrabold tracking-widest px-1.5 py-0">
                            {t.status}
                          </Badge>
                          <Badge variant="secondary" className="text-[9px] uppercase font-extrabold tracking-widest px-1.5 py-0 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400">
                            {t.priority} Priority
                          </Badge>
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-2 h-8 text-xs font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                          onClick={() => {
                            setViewingTicketId(selectedEvent.ticketId || null);
                          }}
                        >
                          Open Associated Ticket Thread
                        </Button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Colleagues attendees */}
              {selectedEvent.colleagueIds && selectedEvent.colleagueIds.length > 0 && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Label className="text-xs text-slate-400 uppercase">Invited Colleagues</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedEvent.colleagueIds.map((uId) => {
                      const col = users.find((user) => user.id === uId);
                      return col ? (
                        <Badge
                          key={uId}
                          variant="secondary"
                          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 flex items-center gap-1 px-2.5 py-0.5"
                        >
                          <UserIcon className="w-3 h-3 text-slate-400" />
                          {col.name} ({col.role})
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 flex-wrap sm:flex-nowrap flex-shrink-0 mt-auto">
              {checkPerm("calendar:delete") && (
                <Button
                  variant="destructive"
                  className="font-medium inline-flex items-center gap-1"
                  onClick={() => updateEventStatusMutation.mutate({id: selectedEvent.id, status: 'Cancelled'})}
                  disabled={selectedEvent.status === 'Cancelled' || selectedEvent.status === 'Completed'}
                >
                  <X className="w-4 h-4" />
                  Cancel Session
                </Button>
              )}
              {checkPerm("calendar:edit") && (
                <Button
                  className="font-medium inline-flex items-center gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() => updateEventStatusMutation.mutate({id: selectedEvent.id, status: 'Completed'})}
                  disabled={selectedEvent.status === 'Completed' || selectedEvent.status === 'Cancelled'}
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Completed
                </Button>
              )}
              {checkPerm("calendar:edit") && (
                <Button
                  variant="secondary"
                  className="font-medium"
                  onClick={() => handleOpenEditEventModal(selectedEvent)}
                  disabled={selectedEvent.status === 'Cancelled' || selectedEvent.status === 'Completed'}
                >
                  Edit Details / Dates
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ==================== SCHEDULE / SCHEDULE OVERWRITE MODAL FORM ==================== */}
      <Dialog open={isEventModalOpen} onOpenChange={setIsEventModalOpen}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-950 dark:text-white">
              {formId ? "Reschedule / Modify Session" : "Schedule New Session"}
            </DialogTitle>
            <DialogDescription>
              Book technical workflows, sync sessions, or client reviews cleanly.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEventSubmit} className="space-y-4 py-2">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="form-title" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Session Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="form-title"
                placeholder="E.g. Technical SEO Mapping Sync"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Type select */}
              <div className="space-y-1.5">
                <Label htmlFor="form-type" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Event / Session Type
                </Label>
                <select
                  id="form-type"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  {sessionTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Location or conferencing link */}
              <div className="space-y-1.5">
                <Label htmlFor="form-location" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Virtual Link or Location
                </Label>
                <Input
                  id="form-location"
                  placeholder="https://zoom.us/..."
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                />
              </div>
            </div>

            {/* Date and Time selectors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="form-start-date" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Start Date & Time <span className="text-red-500">*</span>
                </Label>
                <input
                  id="form-start-date"
                  type="datetime-local"
                  required
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="form-end-date" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  End Date & Time <span className="text-red-500">*</span>
                </Label>
                <input
                  id="form-end-date"
                  type="datetime-local"
                  required
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Description textarea */}
            <div className="space-y-1.5">
              <Label htmlFor="form-desc" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Detailed Agenda Agenda Description
              </Label>
              <Textarea
                id="form-desc"
                placeholder="Include agenda details, objectives, links to materials..."
                rows={3}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>

            {/* Client Account Association & Contact */}
            <div className="border-t border-slate-100 dark:border-slate-850 pt-3">
              <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
                Client associations
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="form-account-id" className="text-xs font-medium">Associated Account (Optional)</Label>
                  <select
                    id="form-account-id"
                    value={formAccountId}
                    onChange={(e) => {
                      setFormAccountId(e.target.value);
                      setFormContactId(""); // Reset specific contact if account changes
                    }}
                    className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- No Client Account --</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="form-contact-id" className="text-xs font-medium">Associated Contact (Optional)</Label>
                  <select
                    id="form-contact-id"
                    value={formContactId}
                    disabled={!formAccountId}
                    onChange={(e) => setFormContactId(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    <option value="">-- No Specific Contact --</option>
                    {filteredContactsInForm.map((con) => (
                      <option key={con.id} value={con.id}>
                        {con.firstName} {con.lastName} ({con.jobTitle})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Ticket Tagging block */}
            <div className="border-t border-slate-100 dark:border-slate-850 pt-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="form-ticket-id" className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-indigo-500" />
                  Tag Support Ticket (Highly Recommended)
                </Label>
                {formAccountId && (
                  <span className="text-[10px] text-slate-400">Filtering client tickets</span>
                )}
              </div>
              <select
                id="form-ticket-id"
                value={formTicketId}
                onChange={(e) => setFormTicketId(e.target.value)}
                className="w-full h-10 px-3 border border-slate-200 dark:border-slate-800 rounded-md text-sm bg-white dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- No Support Ticket Tagged --</option>
                {tickets
                  .filter((t) => {
                    const isRunning = t.status !== "Resolved" && t.status !== "Closed";
                    const isAccountMatch = !formAccountId || t.accountId === formAccountId;
                    return isRunning && isAccountMatch;
                  })
                  .map((t) => {
                    const matchedAcc = accounts.find((a) => a.id === t.accountId);
                    return (
                      <option key={t.id} value={t.id}>
                        [Ticket #{t.id} - {t.status}] {t.subject} {matchedAcc ? `(${matchedAcc.name})` : ""}
                      </option>
                    );
                  })}
              </select>
            </div>

            {/* Team invitation list checkboxes */}
            <div className="border-t border-slate-100 dark:border-slate-850 pt-3">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2 flex items-center gap-1">
                <Users2 className="w-3.5 h-3.5 text-indigo-500" />
                Invite Colleagues & Stakeholders
              </Label>
              <div className="grid gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between bg-white dark:bg-slate-950 text-xs font-normal h-10"
                    >
                      <div className="flex flex-wrap gap-1 truncate max-w-[400px]">
                        {formColleagueIds.length === 0 && "Select colleagues..."}
                        {formColleagueIds.map((id) => (
                          <Badge key={id} variant="secondary" className="text-[9px] h-5 px-1 font-medium bg-indigo-50 text-indigo-700 border-indigo-100">
                            {users.find(u => u.id === id)?.name || id}
                          </Badge>
                        ))}
                      </div>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 sm:w-[400px]" align="start">
                    <Command className="border-none">
                      <CommandInput placeholder="Search colleagues..." className="h-9 text-xs" />
                      <CommandList>
                        <CommandEmpty className="text-xs py-2 text-center">No colleague found.</CommandEmpty>
                        <CommandGroup>
                          {users.filter(u => u.id !== activeUser?.id).map((u) => (
                            <CommandItem
                              key={u.id}
                              value={u.name}
                              onSelect={() => handleColleagueToggle(u.id)}
                              className="text-xs"
                            >
                              <div className="flex items-center gap-2 w-full">
                                <div className={cn(
                                  "flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                  formColleagueIds.includes(u.id)
                                    ? "bg-primary text-primary-foreground"
                                    : "opacity-50 [&_svg]:invisible"
                                )}>
                                  <Check className="h-3 w-3" />
                                </div>
                                <span>{u.name}</span>
                                <span className="ml-auto text-[10px] text-slate-400">{u.role}</span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <DialogFooter className="border-t border-slate-100 dark:border-slate-800 pt-3 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEventModalOpen(false)}
              >
                Discard
              </Button>
              <Button
                type="submit"
                disabled={isSavingEvent}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1"
              >
                {isSavingEvent && (
                  <Clock className="w-3.5 h-3.5 animate-spin mr-1" />
                )}
                {formId ? "Reschedule Session" : "Confirm Booking"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ==================== TICKET SINGLE THREAD DETAIL VIEW INTEGRATION ==================== */}
      {viewingTicketId && (
        <ViewTicketDialog
          open={!!viewingTicketId}
          onOpenChange={(op) => {
            if (!op) setViewingTicketId(null);
          }}
          ticket={tickets.find((t) => t.id === viewingTicketId) || null}
          accountName={
            accounts.find(
              (a) =>
                a.id === tickets.find((t) => t.id === viewingTicketId)?.accountId
            )?.name || "N/A"
          }
        />
      )}

      {/* ==================== MANAGE SESSION TYPES SETTINGS MODAL ==================== */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
              <Settings className="w-5 h-5 text-indigo-600" />
              Manage Session & Meeting Types
            </DialogTitle>
            <DialogDescription className="text-xs">
              Add, update, or remove meeting and session categorizations dynamically.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="types" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="types">Session Types</TabsTrigger>
              <TabsTrigger value="id-gen">Session ID Generation</TabsTrigger>
            </TabsList>
            <TabsContent value="types" className="space-y-4 py-2">
              {/* Add New Session Type */}
              <div className="flex gap-2 items-end">
                <div className="space-y-1 flex-1">
                  <Label htmlFor="new-type-input" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    New Session Type Name
                  </Label>
                  <Input
                    id="new-type-input"
                    placeholder="E.g. Consultation, Kickoff"
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.target.value)}
                    className="h-9"
                  />
                </div>
                <Button onClick={handleAddSessionType} className="bg-indigo-600 hover:bg-indigo-700 h-9 px-4">
                  Add Type
                </Button>
              </div>

              {/* List of active session types */}
              <div className="border border-slate-100 dark:border-slate-800 rounded-lg p-2 max-h-60 overflow-y-auto space-y-1">
                {sessionTypes.map((type, idx) => (
                  <div key={type} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded-md hover:bg-slate-100/50 dark:hover:bg-slate-900/50">
                    {editingIndex === idx ? (
                      <div className="flex items-center gap-1 flex-grow">
                        <Input
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          className="h-7 py-0 px-2 flex-grow text-xs"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => triggerEditWarning(idx, editingValue)}
                          className="h-7 px-2 text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white border-none"
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingIndex(null)}
                          className="h-7 px-2 text-[10px]"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="text-xs text-slate-800 dark:text-slate-200 font-semibold">{type}</span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingIndex(idx);
                              setEditingValue(type);
                            }}
                            className="h-7 px-2 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-950/20"
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => triggerDeleteWarning(idx)}
                            className="h-7 px-2 text-[11px] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          >
                            Delete
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="id-gen" className="space-y-4 py-2">
              <div className="grid gap-2">
                <Label>ID Prefix</Label>
                <Input
                  placeholder="SESS"
                  value={sessionIdSettings.prefix || ""}
                  onChange={(e) =>
                    setSessionIdSettings({
                      ...sessionIdSettings,
                      prefix: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-3 gap-4 border p-4 rounded-lg bg-slate-50 dark:bg-slate-900">
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold text-xs text-slate-500 uppercase">Include Date Parts</Label>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="sess-include-year" checked={sessionIdSettings.includeYear !== false} onChange={(e) => setSessionIdSettings({...sessionIdSettings, includeYear: e.target.checked})} />
                    <Label htmlFor="sess-include-year">Year</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="sess-include-month" checked={sessionIdSettings.includeMonth !== false} onChange={(e) => setSessionIdSettings({...sessionIdSettings, includeMonth: e.target.checked})} />
                    <Label htmlFor="sess-include-month">Month</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="sess-include-date" checked={sessionIdSettings.includeDate !== false} onChange={(e) => setSessionIdSettings({...sessionIdSettings, includeDate: e.target.checked})} />
                    <Label htmlFor="sess-include-date">Date</Label>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold text-xs text-slate-500 uppercase">Separators</Label>
                  <Input placeholder="Prefix Separator (-)" value={sessionIdSettings.prefixSeparator || ""} onChange={(e) => setSessionIdSettings({...sessionIdSettings, prefixSeparator: e.target.value})} />
                  <Input placeholder="Date Separator (-)" value={sessionIdSettings.dateSeparator || ""} onChange={(e) => setSessionIdSettings({...sessionIdSettings, dateSeparator: e.target.value})} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold text-xs text-slate-500 uppercase">Counter</Label>
                  <Input type="number" placeholder="Zero Count (3)" value={sessionIdSettings.zeroCount || 3} onChange={(e) => setSessionIdSettings({...sessionIdSettings, zeroCount: parseInt(e.target.value)})} />
                  <Input type="number" placeholder="Next Number (1)" value={sessionIdSettings.nextNumber} onChange={(e) => setSessionIdSettings({...sessionIdSettings, nextNumber: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="flex flex-col gap-2 p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg">
                <Label className="font-semibold text-xs text-indigo-900 dark:text-indigo-200">Preview</Label>
                <div className="text-2xl font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  {(() => {
                    const now = new Date();
                    let parts = [];
                    if (sessionIdSettings.prefix) parts.push(sessionIdSettings.prefix);
                    let dateParts = [];
                    if (sessionIdSettings.includeYear !== false) dateParts.push(now.getFullYear());
                    if (sessionIdSettings.includeMonth !== false) dateParts.push(String(now.getMonth() + 1).padStart(2, '0'));
                    if (sessionIdSettings.includeDate !== false) dateParts.push(String(now.getDate()).padStart(2, '0'));
                    const dateSeparator = sessionIdSettings.dateSeparator || "-";
                    if (dateParts.length > 0) parts.push(dateParts.join(dateSeparator));
                    const nextNumber = sessionIdSettings.nextNumber || 1;
                    const zeroCount = sessionIdSettings.zeroCount || 3;
                    parts.push(String(nextNumber).padStart(zeroCount, '0'));
                    return parts.join(sessionIdSettings.prefixSeparator || "-");
                  })()}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="w-full">
              Close Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ==================== ACTION WARNING POP UP DIALOG ==================== */}
      <Dialog open={isWarningOpen} onOpenChange={setIsWarningOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-950">
          <DialogHeader>
            <DialogTitle className="text-md font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
              ⚠️ Warning: Confirm Change Operation
            </DialogTitle>
          </DialogHeader>

          <div className="py-2 space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
              {warningAction?.type === "delete"
                ? `Are you absolutely sure you want to delete the "${sessionTypes[warningAction.index]}" session type? Any forms currently relying on it will revert to their default fallback type.`
                : `Are you sure you want to rename "${sessionTypes[warningAction?.index ?? 0]}" to "${warningAction?.value}"? This will update any references to this session type immediately.`}
            </p>
            <p className="text-[10px] text-slate-500 bg-rose-50 dark:bg-rose-950/20 p-2.5 rounded border border-rose-100 dark:border-rose-900/30">
              WARNING: This layout alteration cannot be automatically undone. Be sure other scheduling agents are not actively scheduling with this parameter right now.
            </p>
          </div>

          <DialogFooter className="gap-2 pt-3 border-t border-slate-100 dark:border-slate-850">
            <Button variant="outline" onClick={() => { setIsWarningOpen(false); setWarningAction(null); }}>
              Cancel
            </Button>
            <Button
              onClick={confirmWarningAction}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              Verify & Proceed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    {confirmState && (
      <Dialog open={confirmState.open} onOpenChange={(open) => !open && setConfirmState(null)}>
        <DialogContent className="max-w-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle>{confirmState.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-sm text-slate-600 dark:text-slate-400">
            {confirmState.description}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setConfirmState(null)}>No, Keep it</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={confirmState.onConfirm}>Yes, Confirm</Button>
          </div>
        </DialogContent>
      </Dialog>
    )}

    {alertState && (
      <Dialog open={alertState.open} onOpenChange={(open) => !open && setAlertState(null)}>
        <DialogContent className="max-w-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 z-[1000]">
          <DialogHeader>
            <DialogTitle className="text-amber-600 flex items-center gap-2">
                <AlertCircle size={20} />
                {alertState.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-sm text-slate-700 dark:text-slate-300 font-medium">
            {alertState.description}
          </div>
          <div className="flex justify-end pt-2">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setAlertState(null)}>Understood</Button>
          </div>
        </DialogContent>
      </Dialog>
    )}
    </div>
  );
}
