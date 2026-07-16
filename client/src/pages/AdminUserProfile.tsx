import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { useParams, useLocation } from "wouter";
import { format } from "date-fns";
import { ArrowLeft, User, Calendar, Mail, Shield, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
  no_show: "bg-gray-100 text-gray-800",
};

export default function AdminUserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const [, navigate] = useLocation();
  const { user: authUser } = useAuth();

  const { data, isLoading, error } = trpc.admin.getUser.useQuery(
    { userId: parseInt(userId ?? "0") },
    { enabled: !!userId && authUser?.role === "admin" }
  );

  const updateRoleMutation = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => toast.success("User role updated."),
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
          <h2 className="text-2xl font-bold mb-4">User not found</h2>
          <Button onClick={() => navigate("/admin")}>Back to Admin</Button>
        </div>
      </div>
    );
  }

  const { user, appointments } = data;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8 max-w-4xl">
        {/* Back button */}
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/admin")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Admin Dashboard
        </Button>

        {/* Header */}
        <div className="flex items-start gap-6 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-3xl font-bold text-primary">
              {user.name?.charAt(0)?.toUpperCase() ?? "U"}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">{user.name ?? "Unknown User"}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Mail className="w-3.5 h-3.5" />
                {user.email ?? "No email"}
              </span>
              <Badge variant={user.role === "admin" ? "destructive" : user.role === "psychiatrist" ? "default" : "secondary"}>
                {user.role}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Joined {format(new Date(user.createdAt), "MMM d, yyyy")} · Last sign-in {format(new Date(user.lastSignedIn), "MMM d, yyyy")}
            </p>
          </div>
          {/* Role change */}
          <div className="flex gap-2">
            {user.role !== "admin" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateRoleMutation.mutate({ userId: user.id, role: "admin" })}
                disabled={updateRoleMutation.isPending}
              >
                <Shield className="w-3.5 h-3.5 mr-1" />
                Make Admin
              </Button>
            )}
            {user.role !== "user" && (
              <Button
                size="sm"
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => updateRoleMutation.mutate({ userId: user.id, role: "user" })}
                disabled={updateRoleMutation.isPending}
              >
                Demote to User
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Appointments", value: appointments.length, icon: Calendar },
            { label: "Completed Sessions", value: appointments.filter((a) => a.appointment.status === "completed").length, icon: Clock },
            { label: "Cancelled", value: appointments.filter((a) => a.appointment.status === "cancelled").length, icon: User },
          ].map((s) => (
            <Card key={s.label} className="shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Appointments */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Appointment History</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">No appointments found for this user.</div>
            ) : (
              <div className="space-y-3">
                {appointments.map(({ appointment, psychiatrist, user: psUser }) => (
                  <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-sm text-foreground">
                        With {psUser?.name ?? "Unknown Provider"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(appointment.scheduledAt), "EEE, MMM d, yyyy · h:mm a")}
                        {" · "}{appointment.type === "video" ? "Video" : "In-Person"}
                      </p>
                      {appointment.patientNotes && (
                        <p className="text-xs text-muted-foreground italic mt-0.5">"{appointment.patientNotes}"</p>
                      )}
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
      </div>
    </div>
  );
}
