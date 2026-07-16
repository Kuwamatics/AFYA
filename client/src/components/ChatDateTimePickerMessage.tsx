import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface AvailableSlot {
  date: string;
  time: string;
  providerId: number;
}

interface ChatDateTimePickerMessageProps {
  providerId: number;
  providerName: string;
  availableSlots: AvailableSlot[];
  onSlotSelected: (date: string, time: string) => void;
  isLoading?: boolean;
}

/**
 * Chat message component for selecting appointment date and time
 * Displays available slots in a user-friendly chat interface
 */
export function ChatDateTimePickerMessage({
  providerId,
  providerName,
  availableSlots,
  onSlotSelected,
  isLoading = false,
}: ChatDateTimePickerMessageProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Group slots by date
  const slotsByDate = useMemo(() => {
    const grouped: Record<string, string[]> = {};
    availableSlots.forEach((slot) => {
      if (!grouped[slot.date]) {
        grouped[slot.date] = [];
      }
      grouped[slot.date].push(slot.time);
    });
    return grouped;
  }, [availableSlots]);

  const uniqueDates = Object.keys(slotsByDate).sort();
  const timesForSelectedDate = selectedDate ? slotsByDate[selectedDate] : [];

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) {
      toast.error("Please select both date and time");
      return;
    }
    setIsConfirmed(true);
    onSlotSelected(selectedDate, selectedTime);
  };

  if (isConfirmed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-2">
        <div className="flex items-center gap-2 text-emerald-700 font-medium">
          <CheckCircle2 className="w-5 h-5" />
          Appointment Confirmed
        </div>
        <div className="text-sm text-emerald-600">
          <p><strong>Provider:</strong> {providerName}</p>
          <p><strong>Date:</strong> {new Date(selectedDate).toLocaleDateString()}</p>
          <p><strong>Time:</strong> {selectedTime}</p>
        </div>
      </div>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
      <CardContent className="p-4 space-y-4">
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            📅 Select Date for {providerName}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {uniqueDates.map((date) => (
              <button
                key={date}
                onClick={() => {
                  setSelectedDate(date);
                  setSelectedTime(""); // Reset time when date changes
                }}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedDate === date
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white border border-blue-200 text-gray-700 hover:border-blue-400"
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedDate && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              🕐 Select Time
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {timesForSelectedDate.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedTime === time
                      ? "bg-indigo-600 text-white shadow-md"
                      : "bg-white border border-indigo-200 text-gray-700 hover:border-indigo-400"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    {time}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedDate && selectedTime && (
          <div className="bg-white rounded-lg p-3 border border-blue-100">
            <p className="text-sm text-gray-600 mb-3">
              <strong>Confirm booking:</strong>
              <br />
              {new Date(selectedDate).toLocaleDateString()} at {selectedTime}
            </p>
            <Button
              onClick={handleConfirm}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              {isLoading ? "Confirming..." : "Confirm Appointment"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
