import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { ChevronLeft, Star, Clock, Video, Calendar, Loader2, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { format, startOfDay, addDays } from "date-fns";
import { safeFormatDate } from "@/lib/dateUtils";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function generateTimeSlots(startTime: string, endTime: string, durationMin: number): string[] {
  const slots: string[] = [];
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let current = sh * 60 + (sm || 0);
  const end = eh * 60 + (em || 0);
  while (current + durationMin <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`);
    current += durationMin;
  }
  return slots;
}

export default function BookAppointment() {
  const { id } = useParams<{ id: string }>();
  const psychiatristId = parseInt(id ?? "0");
  const { isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [, navigate] = useLocation();
  
  // Get query parameters for pre-filled concern and specialty
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  const preFillConcern = searchParams.get('concern') || '';
  const preFillSpecialty = searchParams.get('specialty') || '';

  const { data: profile, isLoading } = trpc.psychiatrist.getProfile.useQuery({ id: psychiatristId });
  const bookMutation = trpc.appointment.book.useMutation();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [sessionType, setSessionType] = useState<"video" | "in_person">("video");
  const [notes, setNotes] = useState(preFillConcern ? `${preFillConcern}${preFillSpecialty ? ` (${preFillSpecialty})` : ''}` : "");
  const [booked, setBooked] = useState<{ appointmentId: number } | null>(null);

  // Generate next 14 days
  const availableDates = useMemo(() => {
    const dates: Date[] = [];
    const today = startOfDay(new Date());
    for (let i = 1; i <= 14; i++) {
      const d = addDays(today, i);
      const dayOfWeek = d.getDay();
      const hasSlot = profile?.availabilitySlots?.some((s) => s.dayOfWeek === dayOfWeek);
      if (hasSlot) dates.push(d);
    }
    return dates;
  }, [profile]);

  const timeSlotsForDate = useMemo(() => {
    if (!selectedDate || !profile) return [];
    const dayOfWeek = selectedDate.getDay();
    const slots = profile.availabilitySlots.filter((s) => s.dayOfWeek === dayOfWeek);
    const duration = profile.psychiatrist.sessionDurationMinutes ?? 60;
    return slots.flatMap((s) => generateTimeSlots(s.startTime, s.endTime, duration));
  }, [selectedDate, profile]);

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) {
      toast.error("Please select a date and time slot.");
      return;
    }

    const [h, m] = selectedTime.split(":").map(Number);
    const scheduledAt = new Date(selectedDate);
    scheduledAt.setHours(h, m, 0, 0);

    try {
      const result = await bookMutation.mutateAsync({
        psychiatristId,
        scheduledAt: scheduledAt.toISOString(),
        type: sessionType,
        patientNotes: notes || undefined,
        durationMinutes: profile?.psychiatrist.sessionDurationMinutes ?? 60,
      });
      setBooked({ appointmentId: result.appointmentId! });
      // Auto-redirect to payment after 2 seconds
      setTimeout(() => navigate(`/payment/${result.appointmentId!}`), 2000);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message ?? "Booking failed. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In to Book</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (booked) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Appointment Requested!</h2>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            Your appointment has been requested. Complete the payment to confirm your session.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => navigate(`/payment/${booked.appointmentId}`)}>
              Complete Payment
            </Button>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { psychiatrist, user } = profile ?? {};

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 max-w-4xl mx-auto">
        <Button variant="ghost" size="sm" className="mb-6 -ml-2" asChild>
          <Link href={`/psychiatrist/${psychiatristId}`}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Profile
          </Link>
        </Button>

        <div className="grid md:grid-cols-3 gap-6">
          {/* ── Psychiatrist Summary ──────────────────────────────────── */}
          <div className="md:col-span-1">
            <Card className="shadow-sm sticky top-20">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-primary">
                      {user?.name?.charAt(0)?.toUpperCase() ?? "D"}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Dr. {user?.name}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm">{Number(psychiatrist?.rating).toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session Fee</span>
                    <span className="font-semibold text-primary">KES {Number(psychiatrist?.sessionFeeKes).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-medium">{psychiatrist?.sessionDurationMinutes} min</span>
                  </div>
                </div>

                {selectedDate && selectedTime && (
                  <div className="mt-4 p-3 rounded-xl bg-primary/5 border border-primary/20">
                    <p className="text-xs font-semibold text-primary mb-1">Selected Slot</p>
                    <p className="text-sm font-medium">{format(selectedDate, "EEE, MMM d, yyyy")}</p>
                    <p className="text-sm text-muted-foreground">{selectedTime}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Booking Form ──────────────────────────────────────────── */}
          <div className="md:col-span-2 space-y-5">
            {/* Session Type */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Session Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {psychiatrist?.isAvailableOnline && (
                    <button
                      type="button"
                      onClick={() => setSessionType("video")}
                      className={`p-4 rounded-xl border-2 text-left transition-colors ${
                        sessionType === "video" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Video className={`w-5 h-5 mb-2 ${sessionType === "video" ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="font-medium text-sm">Video Session</p>
                      <p className="text-xs text-muted-foreground">Online via secure video</p>
                    </button>
                  )}
                  {psychiatrist?.isAvailableInPerson && (
                    <button
                      type="button"
                      onClick={() => setSessionType("in_person")}
                      className={`p-4 rounded-xl border-2 text-left transition-colors ${
                        sessionType === "in_person" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Calendar className={`w-5 h-5 mb-2 ${sessionType === "in_person" ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="font-medium text-sm">In-Person</p>
                      <p className="text-xs text-muted-foreground">{psychiatrist.location ?? "At clinic"}</p>
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Date Selection */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Select Date
                </CardTitle>
              </CardHeader>
              <CardContent>
                {availableDates.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">
                    No available dates in the next 14 days. The psychiatrist may not have set their availability yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {availableDates.map((date) => (
                      <button
                        key={date.toISOString()}
                        type="button"
                        onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                        className={`p-2.5 rounded-xl border text-center transition-colors ${
                          selectedDate?.toDateString() === date.toDateString()
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        <p className="text-xs font-medium">{format(date, "EEE")}</p>
                        <p className="text-lg font-bold">{format(date, "d")}</p>
                        <p className="text-xs">{format(date, "MMM")}</p>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Time Slots */}
            {selectedDate && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Select Time — {format(selectedDate, "EEEE, MMMM d")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {timeSlotsForDate.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No time slots available for this date.</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {timeSlotsForDate.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                            selectedTime === time
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary"
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Notes for Psychiatrist (Optional) {preFillConcern && <span className="text-xs text-muted-foreground font-normal ml-2">Pre-filled from: {preFillConcern}</span>}</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Briefly describe what you'd like to discuss or any relevant background information..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-24"
                />
              </CardContent>
            </Card>

            {/* Book Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handleBook}
              disabled={!selectedDate || !selectedTime || bookMutation.isPending}
            >
              {bookMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Booking...</>
              ) : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Confirm Booking — KES {Number(psychiatrist?.sessionFeeKes).toLocaleString()}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
