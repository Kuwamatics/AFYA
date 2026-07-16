import { useState, useMemo } from "react";
import { Calendar, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { formatProviderName } from "@shared/formatProviderName";

interface CalendarBookingProps {
  providerId: number;
  providerName: string;
  onSelectSlot: (date: Date, startTime: string) => void;
  isLoading?: boolean;
}

export function CalendarBooking({
  providerId,
  providerName,
  onSelectSlot,
  isLoading = false,
}: CalendarBookingProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Fetch availability slots for the provider
  const { data: availabilitySlots = [] } = trpc.psychiatrist.getAvailability.useQuery(
    { psychiatristId: providerId },
    { enabled: !!providerId }
  );

  // Get current month and year
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Generate calendar days for current month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const calendarDays = useMemo(() => {
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [year, month, daysInMonth, startingDayOfWeek]);

  // Get available times for selected date
  const availableTimes = useMemo(() => {
    if (!selectedDate) return [];

    const dayOfWeek = selectedDate.getDay();
    const slots = availabilitySlots.filter((slot: any) => slot.dayOfWeek === dayOfWeek && slot.isActive);

    return slots.map((slot: any) => slot.startTime);
  }, [selectedDate, availabilitySlots]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onSelectSlot(selectedDate, selectedTime);
    }
  };

  const isDateInPast = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isDateDisabled = (date: Date | null) => {
    if (!date) return false;
    if (isDateInPast(date)) return true;
    
    const dayOfWeek = date.getDay();
    return !availabilitySlots.some((slot: any) => slot.dayOfWeek === dayOfWeek && slot.isActive);
  };

  const monthName = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Book with {formatProviderName(providerName)}
        </CardTitle>
        <CardDescription>Select a date and time for your appointment</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Calendar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{monthName}</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date, index) => {
              const isDisabled = isDateDisabled(date);
              const isSelected = date && selectedDate?.toDateString() === date.toDateString();
              const isToday = date && new Date().toDateString() === date.toDateString();

              return (
                <button
                  key={index}
                  onClick={() => date && !isDisabled && handleSelectDate(date)}
                  disabled={isDisabled}
                  className={`
                    aspect-square rounded-lg text-sm font-medium transition-colors
                    ${!date ? "invisible" : ""}
                    ${isDisabled ? "bg-muted text-muted-foreground cursor-not-allowed" : ""}
                    ${isSelected ? "bg-teal-600 text-white" : ""}
                    ${!isDisabled && !isSelected ? "bg-muted hover:bg-muted-foreground/20 cursor-pointer" : ""}
                    ${isToday && !isSelected ? "border-2 border-teal-600" : ""}
                  `}
                >
                  {date?.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        {selectedDate && (
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Available Times on {selectedDate.toLocaleDateString()}
            </h4>
            
            {availableTimes.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {availableTimes.map((time: string) => (
                  <button
                    key={time}
                    onClick={() => handleSelectTime(time)}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-medium transition-colors
                      ${selectedTime === time ? "bg-teal-600 text-white" : "bg-muted hover:bg-muted-foreground/20"}
                    `}
                  >
                    {time}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No available times for this date</p>
            )}
          </div>
        )}

        {/* Confirm button */}
        <Button
          onClick={handleConfirm}
          disabled={!selectedDate || !selectedTime || isLoading}
          className="w-full bg-teal-600 hover:bg-teal-700"
        >
          {isLoading ? "Booking..." : "Confirm Booking"}
        </Button>
      </CardContent>
    </Card>
  );
}
