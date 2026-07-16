import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, AlertCircle } from "lucide-react";

interface RescheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: number;
  currentScheduledAt: Date;
  onSuccess?: () => void;
}

export function RescheduleModal({
  open,
  onOpenChange,
  appointmentId,
  currentScheduledAt,
  onSuccess,
}: RescheduleModalProps) {
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const rescheduleMutation = trpc.appointment.reschedule.useMutation({
    onSuccess: () => {
      toast.success("Appointment rescheduled successfully!");
      onOpenChange(false);
      setNewDate("");
      setNewTime("");
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to reschedule appointment");
    },
  });

  const handleReschedule = async () => {
    if (!newDate || !newTime) {
      toast.error("Please select both date and time");
      return;
    }

    const newScheduledAt = new Date(`${newDate}T${newTime}`);
    const now = new Date();
    const hoursUntilAppointment = (currentScheduledAt.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilAppointment < 24) {
      toast.error("You must reschedule at least 24 hours before the appointment");
      return;
    }

    if (newScheduledAt <= now) {
      toast.error("Please select a future date and time");
      return;
    }

    await rescheduleMutation.mutateAsync({
      id: appointmentId,
      newScheduledAt: newScheduledAt.toISOString(),
    });
  };

  // Calculate minimum date (24 hours from now)
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split("T")[0];

  // Calculate minimum date for current appointment (24 hours before)
  const minRescheduleDate = new Date(currentScheduledAt);
  minRescheduleDate.setHours(minRescheduleDate.getHours() - 24);
  const isRescheduleAllowed = new Date() <= minRescheduleDate;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Choose a new date and time for your appointment
          </DialogDescription>
        </DialogHeader>

        {!isRescheduleAllowed && (
          <div className="flex gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              You must reschedule at least 24 hours before the appointment
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-date">New Date</Label>
            <Input
              id="new-date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              min={minDateString}
              disabled={rescheduleMutation.isPending || !isRescheduleAllowed}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-time">New Time</Label>
            <Input
              id="new-time"
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              disabled={rescheduleMutation.isPending || !isRescheduleAllowed}
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Current appointment:</strong> {currentScheduledAt.toLocaleDateString()} at{" "}
              {currentScheduledAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={rescheduleMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleReschedule}
            disabled={rescheduleMutation.isPending || !isRescheduleAllowed}
          >
            {rescheduleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Reschedule
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
