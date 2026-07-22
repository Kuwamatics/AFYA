import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { useParams, useLocation } from "wouter";
import { format } from "date-fns";
import {
  ArrowLeft, Star, Calendar, Clock, CheckCircle, XCircle,
  Loader2, MapPin, Stethoscope, Award, DollarSign
} from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { formatProviderName } from "../../../shared/formatProviderName";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
  no_show: "bg-gray-100 text-gray-800",
};

export default function AdminProviderProfile() {
  const { psychiatristId } = useParams<{ psychiatristId: string }>();
  const [, navigate] = useLocation();
  const { user: authUser } = useAuth();
  const utils = trpc.useUtils();
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const { data, isLoading, error } = trpc.admin.getProviderProfile.useQuery(
    { psychiatristId: parseInt(psychiatristId ?? "0") },
    { enabled: !!psychiatristId && authUser?.role === "admin" }
  );

  const approveMutation = trpc.admin.approvePsychiatrist.useMutation({
    onSuccess: () => {
      toast.success("Provider approved successfully.");
      utils.admin.getProviderProfile.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = trpc.admin.rejectPsychiatrist.useMutation({
    onSuccess: () => {
      toast.success("Provider application rejected.");
      setShowRejectInput(false);
      utils.admin.getProviderProfile.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  if (authUser?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold">Admin Access Required</h2>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Provider not found</h2>
          <Button onClick={() => navigate("/admin")}>Back to Admin</Button>
        </div>
      </div>
    );
  }

  const { profile, appointments } = data;
  const { psychiatrist, user, specializations, credentials, reviews, availabilitySlots } = profile;

  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.review.rating, 0) / reviews.length
    : 0;

  const totalEarnings = appointments
    .filter((a) => a.appointment.status === "completed")
    .reduce((sum, a) => sum + Number(a.appointment.feeKes ?? 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8 max-w-5xl">
        {/* Back button */}
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/admin")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Admin Dashboard
        </Button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {psychiatrist.photoUrl ? (
              <img src={psychiatrist.photoUrl} alt={user.name ?? ""} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-primary">
                {user.name?.charAt(0)?.toUpperCase() ?? "P"}
              </span>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{formatProviderName(user.name)}</h1>
                <p className="text-muted-foreground">{psychiatrist.providerType ?? "Psychiatrist"} · {psychiatrist.yearsOfExperience ?? 0} yrs experience</p>
                {psychiatrist.location && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {psychiatrist.location}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge
                    className={
                      psychiatrist.approvalStatus === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : psychiatrist.approvalStatus === "rejected"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }
                  >
                    {psychiatrist.approvalStatus}
                  </Badge>
                  {psychiatrist.isNonEmergencyOnly && (
                    <Badge variant="secondary">Non-Emergency Only</Badge>
                  )}
                  {psychiatrist.patientAgeGroups && (
                    <Badge variant="outline">{psychiatrist.patientAgeGroups}</Badge>
                  )}
                </div>
              </div>
              {/* Approval actions */}
              {psychiatrist.approvalStatus === "pending" && (
                <div className="flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => approveMutation.mutate({ psychiatristId: psychiatrist.id })}
                    disabled={approveMutation.isPending}
                  >
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setShowRejectInput(true)}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
              {psychiatrist.approvalStatus === "approved" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setShowRejectInput(true)}
                >
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  Revoke Approval
                </Button>
              )}
            </div>
            {showRejectInput && (
              <div className="mt-4 p-4 bg-muted rounded-xl border border-border">
                <p className="text-sm font-medium mb-2">Reason for rejection:</p>
                <Textarea
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder="Provide a reason..."
                  className="mb-2"
                  rows={2}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => rejectMutation.mutate({ psychiatristId: psychiatrist.id, note: rejectNote })}
                    disabled={!rejectNote.trim() || rejectMutation.isPending}
                  >
                    Confirm Rejection
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowRejectInput(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Appointments", value: appointments.length, icon: Calendar, color: "text-primary" },
            { label: "Completed Sessions", value: appointments.filter((a) => a.appointment.status === "completed").length, icon: CheckCircle, color: "text-emerald-600" },
            { label: "Avg Rating", value: avgRating > 0 ? avgRating.toFixed(1) : "N/A", icon: Star, color: "text-yellow-500" },
            { label: "Total Earnings (KES)", value: totalEarnings.toLocaleString(), icon: DollarSign, color: "text-blue-600" },
          ].map((s) => (
            <Card key={s.label} className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column: bio, specializations, credentials */}
          <div className="lg:col-span-1 space-y-4">
            {/* Bio */}
            {psychiatrist.bio && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">About</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{psychiatrist.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Specializations */}
            {specializations.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Stethoscope className="w-4 h-4" />
                    Specializations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {specializations.map((s) => (
                      <span key={s.id} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Credentials */}
            {credentials.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    Credentials
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {credentials.map((c) => (
                      <div key={c.id} className="text-sm">
                        <p className="font-medium text-foreground">{c.title}</p>
                        <p className="text-xs text-muted-foreground">{c.institution} {c.year ? `· ${c.year}` : ""}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Session fee */}
            <Card className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">KES {Number(psychiatrist.sessionFeeKes ?? 3500).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Per session</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: appointments */}
          <div className="lg:col-span-2">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Appointment History ({appointments.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {appointments.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">No appointments yet.</div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {appointments.map(({ appointment, user: patUser }) => (
                      <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                        <div>
                          <p className="font-medium text-sm text-foreground">
                            Patient: {patUser?.name ?? "Unknown"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(appointment.scheduledAt), "EEE, MMM d, yyyy · h:mm a")}
                            {" · "}{appointment.type === "video" ? "Video" : "In-Person"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            KES {Number(appointment.feeKes ?? 0).toLocaleString()}
                          </span>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[appointment.status] ?? "bg-gray-100 text-gray-800"}`}>
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            {reviews.length > 0 && (
              <Card className="shadow-sm mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Patient Reviews ({reviews.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {reviews.map((r) => (
                      <div key={r.review.id} className="p-3 rounded-lg bg-muted/50 border border-border">
                        <div className="flex items-center gap-1 mb-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < r.review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                          ))}
                          <span className="text-xs text-muted-foreground ml-1">
                            {format(new Date(r.review.createdAt), "MMM d, yyyy")}
                          </span>
                        </div>
                        {r.review.comment && <p className="text-sm text-foreground">{r.review.comment}</p>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
