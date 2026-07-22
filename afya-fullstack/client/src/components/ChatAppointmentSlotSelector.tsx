import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, MapPin, Video } from "lucide-react";
import { toast } from "sonner";

interface Provider {
  id: number;
  name: string;
  specialization: string;
  visitMode: "telehealth_only" | "in_person_only" | "both";
  location?: string;
}

interface AppointmentSlot {
  date: string;
  time: string;
  isAvailable: boolean;
}

interface ChatAppointmentSlotSelectorProps {
  provider: Provider;
  slots: AppointmentSlot[];
  onSlotSelected: (date: string, time: string) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

/**
 * Chat component for selecting appointment slots
 * Displays provider info and available time slots
 */
export function ChatAppointmentSlotSelector({
  provider,
  slots,
  onSlotSelected,
  onCancel,
  isLoading = false,
}: ChatAppointmentSlotSelectorProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  const availableSlots = slots.filter((s) => s.isAvailable);
  const uniqueDates = Array.from(new Set(availableSlots.map((s) => s.date))).sort();
  const timesForDate = selectedDate
    ? availableSlots.filter((s) => s.date === selectedDate).map((s) => s.time)
    : [];

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) {
      toast.error("Please select both date and time");
      return;
    }
    onSlotSelected(selectedDate, selectedTime);
  };

  return (
    <Card className="w-full bg-gradient-to-br from-slate-50 to-blue-50 border-slate-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Schedule Appointment
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Provider Info */}
        <div className="bg-white rounded-lg p-3 border border-slate-200 space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-gray-900 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                {provider.name}
              </p>
              <p className="text-sm text-gray-600">{provider.specialization}</p>
            </div>
            <Badge variant="outline" className="text-xs">
              {provider.visitMode === "telehealth_only" && (
                <>
                  <Video className="w-3 h-3 mr-1" />
                  Video Only
                </>
              )}
              {provider.visitMode === "in_person_only" && (
                <>
                  <MapPin className="w-3 h-3 mr-1" />
                  In-Person
                </>
              )}
              {provider.visitMode === "both" && (
                <>
                  <Video className="w-3 h-3 mr-1" />
                  Flexible
                </>
              )}
            </Badge>
          </div>
          {provider.location && provider.visitMode !== "telehealth_only" && (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {provider.location}
            </p>
          )}
        </div>

        {/* Date Selection */}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">
            📅 Select Date
          </label>
          {uniqueDates.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No available dates</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {uniqueDates.map((date) => (
                <button
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setSelectedTime("");
                  }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedDate === date
                      ? "bg-blue-600 text-white shadow-lg scale-105"
                      : "bg-white border border-blue-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  {new Date(date).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Time Selection */}
        {selectedDate && (
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              🕐 Select Time
            </label>
            {timesForDate.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                No available times for this date
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {timesForDate.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedTime === time
                        ? "bg-emerald-600 text-white shadow-lg scale-105"
                        : "bg-white border border-emerald-200 text-gray-700 hover:border-emerald-400 hover:bg-emerald-50"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3" />
                      {time}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Confirmation */}
        {selectedDate && selectedTime && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 space-y-3">
            <div className="text-sm">
              <p className="text-gray-700">
                <strong>Appointment Details:</strong>
              </p>
              <p className="text-gray-600 mt-1">
                📅{" "}
                {new Date(selectedDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-gray-600">🕐 {selectedTime}</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleConfirm}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
              >
                {isLoading ? "Confirming..." : "Confirm Booking"}
              </Button>
              {onCancel && (
                <Button
                  onClick={onCancel}
                  variant="outline"
                  disabled={isLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
