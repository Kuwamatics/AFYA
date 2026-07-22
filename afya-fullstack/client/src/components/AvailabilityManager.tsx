import { useState, useEffect } from "react";
import { Clock, Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface TimeSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function AvailabilityManager() {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch current availability
  const { data: profile } = trpc.psychiatrist.myProfile.useQuery();
  const setAvailabilityMutation = trpc.psychiatrist.setAvailability.useMutation({
    onSuccess: () => {
      toast.success("Availability updated successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update availability");
    },
  });

  // Initialize slots from profile
  useEffect(() => {
    if (profile?.availabilitySlots) {
      setSlots(profile.availabilitySlots);
    }
  }, [profile]);

  const handleAddSlot = () => {
    const newSlot: TimeSlot = {
      dayOfWeek: 1, // Monday
      startTime: "09:00",
      endTime: "10:00",
    };
    setSlots([...slots, newSlot]);
  };

  const handleUpdateSlot = (index: number, field: keyof TimeSlot, value: string | number) => {
    const updated = [...slots];
    updated[index] = { ...updated[index], [field]: value };
    setSlots(updated);
  };

  const handleRemoveSlot = (index: number) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await setAvailabilityMutation.mutateAsync({ slots });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Manage Your Availability
        </CardTitle>
        <CardDescription>Set your working hours for each day of the week</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Slots list */}
        <div className="space-y-4">
          {slots.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No availability slots set yet</p>
          ) : (
            slots.map((slot, index) => (
              <div key={index} className="flex gap-4 items-end p-4 bg-muted rounded-lg">
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Day</Label>
                  <select
                    value={slot.dayOfWeek}
                    onChange={(e) => handleUpdateSlot(index, "dayOfWeek", parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                  >
                    {DAYS_OF_WEEK.map((day, i) => (
                      <option key={i} value={i}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Start Time</Label>
                  <Input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => handleUpdateSlot(index, "startTime", e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">End Time</Label>
                  <Input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => handleUpdateSlot(index, "endTime", e.target.value)}
                    className="w-full"
                  />
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveSlot(index)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        {/* Add button */}
        <Button
          variant="outline"
          onClick={handleAddSlot}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Time Slot
        </Button>

        {/* Save button */}
        <Button
          onClick={handleSave}
          disabled={isLoading || slots.length === 0}
          className="w-full bg-teal-600 hover:bg-teal-700"
        >
          <Save className="h-4 w-4 mr-2" />
          {isLoading ? "Saving..." : "Save Availability"}
        </Button>

        {/* Info */}
        <p className="text-xs text-muted-foreground">
          Patients will only see time slots that you set here. Make sure to cover all your working hours.
        </p>
      </CardContent>
    </Card>
  );
}
