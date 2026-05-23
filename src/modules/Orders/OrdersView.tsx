import React, { useState } from "react";
import {
  MoreVertical,
  Edit,
  Trash2,
  Plus,
  Search,
  Eye,
  MessageSquare,
  History,
  FileText,
  Send,
  User as UserIcon,
} from "lucide-react";
import { Order, Account, BrandingSettings, User, OrderComment, OrderHistoryEntry } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, getCurrencySymbol } from "@/lib/utils";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ApiService } from "@/services/apiService";

interface OrdersViewProps {
  orders: Order[];
  accounts: Account[];
  branding: BrandingSettings;
  currentUser?: User | null;
  onAddOrder: () => void;
  onEditOrder: (order: Order) => void;
  onUpdateOrder?: (order: Order) => void;
  onDeleteOrder: (order: Order) => void;
  users: User[];
  hasPermission?: (perm: string) => boolean;
}

export function OrdersView({
  orders,
  accounts,
  branding,
  currentUser,
  onAddOrder,
  onEditOrder,
  onUpdateOrder,
  onDeleteOrder,
  users = [],
  hasPermission,
}: OrdersViewProps) {
  const checkPerm = (perm: string): boolean => {
    if (currentUser?.role === "Admin") return true;
    if (hasPermission) return hasPermission(perm);
    return true; // Fallback
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [activeTab, setActiveTab] = useState("details");

  React.useEffect(() => {
    if (selectedOrder) {
      const updated = orders.find(o => o.id === selectedOrder.id);
      if (updated) {
        setSelectedOrder(updated);
      }
    }
  }, [orders, selectedOrder?.id]);

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !selectedOrder) return;

    const newComment: OrderComment = {
      id: `comm_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      message: newCommentText.trim(),
      createdAt: new Date().toISOString()
    };

    const newHistory: OrderHistoryEntry = {
      id: `hist_${Date.now()}`,
      userName: currentUser?.name || "System User",
      userEmail: currentUser?.email || "system@base.com",
      timestamp: new Date().toISOString(),
      action: "Comment Added",
      details: `Added new comment: "${newCommentText.trim().substring(0, 40)}${newCommentText.trim().length > 40 ? "..." : ""}"`
    };

    const updatedOrder: Order = {
      ...selectedOrder,
      comments: [...(selectedOrder.comments || []), newComment],
      history: [...(selectedOrder.history || []), newHistory]
    };

    try {
      await ApiService.post("orders", updatedOrder);
      setSelectedOrder(updatedOrder);
      setNewCommentText("");
      if (onUpdateOrder) {
        onUpdateOrder(updatedOrder);
      }
    } catch (e) {
      console.error("Error adding comment:", e);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const account = accounts.find((a) => a.id === order.accountId);
    const searchStr = searchQuery.toLowerCase();
    return (
      order.id.toLowerCase().includes(searchStr) ||
      (account?.name || "").toLowerCase().includes(searchStr) ||
      order.services.some((s) => s.toLowerCase().includes(searchStr))
    );
  });

  const getAccountName = (accountId: string) => {
    return accounts.find((a) => a.id === accountId)?.name || "Unknown Account";
  };

  const getAccountStatus = (accountId: string) => {
    return accounts.find((a) => a.id === accountId)?.status || "N/A";
  };

  const getOrderStatus = (renewalDateStr?: string) => {
    if (!renewalDateStr) return "Active";
    const renewalDate = new Date(renewalDateStr);
    if (isNaN(renewalDate.getTime())) return "Active";
    
    // Set hours to 0 to compare purely by date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const renewalDateOnly = new Date(renewalDate);
    renewalDateOnly.setHours(0, 0, 0, 0);

    if (renewalDateOnly < today) {
      return "Overdue";
    }

    const diffTime = renewalDateOnly.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays <= 30) {
      return "Upcoming Renewal";
    }

    return "Active";
  };

  const currencySymbol = getCurrencySymbol(branding?.defaultCurrency || "GBP", branding?.currencySymbol);

  const handleRowClick = (order: Order) => {
    setSelectedOrder(order);
    setIsViewDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-4 w-full max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              placeholder="Search orders by ID, account or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 w-full"
            />
          </div>
        </div>
        {checkPerm("pipeline:create") && (
          <Button onClick={onAddOrder} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus size={18} className="mr-2" /> Add Order
          </Button>
        )}
      </div>

      <Card className="border-none shadow-sm dark:bg-slate-900/50">
         <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent dark:border-slate-800">
              <TableHead className="w-[150px]">Order ID</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Account Status</TableHead>
              <TableHead>Services</TableHead>
              <TableHead>Amount ({currencySymbol})</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Renewal Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-slate-500">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => (
                <TableRow 
                  key={order.id} 
                  className="cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
                  onClick={() => handleRowClick(order)}
                >
                  <TableCell className="font-mono text-xs font-medium text-slate-600 dark:text-slate-400">
                    {order.id}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {getAccountName(order.accountId)}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={cn(
                        "border-none hover:opacity-80 transition-all px-3 py-1 text-xs font-semibold rounded-full",
                        ["Active"].includes(getAccountStatus(order.accountId))
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                          : ["Suspended"].includes(getAccountStatus(order.accountId))
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            : ["Transfer Away", "Expired"].includes(getAccountStatus(order.accountId))
                              ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                              : "bg-slate-50 text-slate-700 dark:bg-slate-500/10 dark:text-slate-450",
                      )}
                    >
                      {getAccountStatus(order.accountId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {order.services.map((s) => (
                        <Badge key={s} variant="outline" className="text-[10px] px-1.5 py-0 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 capitalize">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-bold">
                    {currencySymbol}{order.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const status = getOrderStatus(order.renewalDate);
                      return (
                        <Badge 
                          className={cn(
                            "border-none hover:opacity-80 transition-all px-3 py-1 text-xs font-semibold rounded-full",
                            status === "Active"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : status === "Upcoming Renewal"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                                : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                          )}
                        >
                          {status}
                        </Badge>
                      );
                    })()}
                  </TableCell>
                  <TableCell>
                    {order.renewalDate ? format(new Date(order.renewalDate), "MMM dd, yyyy") : "N/A"}
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-slate-500 hover:text-indigo-600"
                        onClick={() => handleRowClick(order)}
                      >
                        <Eye size={16} />
                      </Button>
                      {(checkPerm("pipeline:edit") || checkPerm("pipeline:delete")) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            {checkPerm("pipeline:edit") && (
                              <DropdownMenuItem onClick={() => onEditOrder(order)} className="cursor-pointer">
                                <Edit size={14} className="mr-2" /> Edit
                              </DropdownMenuItem>
                            )}
                            {checkPerm("pipeline:delete") && (
                              <DropdownMenuItem 
                                onClick={() => onDeleteOrder(order)} 
                                className="cursor-pointer text-red-600 focus:text-red-600"
                              >
                                <Trash2 size={14} className="mr-2" /> Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader className="pb-2 border-b dark:border-slate-800">
            <DialogTitle className="flex items-center gap-2">
              <span>View Order</span>
              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded">
                #{selectedOrder?.id}
              </span>
            </DialogTitle>
            <DialogDescription>
              View specs, message threads, and change histories for this client order.
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden my-2">
              <TabsList className="grid grid-cols-2 w-full bg-slate-100 dark:bg-slate-800/60 p-1 rounded-lg">
                <TabsTrigger value="details" className="flex items-center gap-1.5 text-xs">
                  <FileText size={14} /> Details
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-1.5 text-xs">
                  <History size={14} /> Log ({selectedOrder.history?.length || 0})
                </TabsTrigger>
              </TabsList>
              
              <div className="flex-1 overflow-y-auto py-4 min-h-[320px] max-h-[450px]">
                {/* Details Tab */}
                <TabsContent value="details" className="space-y-4 mt-0 focus-visible:ring-0">
                  <div className="grid grid-cols-3 gap-4 border-b pb-4 dark:border-slate-800">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                      <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border-none font-semibold">
                        Completed & Active
                      </Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Order Type</p>
                      <Badge className={cn(
                        "font-semibold border-none w-full text-center",
                        selectedOrder.orderType === "New Order" ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300" : "bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300"
                      )}>
                        {selectedOrder.orderType}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sales Person</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate mt-1">
                        {users.find(u => u.id === selectedOrder.salesPersonId)?.name || "Not assigned"}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Client Account</p>
                    <p className="font-semibold text-base text-slate-900 dark:text-slate-100">
                      {getAccountName(selectedOrder.accountId)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Booking Date</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {format(new Date(selectedOrder.orderDate), "MMMM dd, yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Renewal Date</p>
                      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        {selectedOrder.renewalDate ? format(new Date(selectedOrder.renewalDate), "MMMM dd, yyyy") : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contract Value</p>
                    <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-sans">
                      {currencySymbol}{selectedOrder.orderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tagged Services & Assets</p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {selectedOrder.services.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No services tagged</span>
                      ) : (
                        selectedOrder.services.map(s => (
                          <Badge key={s} variant="secondary" className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none capitalize text-xs">
                            {s}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>

                  {selectedOrder.comment && (
                    <div className="border-t dark:border-slate-800 pt-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Original Description</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-900/40 border dark:border-slate-800 rounded p-2.5">
                        "{selectedOrder.comment}"
                      </p>
                    </div>
                  )}

                  <div className="border-t dark:border-slate-800 pt-4 mt-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Conversation</p>
                    <div className="space-y-2.5">
                      {(!selectedOrder.comments || selectedOrder.comments.length === 0) ? (
                        <div className="text-slate-400 text-xs italic">No comments yet.</div>
                      ) : (
                        selectedOrder.comments.map((comm) => {
                          const isMe = comm.userEmail === currentUser?.email;
                          return (
                            <div
                              key={comm.id || comm.createdAt}
                              className={cn(
                                "flex flex-col gap-1 max-w-[85%] rounded-lg p-2.5 text-xs shadow-sm border",
                                isMe
                                  ? "ml-auto bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 text-slate-900 dark:text-slate-100"
                                  : "mr-auto bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                              )}
                            >
                              <div className="flex items-center justify-between gap-4 text-[9px] font-semibold text-slate-400 uppercase tracking-tight pb-0.5 border-b dark:border-slate-800/40">
                                <span className={cn(isMe ? "text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400 font-extrabold")}>
                                  {comm.userName}
                                </span>
                                <span>
                                  {(() => {
                                    try {
                                      const d = new Date(comm.createdAt);
                                      if (isNaN(d.getTime())) return comm.createdAt;
                                      return format(d, "MMM dd, hh:mm a");
                                    } catch {
                                      return comm.createdAt;
                                    }
                                  })()}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap mt-1 text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                                {comm.message}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {isAddingComment && (
                      <div className="flex gap-2 items-end pt-3 mt-3 border-t border-dashed dark:border-slate-800">
                        <div className="flex-1">
                          <Textarea
                            placeholder="Type a group message or comment..."
                            rows={2}
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            className="bg-white dark:bg-slate-950 resize-none text-xs leading-normal"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAddComment();
                              }
                            }}
                          />
                        </div>
                        <Button 
                          onClick={handleAddComment} 
                          className="bg-indigo-600 hover:bg-indigo-700 h-9 px-3 w-9 shadow select-none flex items-center justify-center rounded"
                          disabled={!newCommentText.trim()}
                          title="Send comment"
                        >
                          <Send size={14} className="text-white" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 text-[10px] text-slate-400 italic">
                    Recorded stamp: {new Date(selectedOrder.createdAt).toLocaleString()}
                  </div>
                </TabsContent>

                {/* Audit log (History) Tab */}
                <TabsContent value="history" className="space-y-3 mt-0 focus-visible:ring-0">
                  <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                    {(!selectedOrder.history || selectedOrder.history.length === 0) ? (
                      <div className="text-center py-10 text-slate-400 text-xs italic">
                        No change log items found for this order.
                      </div>
                    ) : (
                      <div className="relative border-l-2 border-slate-200 dark:border-slate-800 pl-4 ml-2.5 space-y-4 py-1">
                        {selectedOrder.history.slice().reverse().map((entry) => (
                          <div key={entry.id || entry.timestamp} className="relative">
                            {/* Dot */}
                            <span className="absolute -left-[23px] top-1 flex h-2 w-2 items-center justify-center rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-950" />
                            
                            <div className="bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded p-2.5 text-xs shadow-inner">
                              <div className="flex items-center justify-between gap-2 pb-1 border-b dark:border-slate-800 mb-1.5">
                                <Badge variant="outline" className="px-1.5 py-0 h-4 uppercase text-[9px] bg-slate-100 dark:bg-indigo-950/20 text-slate-600 dark:text-indigo-400 border-none rounded">
                                  {entry.action}
                                </Badge>
                                <span className="text-[9px] text-slate-400 font-medium">
                                  {format(new Date(entry.timestamp), "MMM dd, yyyy @ hh:mm a")}
                                </span>
                              </div>
                              
                              <p className="text-slate-700 dark:text-slate-300 font-semibold capitalize-first">
                                {entry.details}
                              </p>
                              
                              <div className="flex items-center gap-1 text-[9px] text-slate-400/80 font-medium mt-1.5 pt-1.5 border-t border-dashed dark:border-slate-800/40">
                                <UserIcon size={9} />
                                <span>Actor: {entry.userName} ({entry.userEmail})</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          )}

          <DialogFooter className="flex justify-between items-center sm:justify-between border-t pt-2 dark:border-slate-800 w-full mt-2">
            {checkPerm("pipeline:comments:manage") ? (
              <Button variant="ghost" size="sm" onClick={() => setIsAddingComment(!isAddingComment)} className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950 -ml-2">
                <MessageSquare size={14} /> {isAddingComment ? "Cancel Comment" : "Add Comment"}
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { setIsViewDialogOpen(false); setActiveTab("details"); }}>
                Close
              </Button>
              {checkPerm("pipeline:edit") && (
                <Button 
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700"
                  onClick={() => {
                    setIsViewDialogOpen(false);
                    onEditOrder(selectedOrder!);
                  }}
                >
                  Edit Order
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
