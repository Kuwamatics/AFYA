import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Users, Shield, CheckCircle, XCircle, Clock, DollarSign, TrendingUp,
  Loader2, Eye, Calendar, FileText, AlertCircle, RefreshCw, Trash2,
  ArrowUpRight, ArrowDownLeft, BarChart3, PieChart as PieChartIcon
} from "lucide-react";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, Mail, MessageCircle, Package, MapPin, TrendingUp as TrendingUpIcon } from "lucide-react";


// ─── Admin Notification Settings Component ─────────────────────────────────
function AdminNotificationSettings() {
  const { data: prefs, isLoading } = trpc.notificationService.getNotificationPreferences.useQuery();
  const utils = trpc.useUtils();
  const updatePrefs = trpc.notificationService.updateNotificationPreferences.useMutation({
    onSuccess: () => {
      utils.notificationService.getNotificationPreferences.invalidate();
      toast.success("Notification settings updated");
    },
    onError: (e) => toast.error(e.message),
  });

  const sendCustom = trpc.notificationService.sendCustomNotification.useMutation({
    onSuccess: () => toast.success("Custom notification sent"),
    onError: (e) => toast.error(e.message),
  });

  const [customTarget, setCustomTarget] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [customChannels, setCustomChannels] = useState<string[]>(["email"]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleToggle = (key: string, value: boolean) => {
    updatePrefs.mutate({ [key]: value });
  };

  const handleSendCustom = () => {
    if (!customTarget || !customSubject || !customBody) {
      toast.error("Please fill in all fields");
      return;
    }
    sendCustom.mutate({
      targetUserId: parseInt(customTarget),
      subject: customSubject,
      body: customBody,
      channels: customChannels as ("email" | "whatsapp")[],
    });
    setCustomSubject("");
    setCustomBody("");
    setCustomTarget("");
  };

  return (
    <div className="space-y-6">
      {/* Channel Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notification Channels
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-blue-500" />
              <div>
                <Label className="font-medium">Email Notifications</Label>
                <p className="text-xs text-muted-foreground">Send notifications via SMTP email</p>
              </div>
            </div>
            <Switch
              checked={prefs?.emailEnabled ?? true}
              onCheckedChange={(v) => handleToggle("emailEnabled", v)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-4 h-4 text-green-500" />
              <div>
                <Label className="font-medium">WhatsApp Notifications</Label>
                <p className="text-xs text-muted-foreground">Send notifications via Twilio WhatsApp</p>
              </div>
            </div>
            <Switch
              checked={prefs?.whatsappEnabled ?? false}
              onCheckedChange={(v) => handleToggle("whatsappEnabled", v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Event Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Event Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { key: "appointmentBooked", label: "Appointment Booked", desc: "When a new appointment is booked" },
            { key: "appointmentCancelled", label: "Appointment Cancelled", desc: "When an appointment is cancelled" },
            { key: "appointmentReminder", label: "Appointment Reminders", desc: "24h before appointments" },
            { key: "paymentReceived", label: "Payment Received", desc: "When a payment is confirmed" },
            { key: "paymentFailed", label: "Payment Failed", desc: "When a payment fails" },
            { key: "accountUpdates", label: "Account Updates", desc: "Account blocks, approvals, etc." },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <div>
                <Label className="font-medium">{item.label}</Label>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                checked={(prefs as any)?.[item.key] ?? true}
                onCheckedChange={(v) => handleToggle(item.key, v)}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Send Custom Notification */}
      <Card>
        <CardHeader>
          <CardTitle>Send Custom Notification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Target User ID</Label>
            <Input
              placeholder="Enter user ID"
              value={customTarget}
              onChange={(e) => setCustomTarget(e.target.value)}
            />
          </div>
          <div>
            <Label>Subject</Label>
            <Input
              placeholder="Notification subject"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
            />
          </div>
          <div>
            <Label>Message Body</Label>
            <Textarea
              placeholder="Notification message..."
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
              rows={4}
            />
          </div>
          <div className="flex items-center gap-4">
            <Label className="text-sm">Channels:</Label>
            <label className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={customChannels.includes("email")}
                onChange={(e) => {
                  if (e.target.checked) setCustomChannels([...customChannels, "email"]);
                  else setCustomChannels(customChannels.filter((c) => c !== "email"));
                }}
              />
              Email
            </label>
            <label className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={customChannels.includes("whatsapp")}
                onChange={(e) => {
                  if (e.target.checked) setCustomChannels([...customChannels, "whatsapp"]);
                  else setCustomChannels(customChannels.filter((c) => c !== "whatsapp"));
                }}
              />
              WhatsApp
            </label>
          </div>
          <Button onClick={handleSendCustom} disabled={sendCustom.isPending}>
            {sendCustom.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Send Notification
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Safe date formatter that handles invalid dates
const safeFormatDate = (dateValue: any, formatStr: string) => {
  try {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "N/A";
    return format(date, formatStr);
  } catch (e) {
    return "N/A";
  }
};

export default function AdminDashboard() {
  const { isAuthenticated, user } = useAuth();
  const utils = trpc.useUtils();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "completed" | "failed" | "refunded">("completed");
  
  // Search and filter states
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "patient" | "provider">("all");
  const [appointmentSearchQuery, setAppointmentSearchQuery] = useState("");
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState<"all" | "pending" | "completed" | "cancelled">("all");

  useEffect(() => {
    const stored = localStorage.getItem("adminUser");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setAdminUser(parsed);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("x-admin-session", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Failed to parse admin user", e);
      }
    }
  }, []);

  const isAdmin = (isAuthenticated && user?.role === "admin") || !!adminUser;

  // Queries
  const { data: stats } = trpc.admin.stats.useQuery(undefined, { enabled: isAdmin });
  const { data: allPsychiatrists, isLoading: psychiatristsLoading } = trpc.admin.allPsychiatrists.useQuery(undefined, { enabled: isAdmin });
  const { data: allUsers, isLoading: usersLoading } = trpc.admin.allUsers.useQuery(undefined, { enabled: isAdmin });
  const { data: allAppointments, isLoading: appointmentsLoading } = trpc.admin.allAppointments.useQuery(undefined, { enabled: isAdmin });
  const { data: allPayments, isLoading: paymentsLoading } = trpc.admin.getAllPayments.useQuery(undefined, { enabled: isAdmin });
  const { data: paymentStats } = trpc.admin.getPaymentStats.useQuery(undefined, { enabled: isAdmin });
  const { data: comprehensiveAnalytics } = trpc.admin.getComprehensiveAnalytics.useQuery(undefined, { enabled: isAdmin });
  const { data: revenueByMethod } = trpc.admin.getRevenueByPaymentMethod.useQuery(undefined, { enabled: isAdmin });
  const { data: monthlyRevenue } = trpc.admin.getMonthlyRevenue.useQuery(undefined, { enabled: isAdmin });

  // Mutations
  const approveMutation = trpc.admin.approvePsychiatrist.useMutation({
    onSuccess: () => {
      toast.success("Psychiatrist approved!");
      utils.admin.allPsychiatrists.invalidate();
      utils.admin.stats.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = trpc.admin.rejectPsychiatrist.useMutation({
    onSuccess: () => {
      toast.success("Psychiatrist rejected.");
      utils.admin.allPsychiatrists.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const updatePaymentStatusMutation = trpc.admin.updatePaymentStatus.useMutation({
    onSuccess: () => {
      toast.success("Payment status updated.");
      utils.admin.getAllPayments.invalidate();
      utils.admin.getPaymentStats.invalidate();
      setSelectedPaymentId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const refundPaymentMutation = trpc.admin.refundPayment.useMutation({
    onSuccess: () => {
      toast.success("Payment refunded.");
      utils.admin.getAllPayments.invalidate();
      utils.admin.getPaymentStats.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const cancelAppointmentMutation = trpc.admin.cancelAppointment.useMutation({
    onSuccess: () => {
      toast.success("Appointment cancelled.");
      utils.admin.allAppointments.invalidate();
      utils.admin.stats.invalidate();
      setSelectedAppointmentId(null);
      setCancellationReason("");
    },
    onError: (e) => toast.error(e.message),
  });

  const rescheduleAppointmentMutation = trpc.admin.rescheduleAppointment.useMutation({
    onSuccess: () => {
      toast.success("Appointment rescheduled.");
      utils.admin.allAppointments.invalidate();
      setSelectedAppointmentId(null);
      setRescheduleDate("");
    },
    onError: (e) => toast.error(e.message),
  });

  const suspendMutation = trpc.admin.suspend.useMutation({
    onSuccess: () => {
      toast.success("User suspended.");
      utils.admin.allUsers.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const blockPatientMutation = trpc.admin.blockPatient.useMutation({
    onSuccess: (data) => {
      toast.success(data.message || "Patient blocked.");
      setCancellationReason("");
      utils.admin.allUsers.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const unblockPatientMutation = trpc.admin.unblockPatient.useMutation({
    onSuccess: (data) => {
      toast.success(data.message || "Patient unblocked.");
      utils.admin.allUsers.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Admin Access Required</h2>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const pendingPsychiatrists = allPsychiatrists?.filter((p: any) => p.psychiatrist.approvalStatus === "pending") || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground text-sm">Manage the AFYA platform</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => utils.admin.stats.refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Recent Activity Widget */}
        <Card className="mb-8 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Recent User Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {allUsers?.slice(0, 5).map((user: any) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.role}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {user.role === 'admin' ? 'Admin' : user.role === 'provider' ? 'Provider' : 'Patient'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Users", value: comprehensiveAnalytics?.users.total ?? 0, icon: Users, color: "text-blue-600" },
            { label: "Total Patients", value: comprehensiveAnalytics?.users.patients ?? 0, icon: Users, color: "text-emerald-600" },
            { label: "Total Providers", value: comprehensiveAnalytics?.users.providers ?? 0, icon: CheckCircle, color: "text-purple-600" },
            { label: "Total Revenue", value: `KES ${(paymentStats?.totalRevenue ?? 0).toLocaleString()}`, icon: DollarSign, color: "text-green-600" },
            { label: "Pending Approvals", value: pendingPsychiatrists.length, icon: Clock, color: "text-amber-600" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 grid w-full grid-cols-7">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="providers">Providers</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Provider Approvals</CardTitle>
              </CardHeader>
              <CardContent>
                {psychiatristsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : pendingPsychiatrists.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">No pending applications</div>
                ) : (
                  <div className="space-y-4">
                    {pendingPsychiatrists.slice(0, 5).map(({ psychiatrist, user: psUser }: any) => (
                      <div key={psychiatrist.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-semibold">{psUser.name}</p>
                          <p className="text-sm text-muted-foreground">{psUser.email}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => approveMutation.mutate({ psychiatristId: psychiatrist.id })}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => rejectMutation.mutate({ psychiatristId: psychiatrist.id, note: "Does not meet requirements" })}>
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Appointments</CardTitle>
              </CardHeader>
              <CardContent>
                {appointmentsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : (
                  <div className="space-y-2">
                    {allAppointments?.slice(0, 5).map((apt: any) => (
                      <div key={apt.id} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{safeFormatDate(apt.scheduledAt, "MMM d, yyyy h:mm a")}</p>
                          <p className="text-xs text-muted-foreground">Status: {apt.status}</p>
                        </div>
                        <Badge variant={apt.status === "completed" ? "default" : "secondary"}>{apt.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Payment Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {paymentsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Patient</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allPayments?.map((payment: any) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-medium">{payment.patientName}</TableCell>
                            <TableCell>KES {Number(payment.amountKes).toLocaleString()}</TableCell>
                            <TableCell>{payment.paymentMethod || "N/A"}</TableCell>
                            <TableCell>
                              <Badge variant={payment.status === "completed" ? "default" : payment.status === "pending" ? "secondary" : "destructive"}>
                                {payment.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{safeFormatDate(payment.createdAt, "MMM d, yyyy")}</TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" onClick={() => setSelectedPaymentId(payment.id)}>
                                    Manage
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Manage Payment</DialogTitle>
                                    <DialogDescription>Update payment status or refund</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <label className="text-sm font-medium">Payment Status</label>
                                      <Select value={paymentStatus} onValueChange={(val: any) => setPaymentStatus(val)}>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="pending">Pending</SelectItem>
                                          <SelectItem value="completed">Completed</SelectItem>
                                          <SelectItem value="failed">Failed</SelectItem>
                                          <SelectItem value="refunded">Refunded</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex gap-2">
                                      <Button onClick={() => updatePaymentStatusMutation.mutate({ paymentId: payment.id, status: paymentStatus })}>
                                        Update Status
                                      </Button>
                                      <Button variant="destructive" onClick={() => refundPaymentMutation.mutate({ paymentId: payment.id })}>
                                        Refund
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Appointment Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search and Filter */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Search Appointments</label>
                    <Input
                      placeholder="Search by date or patient..."
                      value={appointmentSearchQuery}
                      onChange={(e) => setAppointmentSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Filter by Status</label>
                    <Select value={appointmentStatusFilter} onValueChange={(v: any) => setAppointmentStatusFilter(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAppointmentSearchQuery("");
                        setAppointmentStatusFilter("all");
                      }}
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>

                {appointmentsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date & Time</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allAppointments
                          ?.filter((apt: any) => {
                            const matchesSearch =
                              !appointmentSearchQuery ||
                              safeFormatDate(apt.scheduledAt, "MMM d, yyyy").toLowerCase().includes(appointmentSearchQuery.toLowerCase());
                            const matchesStatus =
                              appointmentStatusFilter === "all" || apt.status === appointmentStatusFilter;
                            return matchesSearch && matchesStatus;
                          })
                          .map((apt: any) => (
                          <TableRow key={apt.id}>
                            <TableCell>{safeFormatDate(apt.scheduledAt, "MMM d, yyyy h:mm a")}</TableCell>
                            <TableCell>{apt.durationMinutes}min</TableCell>
                            <TableCell>
                              <Badge variant={apt.status === "completed" ? "default" : "secondary"}>{apt.status}</Badge>
                            </TableCell>
                            <TableCell>{apt.visitMode || "N/A"}</TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" onClick={() => setSelectedAppointmentId(apt.id)}>
                                    Manage
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Manage Appointment</DialogTitle>
                                    <DialogDescription>Cancel or reschedule this appointment</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <label className="text-sm font-medium">Cancellation Reason (optional)</label>
                                      <Textarea
                                        value={cancellationReason}
                                        onChange={(e) => setCancellationReason(e.target.value)}
                                        placeholder="Enter reason for cancellation..."
                                      />
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Reschedule to (optional)</label>
                                      <Input
                                        type="datetime-local"
                                        value={rescheduleDate}
                                        onChange={(e) => setRescheduleDate(e.target.value)}
                                      />
                                    </div>
                                    <div className="flex gap-2">
                                      <Button variant="destructive" onClick={() => cancelAppointmentMutation.mutate({ appointmentId: apt.id, reason: cancellationReason })}>
                                        Cancel Appointment
                                      </Button>
                                      {rescheduleDate && (
                                        <Button onClick={() => rescheduleAppointmentMutation.mutate({ appointmentId: apt.id, newDate: rescheduleDate ? new Date(rescheduleDate) : new Date() })}>
                                          Reschedule
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Provider Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                {psychiatristsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Session Fee</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allPsychiatrists?.map(({ psychiatrist, user: psUser }: any) => (
                          <TableRow key={psychiatrist.id}>
                            <TableCell className="font-medium">{psUser.name}</TableCell>
                            <TableCell>{psychiatrist.providerType || "Psychiatrist"}</TableCell>
                            <TableCell>
                              <Badge variant={psychiatrist.approvalStatus === "approved" ? "default" : psychiatrist.approvalStatus === "pending" ? "secondary" : "destructive"}>
                                {psychiatrist.approvalStatus}
                              </Badge>
                            </TableCell>
                            <TableCell>KES {Number(psychiatrist.sessionFeeKes).toLocaleString()}</TableCell>
                            <TableCell>
                              <Link href={`/admin/provider/${psychiatrist.id}`}>
                                <Button size="sm" variant="outline">
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  User Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allUsers
                          ?.filter((user: any) => {
                            const matchesSearch =
                              !userSearchQuery ||
                              user.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                              user.email?.toLowerCase().includes(userSearchQuery.toLowerCase());
                            const matchesRole =
                              userRoleFilter === "all" || user.role === userRoleFilter;
                            return matchesSearch && matchesRole;
                          })
                          .map((user: any) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.name || "N/A"}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role}</Badge>
                            </TableCell>
                            <TableCell>{safeFormatDate(user.createdAt, "MMM d, yyyy")}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Link href={`/admin/user/${user.id}`}>
                                  <Button size="sm" variant="outline">
                                    <Eye className="w-4 h-4 mr-1" />
                                    View
                                  </Button>
                                </Link>
                                {user.role === "user" && (
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="destructive">
                                        Block
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Block Patient</DialogTitle>
                                        <DialogDescription>
                                          Block {user.name || user.email} from using the platform
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <label className="text-sm font-medium">Reason for blocking</label>
                                          <Input
                                            placeholder="e.g., Lack of payment"
                                            value={cancellationReason}
                                            onChange={(e) => setCancellationReason(e.target.value)}
                                            className="mt-2"
                                          />
                                        </div>
                                        <Button
                                          onClick={async () => {
                                            try {
                                              blockPatientMutation.mutate({
                                                userId: user.id,
                                                reason: cancellationReason || "Payment issue",
                                              });
                                            } catch (error: any) {
                                              toast.error(error.message);
                                            }
                                          }}
                                          className="w-full"
                                          variant="destructive"
                                        >
                                          Confirm Block
                                        </Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pharmacies Tab */}
          <TabsContent value="pharmacies" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Pharmacy Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <Button asChild className="justify-start">
                    <a href="/admin/pharmacy-import">
                      <Upload className="w-4 h-4 mr-2" />
                      Import Pharmacies
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="justify-start">
                    <a href="/find-pharmacies">
                      <MapPin className="w-4 h-4 mr-2" />
                      View All Pharmacies
                    </a>
                  </Button>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Pharmacy Features:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>✓ CSV import and bulk management</li>
                    <li>✓ Location-based search and filtering</li>
                    <li>✓ Pharmacy verification workflow</li>
                    <li>✓ Inventory management</li>
                    <li>✓ Prescription tracking</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Clinics Tab */}
          <TabsContent value="clinics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Clinic Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <Button asChild className="justify-start">
                    <a href="/clinics">
                      <Users className="w-4 h-4 mr-2" />
                      View All Clinics
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="justify-start">
                    <a href="/your-clinic">
                      <Settings className="w-4 h-4 mr-2" />
                      Clinic Settings
                    </a>
                  </Button>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Clinic Features:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>✓ Clinic registration and verification</li>
                    <li>✓ Staff management</li>
                    <li>✓ Service management</li>
                    <li>✓ Appointment scheduling</li>
                    <li>✓ Reviews and ratings</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Blog Tab */}
          <TabsContent value="blog" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Blog Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <Button asChild className="justify-start">
                    <a href="/admin/blog">
                      <FileText className="w-4 h-4 mr-2" />
                      Manage Posts
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="justify-start">
                    <a href="/blog">
                      <Eye className="w-4 h-4 mr-2" />
                      View Blog
                    </a>
                  </Button>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Blog Features:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>✓ Create and publish posts</li>
                    <li>✓ Category and tag management</li>
                    <li>✓ Comment moderation</li>
                    <li>✓ View tracking and analytics</li>
                    <li>✓ SEO optimization</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <AdminNotificationSettings />
          </TabsContent>

          {/* Analytics Tab */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{comprehensiveAnalytics?.appointments.total ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-emerald-600 font-medium">{comprehensiveAnalytics?.appointments.completed ?? 0}</span> completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">KES {(comprehensiveAnalytics?.payments.totalRevenue ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Avg: KES {(comprehensiveAnalytics?.payments.averageTransactionValue ?? 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Approved Providers</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{comprehensiveAnalytics?.providers.approved ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-amber-600 font-medium">{comprehensiveAnalytics?.providers.pending ?? 0}</span> pending
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{comprehensiveAnalytics?.users.total ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-blue-600 font-medium">{comprehensiveAnalytics?.users.patients ?? 0}</span> patients
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Appointment Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      { name: "Completed", value: comprehensiveAnalytics?.appointments.completed ?? 0 },
                      { name: "Pending", value: comprehensiveAnalytics?.appointments.pending ?? 0 },
                      { name: "Cancelled", value: comprehensiveAnalytics?.appointments.cancelled ?? 0 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="w-5 h-5" />
                    Payment Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Completed", value: paymentStats?.completed ?? 0 },
                          { name: "Pending", value: paymentStats?.pending ?? 0 },
                          { name: "Failed", value: paymentStats?.failed ?? 0 },
                          { name: "Refunded", value: paymentStats?.refunded ?? 0 },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#f59e0b" />
                        <Cell fill="#ef4444" />
                        <Cell fill="#6366f1" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Monthly Revenue Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={monthlyRevenue || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `KES ${value.toLocaleString()}`} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: "#10b981", r: 5 }}
                      activeDot={{ r: 7 }}
                      name="Revenue (KES)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
        </Tabs>
      </div>
    </div>
  );
}
