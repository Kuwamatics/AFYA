import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Video,
  PhoneOff,
  Clock,
  Shield,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { toast } from "sonner";
import JitsiVideoCall from "@/components/JitsiVideoCall";

export default function VideoSession() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);

  const { data: appointment, isLoading } = trpc.appointment.get.useQuery(
    { id: parseInt(appointmentId ?? "0") },
    { enabled: !!appointmentId && isAuthenticated }
  );

  const handleCallEnd = () => {
    setSessionEnded(true);
    setSessionStarted(false);
    toast.info("Video session ended");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">Please sign in to join a session.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Loading appointment...</p>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Appointment Not Found</h2>
            <p className="text-muted-foreground mb-4">This appointment could not be found.</p>
            <Button onClick={() => navigate("/appointments")}>Back to Appointments</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/appointments")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Video Session</h1>
            <p className="text-sm text-muted-foreground">
              Video Appointment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <Clock className="w-4 h-4" />
            {new Date(appointment.scheduledAt).toLocaleTimeString()}
          </Badge>
        </div>
      </div>

      {/* Video Container */}
      {sessionStarted && !sessionEnded ? (
        <div className="flex-1">
          <JitsiVideoCall
            appointmentId={appointmentId || ""}
            userName={user?.name || "User"}
            roomId={`appointment-${appointmentId}`}
            onCallEnd={handleCallEnd}
          />
        </div>
      ) : sessionEnded ? (
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="pt-6 text-center">
              <PhoneOff className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Session Ended</h2>
              <p className="text-muted-foreground mb-4">Thank you for using AFYA.</p>
              <Button onClick={() => navigate("/appointments")}>Back to Appointments</Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="pt-6 text-center">
              <Video className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Ready to Start</h2>
              <p className="text-muted-foreground mb-6">
                Click the button below to join the video session.
              </p>
              <Button
                size="lg"
                onClick={() => setSessionStarted(true)}
                className="w-full gap-2"
              >
                <Video className="w-5 h-5" />
                Join Video Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
