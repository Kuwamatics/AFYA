import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Clock, Calendar, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TimeSlot {
  time: string;
  available: boolean;
  isPopular?: boolean;
}

interface BookingInterfaceProps {
  providerId: number;
  onSlotSelect: (date: Date, time: string, duration: number) => void;
  onCancel?: () => void;
}

const TIME_PERIODS = {
  morning: { label: "Morning", range: "6:00 AM - 12:00 PM", slots: [] as TimeSlot[] },
  afternoon: { label: "Afternoon", range: "12:00 PM - 6:00 PM", slots: [] as TimeSlot[] },
  evening: { label: "Evening", range: "6:00 PM - 9:00 PM", slots: [] as TimeSlot[] },
  night: { label: "Night", range: "9:00 PM - 6:00 AM", slots: [] as TimeSlot[] },
};

const generateTimeSlots = (interval: number = 30): Record<string, TimeSlot[]> => {
  const slots: Record<string, TimeSlot[]> = {
    morning: [],
    afternoon: [],
    evening: [],
    night: [],
  };

  for (let hour = 0; hour < 24; hour++) {
    for (let min = 0; min < 60; min += interval) {
      const time = `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
      const slot: TimeSlot = {
        time,
        available: Math.random() > 0.2, // 80% availability
        isPopular: Math.random() > 0.7, // 30% popular slots
      };

      if (hour >= 6 && hour < 12) slots.morning.push(slot);
      else if (hour >= 12 && hour < 18) slots.afternoon.push(slot);
      else if (hour >= 18 && hour < 21) slots.evening.push(slot);
      else slots.night.push(slot);
    }
  }

  return slots;
};

export default function ImprovedBookingInterface({
  providerId,
  onSlotSelect,
  onCancel,
}: BookingInterfaceProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(30);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const timeSlots = useMemo(() => generateTimeSlots(duration), [duration]);

  // Get next 30 days
  const availableDates = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, []);

  // Quick slot options
  const quickSlots = [
    {
      label: "Today",
      date: new Date(),
      icon: "⚡",
    },
    {
      label: "Tomorrow",
      date: (() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d;
      })(),
      icon: "📅",
    },
    {
      label: "This Week",
      date: (() => {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        return d;
      })(),
      icon: "📆",
    },
  ];

  const handleQuickSlot = (date: Date) => {
    setSelectedDate(new Date(date));
    setSelectedTime(null);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(new Date(date));
    setSelectedTime(null);
  };

  const handleConfirm = () => {
    if (selectedTime) {
      onSlotSelect(selectedDate, selectedTime, duration);
    }
  };

  const isDateSelected = (date: Date) => {
    return (
      date.toDateString() === selectedDate.toDateString()
    );
  };

  const isToday = (date: Date) => {
    return date.toDateString() === new Date().toDateString();
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Book Your Appointment</h2>
        <p className="text-muted-foreground">
          Select your preferred date and time. Available 24/7.
        </p>
      </div>

      {/* Quick Slots */}
      <div className="grid grid-cols-3 gap-2">
        {quickSlots.map((slot) => (
          <Button
            key={slot.label}
            variant={isDateSelected(slot.date) ? "default" : "outline"}
            className="flex flex-col items-center gap-1 h-auto py-3"
            onClick={() => handleQuickSlot(slot.date)}
          >
            <span className="text-xl">{slot.icon}</span>
            <span className="text-xs">{slot.label}</span>
          </Button>
        ))}
      </div>

      {/* Duration Selector */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4" />
          <label className="font-semibold">Appointment Duration</label>
        </div>
        <div className="flex gap-2">
          {[15, 30, 60].map((dur) => (
            <Button
              key={dur}
              variant={duration === dur ? "default" : "outline"}
              size="sm"
              onClick={() => setDuration(dur)}
            >
              {dur} min
            </Button>
          ))}
        </div>
      </Card>

      {/* Calendar */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Select Date</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const prev = new Date(currentMonth);
                prev.setMonth(prev.getMonth() - 1);
                setCurrentMonth(prev);
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="px-3 py-2 text-sm font-medium">
              {currentMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const next = new Date(currentMonth);
                next.setMonth(next.getMonth() + 1);
                setCurrentMonth(next);
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-7 gap-1">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
          {availableDates.map((date) => (
            <Button
              key={date.toISOString()}
              variant={isDateSelected(date) ? "default" : "outline"}
              size="sm"
              className="h-10 w-full"
              onClick={() => handleDateSelect(date)}
            >
              <div className="flex flex-col items-center">
                <span className="text-xs">{date.getDate()}</span>
                {isToday(date) && (
                  <span className="text-xs text-primary font-bold">TODAY</span>
                )}
              </div>
            </Button>
          ))}
        </div>
      </Card>

      {/* Time Selection */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4" />
          <h3 className="font-semibold">
            Select Time for {selectedDate.toLocaleDateString()}
          </h3>
        </div>

        <Tabs defaultValue="morning" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="morning" className="text-xs">
              Morning
            </TabsTrigger>
            <TabsTrigger value="afternoon" className="text-xs">
              Afternoon
            </TabsTrigger>
            <TabsTrigger value="evening" className="text-xs">
              Evening
            </TabsTrigger>
            <TabsTrigger value="night" className="text-xs">
              Night
            </TabsTrigger>
          </TabsList>

          {Object.entries(timeSlots).map(([period, slots]) => (
            <TabsContent key={period} value={period} className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {TIME_PERIODS[period as keyof typeof TIME_PERIODS].range}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => (
                  <Button
                    key={slot.time}
                    variant={selectedTime === slot.time ? "default" : "outline"}
                    size="sm"
                    disabled={!slot.available}
                    onClick={() => setSelectedTime(slot.time)}
                    className="relative"
                  >
                    <span>{slot.time}</span>
                    {slot.isPopular && slot.available && (
                      <Zap className="w-3 h-3 absolute top-1 right-1 text-yellow-500" />
                    )}
                  </Button>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </Card>

      {/* Confirmation Summary */}
      {selectedTime && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="space-y-2">
            <h4 className="font-semibold text-blue-900">Appointment Summary</h4>
            <div className="text-sm text-blue-800 space-y-1">
              <p>
                <strong>Date:</strong> {selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p>
                <strong>Time:</strong> {selectedTime}
              </p>
              <p>
                <strong>Duration:</strong> {duration} minutes
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          className="flex-1"
          disabled={!selectedTime}
          onClick={handleConfirm}
        >
          Confirm Booking
        </Button>
      </div>

      {/* Availability Info */}
      <div className="text-xs text-muted-foreground text-center space-y-1">
        <p>✨ Available 24/7 for your convenience</p>
        <p>⚡ Popular slots are marked with a lightning bolt</p>
      </div>
    </div>
  );
}
