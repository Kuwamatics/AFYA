import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, ChevronDown } from "lucide-react";

interface TreatmentPlansDropdownProps {
  patientId?: number;
  psychiatristId?: number;
  appointmentId?: number;
  onSelectPlan?: (planId: number) => void;
}

export function TreatmentPlansDropdown({
  patientId,
  psychiatristId,
  appointmentId,
  onSelectPlan,
}: TreatmentPlansDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [showNewPlanForm, setShowNewPlanForm] = useState(false);

  // Fetch treatment plans
  const { data: plans, isLoading } = trpc.treatmentPlans.getPatientPlans.useQuery(
    { patientId: patientId || 0 },
    { enabled: !!patientId }
  );

  const { data: selectedPlan } = trpc.treatmentPlans.getWithGoals.useQuery(
    { id: selectedPlanId || 0 },
    { enabled: !!selectedPlanId }
  );

  const handleSelectPlan = (planId: number) => {
    setSelectedPlanId(planId);
    onSelectPlan?.(planId);
    setIsOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Dropdown Trigger */}
      <div className="flex gap-2">
        <div className="flex-1">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between px-4 py-2 border border-border rounded-lg bg-background hover:bg-accent transition-colors"
          >
            <span className="text-sm font-medium">
              {selectedPlan ? `Plan: ${selectedPlan.diagnosis || "Untitled"}` : "Select Treatment Plan"}
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowNewPlanForm(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          New
        </Button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <Card className="p-4 space-y-2">
          {!plans || plans.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No treatment plans yet</p>
          ) : (
            plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => handleSelectPlan(plan.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedPlanId === plan.id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{plan.diagnosis || "Untitled Plan"}</p>
                    <p className="text-xs text-muted-foreground">{plan.treatmentApproach}</p>
                  </div>
                  {plan.goals && plan.goals.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {plan.goals.length} goals
                    </Badge>
                  )}
                </div>
              </button>
            ))
          )}
        </Card>
      )}

      {/* Selected Plan Details */}
      {selectedPlan && (
        <Card className="p-4 space-y-4">
          <div>
            <h3 className="font-semibold text-lg">{selectedPlan.diagnosis || "Treatment Plan"}</h3>
            {selectedPlan.treatmentApproach && (
              <p className="text-sm text-muted-foreground mt-1">{selectedPlan.treatmentApproach}</p>
            )}
          </div>

          {/* Goals by Type */}
          <div className="space-y-4">
            {/* Short-term Goals */}
            <GoalsSection
              title="Short-term Goals"
              goals={selectedPlan.goals?.filter((g) => g.goalType === "short_term") || []}
              type="short_term"
              treatmentPlanId={selectedPlan.id}
            />

            {/* Long-term Goals */}
            <GoalsSection
              title="Long-term Goals"
              goals={selectedPlan.goals?.filter((g) => g.goalType === "long_term") || []}
              type="long_term"
              treatmentPlanId={selectedPlan.id}
            />
          </div>

          {selectedPlan.notes && (
            <div className="pt-4 border-t">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Notes</p>
              <p className="text-sm">{selectedPlan.notes}</p>
            </div>
          )}
        </Card>
      )}

      {/* New Plan Form */}
      {showNewPlanForm && (
        <NewTreatmentPlanForm
          patientId={patientId}
          appointmentId={appointmentId}
          onClose={() => setShowNewPlanForm(false)}
        />
      )}
    </div>
  );
}

interface GoalsSectionProps {
  title: string;
  goals: any[];
  type: "short_term" | "long_term";
  treatmentPlanId: number;
}

function GoalsSection({ title, goals, type, treatmentPlanId }: GoalsSectionProps) {
  return (
    <div>
      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
        {title}
        <Badge variant="outline" className="text-xs">
          {goals.length}
        </Badge>
      </h4>
      {goals.length === 0 ? (
        <p className="text-xs text-muted-foreground">No {type.replace("_", " ")} goals yet</p>
      ) : (
        <div className="space-y-2">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
}

function GoalCard({ goal }: { goal: any }) {
  const statusColors: Record<string, string> = {
    not_started: "bg-gray-100 text-gray-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    on_hold: "bg-yellow-100 text-yellow-800",
  };

  return (
    <div className="p-3 bg-muted rounded-lg space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium flex-1">{goal.goal}</p>
        <Badge className={`text-xs ${statusColors[goal.status] || statusColors.not_started}`}>
          {goal.status.replace("_", " ")}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">Progress</span>
          <span className="text-xs font-semibold">{goal.progress || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${goal.progress || 0}%` }}
          />
        </div>
      </div>

      {/* Target Date */}
      {goal.targetDate && (
        <p className="text-xs text-muted-foreground">
          Target: {new Date(goal.targetDate).toLocaleDateString()}
        </p>
      )}

      {/* Notes */}
      {goal.notes && (
        <p className="text-xs text-muted-foreground italic">{goal.notes}</p>
      )}
    </div>
  );
}

interface NewTreatmentPlanFormProps {
  patientId?: number;
  appointmentId?: number;
  onClose: () => void;
}

function NewTreatmentPlanForm({ patientId, appointmentId, onClose }: NewTreatmentPlanFormProps) {
  const [diagnosis, setDiagnosis] = useState("");
  const [approach, setApproach] = useState("");

  const createMutation = trpc.treatmentPlans.create.useMutation({
    onSuccess: () => {
      onClose();
      setDiagnosis("");
      setApproach("");
    },
  });

  const handleSubmit = () => {
    if (!diagnosis.trim() || !patientId || !appointmentId) return;

    createMutation.mutate({
      appointmentId,
      patientId,
      diagnosis,
      treatmentApproach: approach,
    });
  };

  return (
    <Card className="p-4 space-y-4 bg-accent">
      <h4 className="font-semibold">Create New Treatment Plan</h4>

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Diagnosis</label>
          <input
            type="text"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="e.g., Major Depressive Disorder"
            className="w-full mt-1 px-3 py-2 border border-border rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Treatment Approach</label>
          <input
            type="text"
            value={approach}
            onChange={(e) => setApproach(e.target.value)}
            placeholder="e.g., Cognitive Behavioral Therapy"
            className="w-full mt-1 px-3 py-2 border border-border rounded-lg text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={!diagnosis.trim() || createMutation.isPending}
        >
          {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
        </Button>
      </div>
    </Card>
  );
}
