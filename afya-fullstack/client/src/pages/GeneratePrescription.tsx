import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Pill } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export default function GeneratePrescription() {
  const { patientId } = useParams<{ patientId: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    medicationName: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
    refills: 0,
    notes: "",
  });

  const [expiryDate, setExpiryDate] = useState<Date | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const generatePrescription = trpc.prescriptions.generatePrescription.useMutation({
    onSuccess: (data) => {
      setSuccess(true);
      setTimeout(() => {
        navigate(`/patient/${patientId}`);
      }, 2000);
    },
    onError: (error) => {
      setError(error.message || "Failed to generate prescription");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await generatePrescription.mutateAsync({
        patientId: parseInt(patientId || "0"),
        medicationName: formData.medicationName,
        dosage: formData.dosage,
        frequency: formData.frequency,
        duration: formData.duration,
        instructions: formData.instructions || undefined,
        refills: formData.refills,
        expiryDate: expiryDate,
        notes: formData.notes || undefined,
      });
    } catch (err) {
      console.error("Error generating prescription:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user?.role !== "psychiatrist") {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto">
          <Card className="p-6 border-red-200 bg-red-50">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h2 className="font-semibold text-red-900">Access Denied</h2>
            </div>
            <p className="text-red-800 mb-4">
              Only psychiatrists can generate prescriptions.
            </p>
      <Button onClick={() => navigate("/")} variant="outline" className="w-full">
                Go Home
              </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Pill className="w-8 h-8 text-emerald-600" />
          <h1 className="text-3xl font-bold text-foreground">Generate Prescription</h1>
        </div>
        <p className="text-muted-foreground">
          Create a new prescription for patient #{patientId}
        </p>
      </div>

      {error && (
        <Card className="p-4 mb-6 border-red-200 bg-red-50">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        </Card>
      )}

      {success && (
        <Card className="p-4 mb-6 border-emerald-200 bg-emerald-50">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <p className="text-emerald-800">Prescription generated successfully!</p>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Medication Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Medication Name *
            </label>
            <Input
              placeholder="e.g., Sertraline, Fluoxetine"
              value={formData.medicationName}
              onChange={(e) =>
                setFormData({ ...formData, medicationName: e.target.value })
              }
              required
            />
          </div>

          {/* Dosage */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Dosage *
            </label>
            <Input
              placeholder="e.g., 50mg, 100mg"
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              required
            />
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Frequency *
            </label>
            <Input
              placeholder="e.g., Once daily, Twice daily, 3 times daily"
              value={formData.frequency}
              onChange={(e) =>
                setFormData({ ...formData, frequency: e.target.value })
              }
              required
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Duration *
            </label>
            <Input
              placeholder="e.g., 30 days, 3 months"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              required
            />
          </div>

          {/* Refills */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Number of Refills
            </label>
            <Input
              type="number"
              min="0"
              value={formData.refills}
              onChange={(e) =>
                setFormData({ ...formData, refills: parseInt(e.target.value) || 0 })
              }
            />
          </div>

          {/* Expiry Date */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Expiry Date
            </label>
            <Input
              type="date"
              value={expiryDate ? expiryDate.toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setExpiryDate(e.target.value ? new Date(e.target.value) : undefined)
              }
            />
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Special Instructions
            </label>
            <Textarea
              placeholder="e.g., Take with food, Avoid alcohol, Do not drive"
              value={formData.instructions}
              onChange={(e) =>
                setFormData({ ...formData, instructions: e.target.value })
              }
              rows={3}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Clinical Notes
            </label>
            <Textarea
              placeholder="Additional clinical notes or observations"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-6">
            <Button
              type="submit"
              disabled={isSubmitting || !formData.medicationName}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              {isSubmitting ? "Generating..." : "Generate Prescription"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/patient/${patientId}`)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
