import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface BookingFlowProps {
  onBookingComplete?: () => void;
  onCancel?: () => void;
}

export function ChatboxBookingFlow({ onBookingComplete, onCancel }: BookingFlowProps) {
  const [step, setStep] = useState<"provider" | "date" | "time" | "confirm">("provider");
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  const providersQuery = trpc.psychiatrist.list.useQuery();
  
  // For slots, we'll use a simple mock since getAvailabilitySlots is not directly exposed
  // In production, you'd want to add this as a public query
  const slotsQuery = { data: [] }; // Placeholder

  const bookingMutation = trpc.appointment.book.useMutation({
    onSuccess: () => {
      toast.success("Appointment booked! Redirecting to payment...");
      onBookingComplete?.();
    },
    onError: (e: any) => {
      toast.error(e.message || "Failed to book appointment");
    },
  });

  const handleProviderSelect = (id: string) => {
    setSelectedProviderId(parseInt(id));
    setStep("date");
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setStep("time");
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep("confirm");
  };

  const handleConfirmBooking = () => {
    if (!selectedProviderId || !selectedDate || !selectedTime) {
      toast.error("Please select all booking details");
      return;
    }

    bookingMutation.mutate({
      psychiatristId: selectedProviderId,
      scheduledAt: `${selectedDate}T${selectedTime}`,
      type: "video",
      patientNotes: "Booked via chatbox",
    });
  };

  if (step === "provider") {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">Select a provider:</p>
        <Select onValueChange={handleProviderSelect}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a provider..." />
          </SelectTrigger>
          <SelectContent>
            {providersQuery.data?.map((p: any) => (
              <SelectItem key={p.id} value={p.id.toString()}>
                {p.user.name} — {p.providerType}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  if (step === "date") {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium flex items-center gap-2">
          <Calendar className="w-4 h-4" /> Select a date:
        </p>
        <Select onValueChange={handleDateSelect}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a date..." />
          </SelectTrigger>
          <SelectContent>
            {slotsQuery.data?.map((slot: any) => (
              <SelectItem key={slot.date} value={slot.date}>
                {new Date(slot.date).toLocaleDateString()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => setStep("provider")}>
          Back
        </Button>
      </div>
    );
  }

  if (step === "time") {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium flex items-center gap-2">
          <Clock className="w-4 h-4" /> Select a time:
        </p>
        <Select onValueChange={handleTimeSelect}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a time..." />
          </SelectTrigger>
          <SelectContent>
            {(slotsQuery.data as any[])
              ?.find((s: any) => s.date === selectedDate)
              ?.times?.map((time: any) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => setStep("date")}>
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <p className="text-sm font-medium">Confirm your booking:</p>
      <div className="text-xs space-y-1 text-muted-foreground">
        <p>📅 Date: {new Date(selectedDate).toLocaleDateString()}</p>
        <p>🕐 Time: {selectedTime}</p>
        <p>💰 Fee: KES 3,500</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleConfirmBooking} disabled={bookingMutation.isPending}>
          {bookingMutation.isPending ? "Booking..." : "Confirm & Pay"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setStep("time")}>
          Back
        </Button>
      </div>
    </div>
  );
}
