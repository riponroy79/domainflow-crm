import React, { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Switch } from "../../components/ui/switch";
import { Ticket, TicketMessage, User, Group } from "../../types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "../../services/apiService";
import { Paperclip, X, CheckSquare, Reply, User as UserIcon, Users, Download, Eye, File as FileIcon, Check, ChevronsUpDown, CheckCircle, XCircle, Edit2, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { formatFullSessionRange, cn } from "../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../../components/ui/command";

interface ViewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: Ticket | null;
  accountName: string;
  sessionIdSettings?: any;
  setSessionIdSettings?: (s: any) => void;
}

export function ViewTicketDialog({ open, onOpenChange, ticket, accountName, sessionIdSettings, setSessionIdSettings }: ViewTicketDialogProps) {
  const [replyText, setReplyText] = useState("");
  const [isSessionsExpanded, setIsSessionsExpanded] = useState(false);
  const [isInternal, setIsInternal] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isClosing, setIsClosing] = useState(false);
  const [rcaSummary, setRcaSummary] = useState("");
  const [closedAt, setClosedAt] = useState(() => new Date().toISOString().substring(0, 16));

  // Local state to manage Select values to avoid ID flickering
  const [localAssigneeId, setLocalAssigneeId] = useState<string>("");
  const [localAssigneeGroupId, setLocalAssigneeGroupId] = useState<string>("");
  const [localStatus, setLocalStatus] = useState<string>("");
  const [assignType, setAssignType] = useState<"none" | "user" | "group">("none");

  // State hooks for Direct Session booking inside Ticket Detail window
  const [isBookingSession, setIsBookingSession] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const isImageFile = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    return ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext);
  };

  const handleDownload = (filename: string) => {
    // Simulated download logic - in a real app this would be a link to a signed URL
    console.log(`Downloading: ${filename}`);
    const dummyUrl = "#";
    const link = document.createElement('a');
    link.href = dummyUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    // Since we don't have real URLs, we just show a toast/alert
    showAlert(`Download triggered for: ${filename}\n(Simulated download for demo environment)`, "Download Started");
    document.body.removeChild(link);
  };
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionType, setSessionType] = useState("Technical Session");
  const [sessionStart, setSessionStart] = useState("");
  const [sessionEnd, setSessionEnd] = useState("");
  const [sessionLocation, setSessionLocation] = useState("");
  const [sessionDesc, setSessionDesc] = useState("");
  const [taggedColleagues, setTaggedColleagues] = useState<string[]>([]);

  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [isSessionDetailsOpen, setIsSessionDetailsOpen] = useState(false);
  const [isEditingSession, setIsEditingSession] = useState(false);

  // Custom dialog state for iframe compatibility (bypassing window.confirm and window.alert)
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

  useEffect(() => {
    if (open && ticket) {
      setLocalAssigneeId(ticket.assigneeId || "");
      setLocalAssigneeGroupId(ticket.assigneeGroupId || "");
      setLocalStatus(ticket.status);
      
      if (ticket.assigneeId) setAssignType("user");
      else if (ticket.assigneeGroupId) setAssignType("group");
      else setAssignType("none");

      // Initialize session fields automatically
      const now = new Date();
      const start = new Date(now.getTime() + 5 * 60000); // 5 minutes ahead
      const end = new Date(start.getTime() + 30 * 60000); // 30 minutes duration
      
      const pad = (num: number) => String(num).padStart(2, '0');
      const formatDate = (date: Date) => 
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

      setSessionTitle(`Technical Session - ${ticket.subject}`);
      setSessionType("Technical Session");
      setSessionStart(formatDate(start));
      setSessionEnd(formatDate(end));
      
      setSessionLocation("");
      setSessionDesc(`Support session regarding Ticket: ${ticket.subject}\nID: ${ticket.id}`);
      setTaggedColleagues([]);
      setIsBookingSession(false);
    }
  }, [open, ticket?.id, ticket?.assigneeId, ticket?.assigneeGroupId, ticket?.status, ticket?.subject]);

  const queryClient = useQueryClient();
  
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery<TicketMessage[]>({
    queryKey: ["ticket_messages", ticket?.id], // Include ticket ID in query key
    queryFn: () => ApiService.get(`ticket_messages?ticketId=${ticket?.id}`),
    enabled: !!ticket,
  });

  const { data: users = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => ApiService.get("users"),
  });

  const { data: groups = [], isLoading: isLoadingGroups } = useQuery<Group[]>({
    queryKey: ["groups"],
    queryFn: () => ApiService.get("groups"),
  });

  const { data: settings = [], isLoading: isLoadingSettings } = useQuery<any[]>({
    queryKey: ["settings"],
    queryFn: () => ApiService.get("settings"),
  });

  const { data: calendarEvents = [], isLoading: isLoadingSessions } = useQuery<any[]>({
    queryKey: ["calendar_events"],
    queryFn: () => ApiService.get("calendar_events"),
  });

  const ticketSessions = React.useMemo(() => {
    if (!ticket) return [];
    return calendarEvents.filter((e: any) => e.ticketId === ticket.id);
  }, [calendarEvents, ticket]);

  const rcaOptions = React.useMemo(() => {
    if (isLoadingSettings) return [];
    const rcaSetting = settings.find(s => s.id === 'ticket_rca_settings');
    if (rcaSetting && rcaSetting.value) {
      let val = rcaSetting.value;
      if (typeof val === 'string') {
        try {
          val = JSON.parse(val);
        } catch (e) {
          console.error("Failed to parse RCA settings string:", val);
          return ["Bug", "User Error", "Enhancement", "Documentation", "Outage"];
        }
      }
      
      if (Array.isArray(val)) {
        if (val.length > 0 && typeof val[0] === 'object') {
          return val.map((o: any) => o.value);
        }
        return val;
      }
    }
    return ["Bug", "User Error", "Enhancement", "Documentation", "Outage"];
  }, [settings, isLoadingSettings]);

  const defaultRca = React.useMemo(() => {
    const rcaSetting = settings.find(s => s.id === 'ticket_rca_settings');
    if (rcaSetting && rcaSetting.value) {
      let val = rcaSetting.value;
      if (typeof val === 'string') {
        try {
          val = JSON.parse(val);
        } catch (e) {}
      }
      
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'object') {
        return val.find((o: any) => o.isDefault)?.value || val[0].value;
      }
    }
    return "";
  }, [settings]);

  // In a real app, this would come from an Auth Provider
  const currentUser = React.useMemo(() => {
    // 1. Try to get from localStorage (how App.tsx stores it)
    try {
      const stored = localStorage.getItem("crm_current_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id) return parsed;
      }
    } catch (e) {}

    // 2. Try to get from users list by email
    const byEmail = users.find(u => u.email === "ripan@promoteukltd.com");
    if (byEmail) return byEmail;
    
    // 3. Fallbacks
    return users.find(u => u.role === 'Admin') || (users.length > 0 ? users[0] : null);
  }, [users]);

  const currentUserId = currentUser?.id || 'u1'; 
  const currentUserGroupId = currentUser?.groupId;

  // Set default RCA when closing
  useEffect(() => {
    if (isClosing && !rcaSummary && defaultRca) {
      setRcaSummary(defaultRca);
    }
  }, [isClosing, defaultRca]);

  const getSlaUpdatesForStatus = (targetStatus: string) => {
    if (!ticket) return {};
    let holdTimeMs = ticket.holdTimeMs || 0;
    let lastHoldStartedAt = ticket.lastHoldStartedAt || "";

    // If transitioning FROM On Hold to another status
    if (ticket.status === "On Hold" && targetStatus !== "On Hold") {
      if (ticket.lastHoldStartedAt) {
        const heldDurationMs = new Date().getTime() - new Date(ticket.lastHoldStartedAt).getTime();
        holdTimeMs += heldDurationMs;
      }
      lastHoldStartedAt = "";
    }
    // If transitioning TO On Hold from another status
    else if (targetStatus === "On Hold" && ticket.status !== "On Hold") {
      lastHoldStartedAt = new Date().toISOString();
    }

    return { holdTimeMs, lastHoldStartedAt };
  };

  // Assume anyone who is not a 'User' role is a staff/agent, or if they are the designated user
  const isAgent = currentUser && (currentUser.role !== "User" || currentUser.email === "ripan@promoteukltd.com");

  const canAssign = ticket && ticket.status !== "Closed" && ticket.status !== "Resolved" && isAgent;
  
  const canMakeChanges = ticket && ticket.status !== "Closed" && ticket.status !== "Resolved" && (
    ticket.userId === currentUserId || 
    ticket.assigneeId === currentUserId || 
    (ticket.assigneeGroupId && currentUser?.groupId && ticket.assigneeGroupId === currentUser.groupId) ||
    currentUser?.role === 'Admin' // Keeping Admin for system oversight
  );

  const replyMutation = useMutation({
    mutationFn: (newMessage: any) => ApiService.post("ticket_messages", newMessage),
    onSuccess: async (_, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["ticket_messages"] });
      setReplyText("");
      setAttachments([]);
      setIsInternal(false);

      if (ticket) {
        // Auto-change status to "In Progress" when replying if not already active
        if (ticket.status !== "In Progress" && ticket.status !== "Resolved" && ticket.status !== "Closed") {
          const targetStatus = "In Progress";
          const slaUpdates = getSlaUpdatesForStatus(targetStatus);
          
          await ApiService.put(`tickets/${ticket.id}`, {
            ...ticket,
            status: targetStatus,
            ...slaUpdates
          });
          
          await ApiService.post("ticket_messages", {
            id: `tm_sys_auto_${Date.now()}_${Math.random()}`,
            ticketId: ticket.id,
            senderId: "system",
            senderName: "System",
            message: `Status Auto-Changed from "${ticket.status}" to "${targetStatus}" due to staff reply/activity by ${variables.senderName || "User"}`,
            createdAt: new Date().toISOString()
          });
          
          queryClient.invalidateQueries({ queryKey: ["tickets"] });
          queryClient.invalidateQueries({ queryKey: ["ticket", ticket.id] });
        }

        const title = variables.isInternal ? "New Internal Note" : "New Ticket Reply";
        const message = `${variables.senderName} replied to ticket: ${ticket.subject}`;
        
        if (ticket.assigneeId && ticket.assigneeId !== currentUserId) {
          await ApiService.post("notifications", {
            id: `notif_${Date.now()}_${Math.random()}`,
            userId: ticket.assigneeId,
            title,
            message,
            type: "Info",
            isRead: false,
            createdAt: new Date().toISOString(),
            link: "/tickets"
          });
        } else if (ticket.assigneeGroupId) {
          const groupUsers = users.filter(u => u.groupId === ticket.assigneeGroupId && u.id !== currentUserId);
          for (const u of groupUsers) {
            await ApiService.post("notifications", {
              id: `notif_${Date.now()}_${Math.random()}`,
              userId: u.id,
              title,
              message,
              type: "Info",
              isRead: false,
              createdAt: new Date().toISOString(),
              link: "/tickets"
            });
          }
        }
      }
    },
  });

  const updateTicketMutation = useMutation({
    mutationFn: async (updates: Partial<Ticket>) => {
      console.log("Updating ticket with:", updates);
      
      // Update local state immediately for faster UI feedback
      if (updates.assigneeId !== undefined) setLocalAssigneeId(updates.assigneeId);
      if (updates.assigneeGroupId !== undefined) setLocalAssigneeGroupId(updates.assigneeGroupId);
      if (updates.status !== undefined) setLocalStatus(updates.status);

      const payload = { ...updates, id: ticket?.id };
      const updatedTicket = await ApiService.put(`tickets/${ticket?.id}`, payload);
      
      return updatedTicket;
    },
    onError: (err: any) => {
      console.error("Failed to update ticket:", err);
      showAlert(`Failed to update ticket: ${err.message}`, "Error");
    },
    onSuccess: async (updatedTicket, variables: any) => {
      queryClient.setQueryData(["tickets"], (oldTickets: any) => {
        if (!oldTickets) return oldTickets;
        return oldTickets.map((t: any) => t.id === updatedTicket.id ? updatedTicket : t);
      });
      queryClient.setQueryData(["ticket", ticket?.id], updatedTicket);
      
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["ticket", ticket?.id] });
      
      if (variables.status && variables.status !== ticket?.status) {
        // Log status change to ticket messages
        await ApiService.post("ticket_messages", {
          id: `tm_log_${Date.now()}_${Math.random()}`,
          ticketId: ticket?.id,
          senderId: "system",
          senderName: "System",
          message: `Status changed from "${ticket?.status}" to "${variables.status}" by ${currentUser?.name || "System"}`,
          createdAt: new Date().toISOString()
        });
        queryClient.invalidateQueries({ queryKey: ["ticket_messages"] });
      }
      
      if (variables.assigneeId !== undefined || variables.assigneeGroupId !== undefined) {
        if (variables.assigneeId && variables.assigneeId !== "none") {
          await ApiService.post("notifications", {
            id: `notif_${Date.now()}_${Math.random()}`,
            userId: variables.assigneeId,
            title: "Ticket Assigned",
            message: `You have been assigned to ticket: ${ticket?.subject}`,
            type: "Info",
            isRead: false,
            createdAt: new Date().toISOString(),
            link: "/tickets"
          });
        } else if (variables.assigneeGroupId && variables.assigneeGroupId !== "none") {
          const groupUsers = users.filter(u => u.groupId === variables.assigneeGroupId);
          for (const u of groupUsers) {
            await ApiService.post("notifications", {
              id: `notif_${Date.now()}_${Math.random()}`,
              userId: u.id,
              title: "Group Ticket Assigned",
              message: `Your group has been assigned to ticket: ${ticket?.subject}`,
              type: "Info",
              isRead: false,
              createdAt: new Date().toISOString(),
              link: "/tickets"
            });
          }
        }
      }
    },
  });

  const bookSessionMutation = useMutation({
    mutationFn: (newEvent: any) => ApiService.post("calendar_events", newEvent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setIsBookingSession(false);
    },
    onError: (err) => {
      showAlert("Failed to schedule session: " + (err instanceof Error ? err.message : String(err)), "Error");
    }
  });

  const updateSessionMutation = useMutation({
    mutationFn: (updatedEvent: any) => ApiService.put(`calendar_events/${updatedEvent.id}`, updatedEvent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setIsEditingSession(false);
      setIsSessionDetailsOpen(false);
    },
    onError: (err) => {
      showAlert("Failed to update session: " + (err instanceof Error ? err.message : String(err)), "Error");
    }
  });

  const deleteSessionMutation = useMutation({
    mutationFn: (id: string) => ApiService.delete('calendar_events', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar_events"] });
      setIsSessionDetailsOpen(false);
    },
    onError: (err) => {
      showAlert("Failed to delete session: " + (err instanceof Error ? err.message : String(err)), "Error");
    }
  });

  const handleBookSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim() || !sessionStart || !sessionEnd) {
      showAlert("Please enter all required fields including start/end dates.", "Required Fields");
      return;
    }
    
    // Validation for back date or end time before start time
    const startDateObj = new Date(sessionStart);
    const endDateObj = new Date(sessionEnd);
    const nowWithBuffer = new Date(Date.now() - 60000); // 1 minute buffer for "past" check
    
    if (startDateObj < nowWithBuffer) {
      showAlert("Cannot book a session in the past. Please select a current or future date and time.", "Warning: Past Date");
      return;
    }
    
    if (endDateObj <= startDateObj) {
      showAlert("The End Time must be strictly after the Start Time. Please adjust your session duration.", "Warning: Invalid Time Range");
      return;
    }

    // Generate a formatted, incremental Session ID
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
    const existingNumbers = (calendarEvents || [])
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

    bookSessionMutation.mutate({
      id: `ev_${Date.now()}`,
      sessionId: generatedSessionId,
      title: sessionTitle.trim(),
      description: sessionDesc,
      type: sessionType as any,
      status: 'Upcoming',
      startDate: new Date(sessionStart).toISOString(),
      endDate: new Date(sessionEnd).toISOString(),
      ticketId: ticket.id,
      accountId: ticket.accountId,
      colleagueIds: taggedColleagues,
      location: sessionLocation.trim() || "Virtual Meeting Room",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Increment settings using functional update
    setSessionIdSettings((prev: any) => ({ ...prev, nextNumber: nextNumber + 1 }));
  };

  const handleEditClick = () => {
    if (!selectedSession) return;
    setSessionTitle(selectedSession.title);
    setSessionType(selectedSession.type);
    
    const formatDateForInput = (dateStr: string) => {
      const date = new Date(dateStr);
      const pad = (num: number) => String(num).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };
    
    setSessionStart(formatDateForInput(selectedSession.startDate));
    setSessionEnd(formatDateForInput(selectedSession.endDate));
    setSessionLocation(selectedSession.location || "");
    setSessionDesc(selectedSession.description || "");
    setTaggedColleagues(selectedSession.colleagueIds || []);
    setIsEditingSession(true);
  };

  const handleUpdateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim() || !sessionStart || !sessionEnd) {
      showAlert("Please fill in all mandatory fields.", "Missing Information");
      return;
    }
    
    updateSessionMutation.mutate({
      ...selectedSession,
      title: sessionTitle.trim(),
      description: sessionDesc,
      type: sessionType as any,
      startDate: new Date(sessionStart).toISOString(),
      endDate: new Date(sessionEnd).toISOString(),
      location: sessionLocation,
      colleagueIds: taggedColleagues,
      updatedAt: new Date().toISOString()
    });
  };

  const handleStatusUpdate = (status: string) => {
    if (!selectedSession) return;
    
    if (status === 'Cancelled') {
      askConfirmation("Are you sure you want to cancel this session?", () => {
        updateSessionMutation.mutate({
          ...selectedSession,
          status,
          updatedAt: new Date().toISOString()
        });
      }, "Cancel Session");
    } else {
      updateSessionMutation.mutate({
        ...selectedSession,
        status,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const getUserName = (id: string) => {
    if (!id) return "Unassigned";
    const user = users.find(u => u.id === id);
    if (user) return user.name;
    // Hardcoded fallbacks for mock data reliability
    const fallbacks: Record<string, string> = {
      'u1': 'John Admin',
      'u2': 'Sarah SEO',
      'u3': 'Super Admin',
      'u4': 'Onboarding Rep'
    };
    return fallbacks[id] || id;
  };

  const getGroupName = (id: string) => {
    if (!id) return "Unassigned";
    const group = groups.find(g => g.id === id);
    if (group) return group.name;
    const fallbacks: Record<string, string> = {
      'g1': 'Administrators',
      'g2': 'SEO Team',
      'g3': 'Onboarding Team'
    };
    return fallbacks[id] || id;
  };

  if (!ticket) return null;

  const ticketMessages = messages.filter((m) => m.ticketId === ticket.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() && attachments.length === 0) return;

    replyMutation.mutate({
      id: `tm_${Date.now()}`,
      ticketId: ticket.id,
      senderId: currentUserId,
      senderName: users.find(u => u.id === currentUserId)?.name || "Support Agent",
      message: replyText,
      createdAt: new Date().toISOString(),
      isInternal,
      attachments: attachments.map(f => f.name), // Simulating file upload
    });
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStatus = "Resolved";
    const slaUpdates = getSlaUpdatesForStatus(targetStatus);
    updateTicketMutation.mutate({
      status: targetStatus,
      rcaSummary,
      closedAt: new Date(closedAt).toISOString(),
      resolvedAt: new Date(closedAt).toISOString(),
      ...slaUpdates
    });
    setIsClosing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Open": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "In Progress": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "Waiting on Client": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "Resolved": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "Closed": return "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-400";
      case "On Hold": return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      default: return "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-400";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical": return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400 border border-red-200 dark:border-red-800";
      case "High": return "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-400";
      case "Medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400";
      case "Low": return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[1250px] w-[95vw] max-h-[95vh] flex flex-col shadow-2xl">
        <DialogHeader className="border-b pb-3 dark:border-slate-800">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <span>View Ticket Details</span>
            <span className="font-mono text-xs font-extrabold px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-md">
              #{ticket.id}
            </span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 pt-4 flex-1 overflow-y-auto pr-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{ticket.subject}</h3>
            <div className="flex gap-2">
              <Badge className={`${getStatusColor(localStatus || ticket.status)} border-none shadow-none`}>
                {localStatus || ticket.status}
              </Badge>
              <Badge className={`${getPriorityColor(ticket.priority)} border-none shadow-none`}>
                {ticket.priority}
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Account</p>
              <p className="text-sm text-slate-900 dark:text-white">{accountName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Created</p>
              <p className="text-sm text-slate-900 dark:text-white">{new Date(ticket.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Assignee</p>
              <div className="flex items-center gap-2 mt-1">
                {localAssigneeId ? (
                  <span className="text-sm text-slate-900 dark:text-white flex items-center shadow-sm px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-md">
                    <UserIcon size={14} className="mr-1.5 text-indigo-500" />
                    {isLoadingUsers ? 'Loading...' : getUserName(localAssigneeId)}
                  </span>
                ) : localAssigneeGroupId ? (
                  <span className="text-sm text-slate-900 dark:text-white flex items-center shadow-sm px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-md">
                    <Users size={14} className="mr-1.5 text-indigo-500" />
                    {isLoadingGroups ? 'Loading...' : getGroupName(localAssigneeGroupId)}
                  </span>
                ) : (
                  <span className="text-sm text-slate-500 italic px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-md">Unassigned</span>
                )}
                    {isAgent && localAssigneeId !== currentUserId && ticket.status !== "Closed" && ticket.status !== "Resolved" && (
                  <Button variant="outline" size="sm" className="h-7 text-xs px-3 font-medium bg-white dark:bg-slate-950 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20" 
                    disabled={updateTicketMutation.isPending || isLoadingUsers}
                    onClick={(e) => {
                      e.stopPropagation();
                      askConfirmation(
                        "WARNING: You are about to claim this ticket.\n\n" +
                        "This will assign the ticket to you and remove any existing group assignment.\n\n" +
                        "Do you want to proceed?",
                        () => {
                          console.log("Claiming ticket for user:", currentUserId);
                          const targetStatus = "In Progress";
                          const slaUpdates = getSlaUpdatesForStatus(targetStatus);
                          updateTicketMutation.mutate({ 
                             assigneeId: currentUserId, 
                             assigneeGroupId: "",
                             status: targetStatus,
                             ...slaUpdates
                          });
                        },
                        "Claim Ticket"
                      );
                    }}>
                    {updateTicketMutation.isPending ? "Claiming..." : "Claim Ticket"}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {(ticket.status === "Closed" || ticket.status === "Resolved") && (
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-md border border-green-200 dark:border-green-800/30">
              <h4 className="text-sm font-semibold text-green-800 dark:text-green-400 mb-2">Resolution details</h4>
              <p className="text-sm text-slate-700 dark:text-slate-300"><strong>Closed/Resolved At:</strong> {new Date(ticket.closedAt || ticket.resolvedAt || ticket.updatedAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-1"><strong>RCA Summary:</strong> {ticket.rcaSummary || "N/A"}</p>
            </div>
          )}

          <div>
             <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Description</p>
             <p className="text-sm text-slate-900 dark:text-white whitespace-pre-wrap bg-slate-50 dark:bg-slate-900 p-3 rounded-md border dark:border-slate-800">
               {ticket.description}
             </p>
          </div>

          {/* Booked Sessions & Scheduled Meetings for this specific Ticket */}
          <div className="border-t dark:border-slate-800 pt-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-3 gap-2">
              <button 
                type="button"
                onClick={() => setIsSessionsExpanded(!isSessionsExpanded)}
                className="text-sm font-semibold text-slate-950 dark:text-white flex items-center gap-2 hover:opacity-80 transition-opacity"
                id="toggle-sessions-btn"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                Scheduled Meetings & Sessions
                <Badge variant="outline" className="ml-1 bg-slate-100 dark:bg-slate-800 border-none text-[10px] h-5 px-1.5 font-bold">
                  {ticketSessions.length}
                </Badge>
                {isSessionsExpanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
              </button>
              {ticket.status !== "Closed" && ticket.status !== "Resolved" && (
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    const nextState = !isBookingSession;
                    setIsBookingSession(nextState);
                    if (nextState) setIsSessionsExpanded(true);
                  }}
                  className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-xs py-0 h-8 font-semibold"
                >
                  {isBookingSession ? "Cancel Scheduling Form" : "Schedule Session Directly"}
                </Button>
              )}
            </div>

            {isSessionsExpanded && (
              <>
                {isBookingSession && (
              <form onSubmit={handleBookSessionSubmit} className="mb-6 p-4 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-lg space-y-4 shadow-inner">
                <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                  <h5 className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Book New client/Tech session</h5>
                  <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setIsBookingSession(false)}>
                    <X size={14} />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">Session Title <span className="text-red-500">*</span></Label>
                    <Input 
                      placeholder="e.g. Onboarding Technical Live Call" 
                      value={sessionTitle} 
                      onChange={e => setSessionTitle(e.target.value)} 
                      required
                      className="bg-white dark:bg-slate-950"
                    />
                  </div>

                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">Session / Event Type</Label>
                    <Select value={sessionType} onValueChange={setSessionType}>
                      <SelectTrigger className="bg-white dark:bg-slate-950">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technical Session">Technical Session</SelectItem>
                        <SelectItem value="Meeting">Meeting</SelectItem>
                        <SelectItem value="Call">Call</SelectItem>
                        <SelectItem value="Internal">Internal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">Start Time <span className="text-red-500">*</span></Label>
                    <Input 
                      type="datetime-local" 
                      value={sessionStart} 
                      onChange={e => setSessionStart(e.target.value)} 
                      required
                      className="bg-white dark:bg-slate-950"
                    />
                  </div>

                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">End Time <span className="text-red-500">*</span></Label>
                    <Input 
                      type="datetime-local" 
                      value={sessionEnd} 
                      onChange={e => setSessionEnd(e.target.value)} 
                      required
                      className="bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">Location / Meeting Link</Label>
                    <Input 
                      placeholder="e.g. Google Meet, Zoom Link, Physical Board Room" 
                      value={sessionLocation} 
                      onChange={e => setSessionLocation(e.target.value)} 
                      className="bg-white dark:bg-slate-950"
                    />
                  </div>

                  <div className="grid gap-1">
                    <Label className="text-xs font-semibold">Tag Colleagues</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between bg-white dark:bg-slate-950 text-xs font-normal h-10"
                        >
                          <div className="flex flex-wrap gap-1 truncate max-w-[200px]">
                            {taggedColleagues.length === 0 && "Select colleagues..."}
                            {taggedColleagues.map((id) => (
                              <Badge key={id} variant="secondary" className="text-[9px] h-5 px-1 font-medium bg-indigo-50 text-indigo-700 border-indigo-100">
                                {users.find(u => u.id === id)?.name || id}
                              </Badge>
                            ))}
                          </div>
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0 sm:w-[300px]" align="start">
                        <Command className="border-none">
                          <CommandInput placeholder="Search colleagues..." className="h-9 text-xs" />
                          <CommandList>
                            <CommandEmpty className="text-xs py-2 text-center">No colleague found.</CommandEmpty>
                            <CommandGroup>
                              {users.filter(u => u.id !== currentUserId).map((u) => (
                                <CommandItem
                                  key={u.id}
                                  value={u.name}
                                  onSelect={() => {
                                    if (taggedColleagues.includes(u.id)) {
                                      setTaggedColleagues(taggedColleagues.filter((id) => id !== u.id));
                                    } else {
                                      setTaggedColleagues([...taggedColleagues, u.id]);
                                    }
                                  }}
                                  className="text-xs"
                                >
                                  <div className="flex items-center gap-2 w-full">
                                    <div className={cn(
                                      "flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                      taggedColleagues.includes(u.id)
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

                <div className="grid gap-1">
                  <Label className="text-xs font-semibold">Session Notes & Agenda</Label>
                  <Textarea 
                    rows={2} 
                    placeholder="Add meeting agenda for client / staff..." 
                    value={sessionDesc} 
                    onChange={e => setSessionDesc(e.target.value)}
                    className="bg-white dark:bg-slate-950 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsBookingSession(false)} className="text-xs h-8">
                    Close Form
                  </Button>
                  <Button type="submit" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8 px-4" disabled={bookSessionMutation.isPending}>
                    {bookSessionMutation.isPending ? "Booking..." : "Confirm & Book Session"}
                  </Button>
                </div>
              </form>
            )}

            {isLoadingSessions ? (
              <p className="text-xs text-slate-400">Loading sessions...</p>
            ) : ticketSessions.length === 0 ? (
              <p className="text-xs text-slate-500 italic bg-slate-50 dark:bg-slate-900 p-3 rounded-md border dark:border-slate-800">
                No sessions or meetings currently scheduled/booked for this support ticket.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ticketSessions.map((session: any) => (
                  <div 
                    key={session.id} 
                    className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border dark:border-slate-800 cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 dark:hover:bg-slate-800/50 hover:bg-slate-100 transition-colors"
                    onClick={() => {
                      setSelectedSession(session);
                      setIsEditingSession(false);
                      setIsSessionDetailsOpen(true);
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className={cn("text-xs font-bold transition-all", 
                          session.status === 'Cancelled' ? 'text-red-500 dark:text-red-400 line-through opacity-70' : 
                          (session.status !== 'Completed' && new Date(session.startDate) < new Date()) ? 'text-amber-600' :
                          'text-slate-900 dark:text-white'
                        )}>
                          {session.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {session.sessionId && (
                            <span className="font-mono bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-1 rounded text-[9px] font-bold border border-indigo-100 dark:border-indigo-800/50">
                              {session.sessionId}
                            </span>
                          )}
                          <p className="text-[10px] text-indigo-500 font-semibold">{session.type}</p>
                          <span className="text-[9px] text-slate-300 dark:text-slate-600 hidden sm:block">•</span>
                          {(() => {
                            const isOverdue = session.status !== 'Completed' && session.status !== 'Cancelled' && new Date(session.startDate) < new Date();
                            const statusLabel = isOverdue ? 'Overdue' : (session.status || 'Upcoming');
                            return (
                              <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                                session.status === 'Cancelled' ? 'bg-red-100 text-red-600' :
                                session.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' :
                                isOverdue ? 'bg-amber-100 text-amber-700' :
                                'bg-blue-100 text-blue-600'
                              )}>
                                {statusLabel}
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
                      <span>🕒</span> {formatFullSessionRange(session.startDate, session.endDate)}
                    </p>
                    {session.location && (
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1 truncate">
                        📍 {session.location}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
              </>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-slate-800">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-slate-900 dark:text-white">Conversation</h4>
            </div>

            {ticketMessages.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 italic">No replies yet.</p>
            ) : (
              <div className="space-y-4">
                {ticketMessages.map((msg) => {
                  if (msg.senderId === "system" || msg.senderName === "System") {
                    return (
                      <div key={msg.id} className="flex justify-center my-3 w-full">
                        <Badge variant="outline" className="text-[11px] bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 py-1.5 px-4 font-semibold rounded-full select-all shadow-none italic flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          ⚙️ {msg.message}
                        </Badge>
                      </div>
                    );
                  }
                  const isAgent = msg.senderId === "agent" || msg.senderId === currentUserId;
                  return (
                  <div key={msg.id} className={`flex flex-col ${isAgent ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[80%] rounded-lg p-3 ${isAgent ? (msg.isInternal ? "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100" : "bg-indigo-600 text-white") : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"}`}>
                      <div className="flex justify-between items-center gap-4 mb-1">
                        <span className={`text-xs font-medium flex items-center ${isAgent ? (msg.isInternal ? "text-amber-800 dark:text-amber-300" : "text-indigo-200") : "text-slate-500 dark:text-slate-400"}`}>
                          {msg.senderName} 
                          {msg.isInternal === true && <Badge variant="outline" className="ml-2 text-[10px] h-4 leading-none bg-amber-200/50 dark:bg-amber-800/50 border-amber-300">Internal</Badge>}
                        </span>
                        <span className={`text-[10px] ${isAgent ? (msg.isInternal ? "text-amber-700 dark:text-amber-400" : "text-indigo-200") : "text-slate-400 dark:text-slate-500"}`}>{new Date(msg.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {msg.attachments.map((att, i) => {
                            const isImg = isImageFile(att);
                            return (
                              <div key={i} className={`group relative flex items-center gap-2 px-3 py-2 rounded-md border ${isAgent ? "bg-white/10 border-white/20" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"} transition-all hover:shadow-md`}>
                                <div className="flex items-center gap-2">
                                  {isImg ? <Eye size={14} className="text-indigo-400" /> : <FileIcon size={14} className="text-slate-400" />}
                                  <span className="text-[11px] font-medium truncate max-w-[150px]">{att}</span>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {isImg && (
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-6 w-6 p-0 hover:bg-black/10 dark:hover:bg-white/10"
                                      onClick={() => setPreviewImage(att)}
                                      title="Preview Photo"
                                    >
                                      <Eye size={12} />
                                    </Button>
                                  )}
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-6 w-6 p-0 hover:bg-black/10 dark:hover:bg-white/10"
                                    onClick={() => handleDownload(att)}
                                    title="Download File"
                                  >
                                    <Download size={12} />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )})}
              </div>
            )}
          </div>
        </div>

        {ticket.status !== "Closed" && (
          <div className="pt-4 mt-2 border-t dark:border-slate-800 flex flex-col gap-2">
            {!isClosing && (
              <form onSubmit={handleReplySubmit} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between mb-1 gap-y-2">
                  <div className="flex items-center gap-4 flex-wrap">
                    {canAssign && (
                      <div className="flex items-center gap-2 border-r pr-4 dark:border-slate-800">
                        <Label className="text-xs text-slate-500 whitespace-nowrap hidden sm:block">Assign To :</Label>
                        <Select 
                          value={assignType} 
                          onValueChange={(val: "none" | "user" | "group") => {
                            if (val === "none") {
                              askConfirmation(
                                "WARNING: You are about to unassign this ticket.\n\n" +
                                "This will remove the current assignee/group and return the ticket to the unassigned queue.\n\n" +
                                "Do you want to proceed?",
                                () => {
                                  setAssignType("none");
                                  updateTicketMutation.mutate({ assigneeId: "", assigneeGroupId: "" });
                                },
                                "Unassign Ticket"
                              );
                            } else {
                              setAssignType(val);
                            }
                          }}
                        >
                          <SelectTrigger className="h-8 w-28 text-xs bg-white dark:bg-slate-900 border-dashed">
                            <SelectValue>
                              {assignType === "none" ? "Unassigned" : assignType === "user" ? "User" : "Group"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Unassigned</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="group">Group</SelectItem>
                          </SelectContent>
                        </Select>

                        {assignType === "user" && (
                          <Select 
                            value={localAssigneeId || "none"} 
                            onValueChange={(val) => {
                              if (val === "none") return;
                              const userObj = users.find(u => u.id === val);
                              const name = userObj?.name || val;
                              
                              const isChanging = ticket.assigneeId && ticket.assigneeId !== val;
                              const confirmMsg = isChanging 
                                ? `WARNING: You are about to CHANGE the assignee from ${users.find(u => u.id === ticket.assigneeId)?.name || 'Current User'} to ${name}.\n\nDo you want to proceed?`
                                : `Are you sure you want to assign this ticket to ${name}?`;

                              askConfirmation(
                                confirmMsg,
                                () => {
                                  setLocalAssigneeId(val);
                                  updateTicketMutation.mutate({ assigneeId: val, assigneeGroupId: "" });
                                },
                                "Assign to User"
                              );
                            }}
                          >
                            <SelectTrigger className="h-8 w-[140px] text-xs bg-white dark:bg-slate-900">
                              <SelectValue>
                                {isLoadingUsers ? "Loading..." : (localAssigneeId && localAssigneeId !== "none" ? getUserName(localAssigneeId) : "Select User")}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none" disabled>Select User</SelectItem>
                              {users.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}

                        {assignType === "group" && (
                          <Select 
                            value={localAssigneeGroupId || "none"} 
                            onValueChange={(val) => {
                              if (val === "none") return;
                              const groupObj = groups.find(g => g.id === val);
                              const name = groupObj?.name || val;

                              const isChanging = ticket.assigneeGroupId && ticket.assigneeGroupId !== val;
                              const confirmMsg = isChanging
                                ? `WARNING: You are about to CHANGE the assigned group from ${groups.find(g => g.id === ticket.assigneeGroupId)?.name || 'Current Group'} to ${name}.\n\nDo you want to proceed?`
                                : `Are you sure you want to assign this ticket to the ${name} group?`;

                              askConfirmation(
                                confirmMsg,
                                () => {
                                  setLocalAssigneeGroupId(val);
                                  updateTicketMutation.mutate({ assigneeGroupId: val, assigneeId: "" });
                                },
                                "Assign to Group"
                              );
                            }}
                          >
                            <SelectTrigger className="h-8 w-[140px] text-xs bg-white dark:bg-slate-900">
                              <SelectValue>
                                {isLoadingGroups ? "Loading..." : (localAssigneeGroupId && localAssigneeGroupId !== "none" ? getGroupName(localAssigneeGroupId) : "Select Group")}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none" disabled>Select Group</SelectItem>
                              {groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <Switch id="internal" checked={isInternal} onCheckedChange={setIsInternal} />
                      <Label htmlFor="internal" className="text-sm cursor-pointer whitespace-nowrap">Internal Note</Label>
                    </div>
                    {canMakeChanges && (
                      <div className="flex items-center gap-2 border-l pl-4 dark:border-slate-800">
                        <Label className="text-xs text-slate-500 whitespace-nowrap">Status :</Label>
                        <Select 
                          value={localStatus || ticket.status} 
                          onValueChange={(newStatus) => {
                            if (newStatus === (localStatus || ticket.status)) return;
                            
                            // Warning POP UP to avoid unwanted Changes
                            const confirmMsg = `WARNING: Are you sure you want to change the ticket status from "${localStatus || ticket.status}" to "${newStatus}"?\n\nThis will apply immediately and affect SLA calculation.`;
                            askConfirmation(
                              confirmMsg,
                              () => {
                                if (newStatus === "Resolved") {
                                  // Show resolve ticket parameters form
                                  setIsClosing(true);
                                  setRcaSummary(defaultRca || "");
                                  setClosedAt(new Date().toISOString().substring(0, 16));
                                } else {
                                  const slaUpdates = getSlaUpdatesForStatus(newStatus);
                                  updateTicketMutation.mutate({
                                    status: newStatus as any,
                                    ...slaUpdates
                                  });
                                }
                              },
                              "Change Status"
                            );
                          }}
                        >
                          <SelectTrigger className="h-8 w-36 text-xs bg-white dark:bg-slate-900">
                            <SelectValue placeholder="Select Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Open">Open</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="On Hold">On Hold</SelectItem>
                            <SelectItem value="Resolved">Resolved</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    multiple 
                    onChange={(e) => {
                      if (e.target.files) {
                        const filesArray = Array.from(e.target.files as FileList);
                        const validFiles = filesArray.filter(file => {
                          if (file.size > 10 * 1024 * 1024) {
                            showAlert(`File ${file.name} exceeds the 10MB limit.`, "File Too Large");
                            return false;
                          }
                          return true;
                        });
                        setAttachments(prev => [...prev, ...validFiles]);
                      }
                      e.target.value = '';
                    }} 
                  />
                </div>
                
                {attachments.length > 0 && (
                  <div className="flex gap-2 flex-wrap mb-2">
                    {attachments.map((f, i) => (
                      <Badge key={i} variant="secondary" className="flex items-center gap-1">
                        {f.name}
                        <X size={14} className="cursor-pointer ml-1" onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))} />
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 items-end">
                  <Textarea 
                    placeholder={!canMakeChanges ? "You must be assigned to this ticket to reply." : isInternal ? "Type an internal note..." : "Type your reply here..."} 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className={`flex-1 min-h-[40px] resize-none ${isInternal ? 'bg-amber-50 dark:bg-amber-900/10 placeholder:text-amber-500' : ''}`}
                    rows={1}
                    disabled={!canMakeChanges}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (canMakeChanges) handleReplySubmit(e);
                      }
                    }}
                  />
                  <Button type="button" variant="ghost" size="icon" className="h-[40px] w-[40px] shrink-0 shrink-0 border border-slate-200 dark:border-slate-800" disabled={!canMakeChanges} onClick={() => fileInputRef.current?.click()}>
                    <Paperclip size={18} />
                  </Button>
                  <Button type="submit" disabled={!canMakeChanges || (!replyText.trim() && attachments.length === 0) || replyMutation.isPending} className={isInternal ? "bg-amber-600 hover:bg-amber-700 text-white shrink-0" : "bg-indigo-600 hover:bg-indigo-700 text-white shrink-0"}>
                    {isInternal ? "Add Note" : "Reply"}
                  </Button>
                </div>
              </form>
            )}

            {isClosing && (
              <form onSubmit={handleResolveSubmit} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-md border dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-sm">Resolve Ticket with RCA Parameters</h4>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsClosing(false)} className="h-8">
                    Cancel Resolution
                  </Button>
                </div>
                <div>
                  <Label>RCA Summary</Label>
                  <Select value={rcaSummary} onValueChange={setRcaSummary} required>
                    <SelectTrigger className="mt-1 bg-white dark:bg-slate-900">
                      <SelectValue placeholder="Select RCA" />
                    </SelectTrigger>
                    <SelectContent>
                      {rcaOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Resolution / Close Time</Label>
                  <Input 
                    type="datetime-local" 
                    value={closedAt} 
                    onChange={e => setClosedAt(e.target.value)} 
                    required 
                    className="mt-1 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white" disabled={!rcaSummary}>Confirm Resolve</Button>
                </div>
              </form>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>

    {selectedSession && (
      <Dialog open={isSessionDetailsOpen} onOpenChange={(open) => {
        setIsSessionDetailsOpen(open);
        if (!open) setIsEditingSession(false);
      }}>
        <DialogContent className={cn("max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800", isEditingSession ? "max-w-lg" : "max-w-md")}>
          <DialogHeader>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <span className={cn("w-2.5 h-2.5 rounded-full",
                  selectedSession.status === 'Cancelled' ? 'bg-red-500' :
                  selectedSession.status === 'Completed' ? 'bg-emerald-500' :
                  'bg-indigo-500'
                )} />
                <Badge variant="outline" className={cn("border-indigo-100/50 text-indigo-700 bg-indigo-50/10",
                  selectedSession.status === 'Cancelled' && "text-red-600 bg-red-50 border-red-100",
                  selectedSession.status === 'Completed' && "text-emerald-600 bg-emerald-50 border-emerald-100"
                )}>
                  {selectedSession.type} {selectedSession.status && `• ${selectedSession.status}`}
                </Badge>
              </div>
              {!isEditingSession && selectedSession.status !== 'Cancelled' && (
                <div className="flex gap-1.5">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-indigo-600" onClick={handleEditClick}>
                    <Edit2 size={14} />
                  </Button>
                </div>
              )}
            </div>
            <DialogTitle className={cn("text-xl font-extrabold text-slate-900 dark:text-white", 
              selectedSession.status === 'Cancelled' && "line-through opacity-60",
              (selectedSession.status !== 'Completed' && selectedSession.status !== 'Cancelled' && new Date(selectedSession.startDate) < new Date()) && "text-amber-600"
            )}>
              {isEditingSession ? `Edit: ${selectedSession.title}` : selectedSession.title}
            </DialogTitle>
          </DialogHeader>

          {isEditingSession ? (
            <form onSubmit={handleUpdateSessionSubmit} className="space-y-4 py-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label className="text-xs font-semibold">Session Title</Label>
                  <Input 
                    value={sessionTitle} 
                    onChange={e => setSessionTitle(e.target.value)} 
                    placeholder="E.g. Technical Review" 
                    className="bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-semibold">Session Type</Label>
                  <Select value={sessionType} onValueChange={setSessionType}>
                    <SelectTrigger className="bg-white dark:bg-slate-950">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Technical Session">Technical Session</SelectItem>
                      <SelectItem value="Client Meeting">Client Meeting</SelectItem>
                      <SelectItem value="Review Call">Review Call</SelectItem>
                      <SelectItem value="Onboarding">Onboarding</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-semibold">Location / Link</Label>
                  <Input 
                    value={sessionLocation} 
                    onChange={e => setSessionLocation(e.target.value)} 
                    placeholder="Zoom, Teams, Office..." 
                    className="bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-semibold">Start Time</Label>
                  <Input 
                    type="datetime-local" 
                    value={sessionStart} 
                    onChange={e => setSessionStart(e.target.value)} 
                    className="bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-semibold">End Time</Label>
                  <Input 
                    type="datetime-local" 
                    value={sessionEnd} 
                    onChange={e => setSessionEnd(e.target.value)} 
                    className="bg-white dark:bg-slate-950"
                  />
                </div>
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label className="text-xs font-semibold">Notes / Agenda</Label>
                  <Textarea 
                    value={sessionDesc} 
                    onChange={e => setSessionDesc(e.target.value)} 
                    placeholder="Topics to cover..." 
                    className="bg-white dark:bg-slate-950 min-h-[80px]"
                  />
                </div>
                <div className="grid gap-1.5 sm:col-span-2">
                    <Label className="text-xs font-semibold">Tag Colleagues</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between bg-white dark:bg-slate-950 text-xs font-normal h-10"
                        >
                          <div className="flex flex-wrap gap-1 truncate max-w-[400px]">
                            {taggedColleagues.length === 0 && "Select colleagues..."}
                            {taggedColleagues.map((id) => (
                              <Badge key={id} variant="secondary" className="text-[9px] h-5 px-1 font-medium bg-indigo-50 text-indigo-700 border-indigo-100">
                                {users.find(u => u.id === id)?.name || id}
                              </Badge>
                            ))}
                          </div>
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0 sm:w-[350px]" align="start">
                        <Command className="border-none">
                          <CommandInput placeholder="Search colleagues..." className="h-9 text-xs" />
                          <CommandList>
                            <CommandEmpty className="text-xs py-2 text-center">No colleague found.</CommandEmpty>
                            <CommandGroup>
                              {users.filter(u => u.id !== currentUserId).map((u) => (
                                <CommandItem
                                  key={u.id}
                                  value={u.name}
                                  onSelect={() => {
                                    if (taggedColleagues.includes(u.id)) {
                                      setTaggedColleagues(taggedColleagues.filter((id) => id !== u.id));
                                    } else {
                                      setTaggedColleagues([...taggedColleagues, u.id]);
                                    }
                                  }}
                                  className="text-xs"
                                >
                                  <div className="flex items-center gap-2 w-full">
                                    <div className={cn(
                                      "flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                      taggedColleagues.includes(u.id)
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
              <div className="flex justify-end gap-3 pt-3">
                <Button type="button" variant="ghost" onClick={() => setIsEditingSession(false)}>Cancel Edit</Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white" disabled={updateSessionMutation.isPending}>
                  {updateSessionMutation.isPending ? "Updating..." : "Save Changes"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 py-3 text-sm text-slate-600 dark:text-slate-400">
              <div className="bg-slate-50 dark:bg-slate-950/30 p-3 rounded-lg border dark:border-slate-800">
                <Label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Details / Description</Label>
                <p className="mt-1.5 text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {selectedSession.description || "No supplemental details provided."}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Date & Time</Label>
                  <p className="mt-1 text-slate-800 dark:text-slate-200 font-semibold">{formatFullSessionRange(selectedSession.startDate, selectedSession.endDate)}</p>
                </div>
                {selectedSession.location && (
                  <div>
                    <Label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Meeting Link / Location</Label>
                    <p className="mt-1">
                      <a href={selectedSession.location} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium break-all">
                        {selectedSession.location.startsWith('http') ? selectedSession.location : `Location: ${selectedSession.location}`}
                      </a>
                    </p>
                  </div>
                )}
              </div>

              {selectedSession.colleagueIds && selectedSession.colleagueIds.length > 0 && (
                <div>
                  <Label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Tagged Colleagues</Label>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedSession.colleagueIds.map((id: string) => (
                      <Badge key={id} variant="secondary" className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-[10px] font-medium">
                        {getUserName(id)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedSession.status !== 'Completed' && selectedSession.status !== 'Cancelled' && (
                <div className="flex gap-2 pt-4 border-t dark:border-slate-800">
                  <Button 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white gap-2" 
                    onClick={() => handleStatusUpdate('Completed')}
                    disabled={updateSessionMutation.isPending}
                  >
                    <CheckCircle size={16} /> Mark Completed
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50 gap-2" 
                    onClick={() => handleStatusUpdate('Cancelled')}
                    disabled={updateSessionMutation.isPending}
                  >
                    <XCircle size={16} /> Cancel Session
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    )}

    {confirmState && (
      <Dialog open={confirmState.open} onOpenChange={(isOpen) => !isOpen && setConfirmState(null)}>
        <DialogContent className="sm:max-w-[450px] p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
              ⚠️ {confirmState.title || "Confirm Action"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
            {confirmState.description}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmState(null)}
              className="hover:bg-slate-50 dark:hover:bg-slate-800 text-xs"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-4"
              onClick={confirmState.onConfirm}
            >
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )}

    {alertState && (
      <Dialog open={alertState.open} onOpenChange={(isOpen) => !isOpen && setAlertState(null)}>
        <DialogContent className="sm:max-w-[400px] p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
              ℹ️ {alertState.title || "Notification"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
            {alertState.description}
          </div>
          <div className="flex justify-end pt-2">
            <Button
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-5"
              onClick={() => setAlertState(null)}
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )}

    {previewImage && (
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden bg-black/95 border-none shadow-2xl">
          <DialogHeader className="absolute top-4 right-4 z-50 p-0 space-y-0">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-white hover:bg-white/20 rounded-full" 
              onClick={() => setPreviewImage(null)}
            >
              <X size={18} />
            </Button>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
            <div className="relative group w-full flex justify-center">
              {/* In a real app, this would be a link to the actual file storage / image service */}
              <div className="bg-slate-800 rounded-lg p-12 flex flex-col items-center border border-white/10">
                <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4">
                  <Eye size={32} className="text-indigo-400" />
                </div>
                <p className="text-white font-medium mb-1">Image Preview: {previewImage}</p>
                <p className="text-slate-400 text-xs mb-6">Direct CRM Photo View (Simulated)</p>
                
                {/* Mock image container */}
                <div className="w-full max-w-md aspect-video bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded border border-white/5 flex items-center justify-center italic text-slate-500 text-sm">
                   [ Image Rendering Area for {previewImage} ]
                </div>
              </div>

              <div className="absolute bottom-4 flex gap-4">
                <Button 
                  onClick={() => handleDownload(previewImage)}
                  className="bg-white text-black hover:bg-slate-200"
                >
                  <Download size={16} className="mr-2" /> Download Original
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )}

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
        <DialogContent className="max-w-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle>{alertState.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-sm text-slate-600 dark:text-slate-400">
            {alertState.description}
          </div>
          <div className="flex justify-end pt-2">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setAlertState(null)}>OK</Button>
          </div>
        </DialogContent>
      </Dialog>
    )}
    </>
  );
}
