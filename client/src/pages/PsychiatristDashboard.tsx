import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { safeFormatDate } from "@/lib/dateUtils";
import {
  Calendar, Clock, Video, Star, Users, DollarSign,
  CheckCircle, XCircle, Loader2, ExternalLink, Plus, Trash2, Save
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-amber-100 text-amber-800" },
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800" },
  completed: { label: "Completed", color: "bg-blue-100 text-blue-800" },
  no_show: { label: "No Show", color: "bg-gray-100 text-gray-800" },
};

interface SlotEntry { dayOfWeek: number; startTime: string; endTime: string; }

export default function PsychiatristDashboard() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const { data: profile, isLoading: profileLoading } = trpc.psychiatrist.myProfile.useQuery(undefined, { enabled: isAuthenticated });
  const { data: appointments, isLoading: apptLoading } = trpc.psychiatrist.myAppointments.useQuery(undefined, { enabled: isAuthenticated });
  const { data: reviews } = trpc.psychiatrist.myReviews.useQuery(undefined, { enabled: isAuthenticated });

  const confirmMutation = trpc.appointment.confirm.useMutation({
    onSuccess: () => { toast.success("Appointment confirmed."); utils.psychiatrist.myAppointments.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const completeMutation = trpc.appointment.complete.useMutation({
    onSuccess: () => { toast.success("Session marked as completed."); utils.psychiatrist.myAppointments.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const setAvailabilityMutation = trpc.psychiatrist.setAvailability.useMutation({
    onSuccess: () => { toast.success("Availability updated."); utils.psychiatrist.myProfile.invalidate(); },
    onError: (e) => toast.error(e.message),
  });

  const [slots, setSlots] = useState<SlotEntry[]>([]);

  useEffect(() => {
    if (profile?.availabilitySlots) {
      setSlots(profile.availabilitySlots.map((s) => ({
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })));
    }
  }, [profile]);

  const addSlot = () => setSlots((prev) => [...prev, { dayOfWeek: 1, startTime: "09:00", endTime: "10:00" }]);
  const removeSlot = (i: number) => setSlots((prev) => prev.filter((_, idx) => idx !== i));
  const updateSlot = (i: number, field: keyof SlotEntry, value: string | number) => {
    setSlots((prev) => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
  };

  const saveAvailability = () => {
    setAvailabilityMutation.mutate({ slots });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In to Access Dashboard</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  if (user?.role !== "psychiatrist" && user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Psychiatrist Access Required</h2>
          <p className="text-muted-foreground mb-6">This dashboard is only for registered psychiatrists.</p>
          <Button asChild><Link href="/register-psychiatrist">Register as Psychiatrist</Link></Button>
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

  const totalEarnings = appointments
    ?.filter((a) => a.appointment.status === "completed")
    .reduce((sum, a) => sum + Number(a.appointment.feeKes ?? 0), 0) ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Psychiatrist Dashboard</h1>
            <div className="flex items-center gap-2 mt-1">
              {profile?.approvalStatus === "approved" && (
                <span className="badge-approved">Approved</span>
              )}
              {profile?.approvalStatus === "pending" && (
                <span className="badge-pending">Pending Approval</span>
              )}
              {profile?.approvalStatus === "rejected" && (
                <span className="badge-rejected">Not Approved</span>
              )}
            </div>
          </div>
          {profile && (
            <Button variant="outline" asChild>
              <Link href={`/psychiatrist/${profile.id}`}>
                <ExternalLink className="w-4 h-4 mr-2" />
                View Public Profile
              </Link>
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Upcoming Sessions", value: upcoming.length, icon: Calendar, color: "text-primary" },
            { label: "Completed Sessions", value: past.filter((a) => a.appointment.status === "completed").length, icon: CheckCircle, color: "text-emerald-600" },
            { label: "Total Reviews", value: reviews?.length ?? 0, icon: Star, color: "text-yellow-600" },
            { label: "Total Earnings (KES)", value: `${totalEarnings.toLocaleString()}`, icon: DollarSign, color: "text-blue-600" },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past Sessions</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews?.length ?? 0})</TabsTrigger>
          </TabsList>

          {/* Upcoming */}
          <TabsContent value="upcoming">
            {apptLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : upcoming.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No upcoming appointments</h3>
                  <p className="text-muted-foreground text-sm">Appointments booked by patients will appear here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcoming.map(({ appointment, patient }) => (
                  <Card key={appointment.id} className="shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">
                              {patient.name?.charAt(0)?.toUpperCase() ?? "P"}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold">{patient.name}</h3>
                            <div className="flex items-center gap-3 mt-1 flex-wrap text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "EEE, MMM d, yyyy")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {safeFormatDate(appointment.scheduledAt, "h:mm a")}
                              </span>
                              {appointment.type === "video" && (
                                <span className="flex items-center gap-1">
                                  <Video className="w-3.5 h-3.5" /> Video
                                </span>
                              )}
                            </div>
                            {appointment.patientNotes && (
                              <p className="text-xs text-muted-foreground mt-1 italic">"{appointment.patientNotes}"</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_CONFIG[appointment.status]?.color}`}>
                            {STATUS_CONFIG[appointment.status]?.label}
                          </span>
                          {appointment.status === "confirmed" && appointment.type === "video" && (
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-white" onClick={() => navigate(`/session/${appointment.id}`)}>
                              <Video className="w-3.5 h-3.5 mr-1" />
                              Start Video Session
                            </Button>
                          )}
                          {appointment.status === "confirmed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => completeMutation.mutate({ id: appointment.id })}
                              disabled={completeMutation.isPending}
                            >
                              <CheckCircle className="w-3.5 h-3.5 mr-1" />
                              Mark Complete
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

          {/* Past */}
          <TabsContent value="past">
            {past.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No past sessions</h3>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {past.map(({ appointment, patient }) => (
                  <Card key={appointment.id} className="shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                          <span className="font-bold text-muted-foreground text-sm">
                            {patient.name?.charAt(0)?.toUpperCase() ?? "P"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {safeFormatDate(appointment.scheduledAt, "MMM d, yyyy · h:mm a")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-primary">KES {Number(appointment.feeKes).toLocaleString()}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_CONFIG[appointment.status]?.color}`}>
                          {STATUS_CONFIG[appointment.status]?.label}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Availability */}
          <TabsContent value="availability">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Set Your Availability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {slots.map((slot, i) => (
                  <div key={i} className="grid grid-cols-4 gap-3 items-center p-3 rounded-xl bg-muted/50">
                    <select
                      value={slot.dayOfWeek}
                      onChange={(e) => updateSlot(i, "dayOfWeek", parseInt(e.target.value))}
                      className="col-span-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                    >
                      {DAY_NAMES.map((day, idx) => (
                        <option key={day} value={idx}>{day}</option>
                      ))}
                    </select>
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateSlot(i, "startTime", e.target.value)}
                      className="col-span-1"
                    />
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateSlot(i, "endTime", e.target.value)}
                      className="col-span-1"
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeSlot(i)} className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={addSlot} className="gap-2">
                    <Plus className="w-4 h-4" /> Add Slot
                  </Button>
                  <Button onClick={saveAvailability} disabled={setAvailabilityMutation.isPending} className="gap-2">
                    {setAvailabilityMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Availability
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews */}
          <TabsContent value="reviews">
            {!reviews || reviews.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-16 text-center">
                  <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No reviews yet</h3>
                  <p className="text-muted-foreground text-sm">Reviews from patients will appear here after completed sessions.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reviews.map(({ review, patient }) => (
                  <Card key={review.id} className="shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary">
                              {review.isAnonymous ? "A" : patient.name?.charAt(0)?.toUpperCase() ?? "P"}
                            </span>
                          </div>
                          <span className="text-sm font-medium">{review.isAnonymous ? "Anonymous" : patient.name}</span>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className={`w-4 h-4 ${i <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
                      <p className="text-xs text-muted-foreground mt-2">{safeFormatDate(review.createdAt, "MMM d, yyyy")}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
