import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { safeFormatDate } from "@/lib/dateUtils";
import {
  Calendar, Clock, Video, Star, Bell, CheckCircle,
  XCircle, Loader2, ExternalLink, MessageSquare, CreditCard, ClipboardList, Sparkles
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import ReviewModal from "@/components/ReviewModal";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending Payment", color: "bg-amber-100 text-amber-800" },
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800" },
  completed: { label: "Completed", color: "bg-blue-100 text-blue-800" },
  no_show: { label: "No Show", color: "bg-gray-100 text-gray-800" },
};

export default function PatientDashboard() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();
  const [reviewApptId, setReviewApptId] = useState<number | null>(null);
  const [reviewPsychId, setReviewPsychId] = useState<number | null>(null);

  const { data: appointments, isLoading, refetch } = trpc.appointment.myAppointments.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: notifications } = trpc.user.notifications.useQuery(undefined, { enabled: isAuthenticated });
  const { data: payments } = trpc.payment.myPayments.useQuery(undefined, { enabled: isAuthenticated });

  const cancelMutation = trpc.appointment.cancel.useMutation({
    onSuccess: () => { toast.success("Appointment cancelled."); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const markReadMutation = trpc.user.markAllNotificationsRead.useMutation({
    onSuccess: () => refetch(),
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In to View Dashboard</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  const now = new Date();
  const upcoming = appointments?.filter((a) =>
    new Date(a.appointment.scheduledAt) >= now && !["cancelled", "completed"].includes(a.appointment.status)
  ) ?? [];
  const past = appointments?.filter((a) =>
    new Date(a.appointment.scheduledAt) < now || ["cancelled", "completed"].includes(a.appointment.status)
  ) ?? [];

  const unreadNotifications = notifications?.filter((n) => !n.isRead) ?? [];
  const { data: intakeData } = trpc.intake.get.useQuery(undefined, { enabled: isAuthenticated });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Welcome back, {user?.name?.split(" ")[0]}!</h1>
            <p className="text-muted-foreground">Manage your appointments and mental health journey.</p>
          </div>
          <div className="flex gap-3">
            <Button asChild variant="outline">
              <Link href="/ai-match">
                <Sparkles className="w-4 h-4 mr-2" />
                Find A Match
              </Link>
            </Button>
            <Button asChild>
              <Link href="/find">
                <Calendar className="w-4 h-4 mr-2" />
                Book Appointment
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Upcoming Sessions", value: upcoming.length, icon: Calendar, color: "text-primary" },
            { label: "Completed Sessions", value: past.filter((a) => a.appointment.status === "completed").length, icon: CheckCircle, color: "text-emerald-600" },
            { label: "Unread Notifications", value: unreadNotifications.length, icon: Bell, color: "text-amber-600" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Intake Form CTA */}
        {!intakeData && (
          <div className="mb-6 p-4 rounded-xl border-2 border-primary/30 bg-primary/5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <ClipboardList className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Complete Your Intake Form</p>
                <p className="text-xs text-muted-foreground">Help us match you with the right care provider by sharing your health background.</p>
              </div>
            </div>
            <Button size="sm" asChild className="flex-shrink-0">
              <Link href="/intake">Start Intake Form</Link>
            </Button>
          </div>
        )}
        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past Sessions ({past.length})</TabsTrigger>
            <TabsTrigger value="notifications">
              Notifications {unreadNotifications.length > 0 && `(${unreadNotifications.length})`}
            </TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          {/* Upcoming Appointments */}
          <TabsContent value="upcoming">
            {isLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : upcoming.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">No upcoming appointments</h3>
                  <p className="text-muted-foreground text-sm mb-4">Book your first session with a psychiatrist.</p>
                  <Button asChild><Link href="/find">Find a Psychiatrist</Link></Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcoming.map(({ appointment, psychiatrist, user: psUser }) => (
                  <Card key={appointment.id} className="shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              {psUser.name?.charAt(0)?.toUpperCase() ?? "D"}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">Dr. {psUser.name}</h3>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "EEE, MMM d, yyyy")}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "h:mm a")}
                              </div>
                              {appointment.type === "video" && (
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                  <Video className="w-3.5 h-3.5" />
                                  Video
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_CONFIG[appointment.status]?.color}`}>
                            {STATUS_CONFIG[appointment.status]?.label}
                          </span>
                          {appointment.status === "pending" && (
                            <Button size="sm" asChild>
                              <Link href={`/payment/${appointment.id}`}>
                                <CreditCard className="w-3.5 h-3.5 mr-1" />
                                Pay Now
                              </Link>
                            </Button>
                          )}
                          {appointment.status === "confirmed" && appointment.type === "video" && (
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-white" onClick={() => navigate(`/session/${appointment.id}`)}>
                              <Video className="w-3.5 h-3.5 mr-1" />
                              Join Video Session
                            </Button>
                          )}
                          {["pending", "confirmed"].includes(appointment.status) && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive hover:text-destructive"
                              onClick={() => cancelMutation.mutate({ id: appointment.id })}
                              disabled={cancelMutation.isPending}
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Past Sessions */}
          <TabsContent value="past">
            {past.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">No past sessions</h3>
                  <p className="text-muted-foreground text-sm">Your completed sessions will appear here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {past.map(({ appointment, psychiatrist, user: psUser }) => (
                  <Card key={appointment.id} className="shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-muted-foreground">
                              {psUser.name?.charAt(0)?.toUpperCase() ?? "D"}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">Dr. {psUser.name}</h3>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "EEE, MMM d, yyyy")}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "h:mm a")}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_CONFIG[appointment.status]?.color}`}>
                            {STATUS_CONFIG[appointment.status]?.label}
                          </span>
                          {appointment.status === "completed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setReviewApptId(appointment.id);
                                setReviewPsychId(appointment.psychiatristId);
                              }}
                            >
                              <Star className="w-3.5 h-3.5 mr-1" />
                              Review
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Notifications</h3>
              {unreadNotifications.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => markReadMutation.mutate()}>
                  Mark All Read
                </Button>
              )}
            </div>
            {!notifications || notifications.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">No notifications</h3>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <Card key={notif.id} className={`shadow-sm ${!notif.isRead ? "border-primary/30 bg-primary/5" : ""}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notif.isRead ? "bg-primary" : "bg-muted"}`} />
                        <div>
                          <p className="font-medium text-sm text-foreground">{notif.title}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">{notif.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {safeFormatDate(notif.createdAt, "MMM d, h:mm a")}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Payments */}
          <TabsContent value="payments">
            {!payments || payments.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">No payment history</h3>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {payments.map((payment) => (
                  <Card key={payment.id} className="shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">
                          {payment.method === "mpesa" ? "M-Pesa" : payment.method === "card" ? "Card" : "Bank Transfer"}
                        </p>
                        <p className="text-xs text-muted-foreground">Ref: {payment.transactionRef}</p>
                        <p className="text-xs text-muted-foreground">{safeFormatDate(payment.createdAt, "MMM d, yyyy")}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground">{payment.currency} {Number(payment.amount).toLocaleString()}</p>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          payment.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                          payment.status === "pending" ? "bg-amber-100 text-amber-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {payment.status}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Review Modal */}
      {reviewApptId && reviewPsychId && (
        <ReviewModal
          appointmentId={reviewApptId}
          psychiatristId={reviewPsychId}
          onClose={() => { setReviewApptId(null); setReviewPsychId(null); }}
          onSuccess={() => { refetch(); setReviewApptId(null); setReviewPsychId(null); }}
        />
      )}
    </div>
  );
}
