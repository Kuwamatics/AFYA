import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SPECIALTIES, Specialty } from "../../../shared/specialties";

interface SpecialtyAccordionProps {
  selectedSpecialties?: string[];
  onSpecialtySelect?: (specialtyId: string) => void;
  displayMode?: "view" | "select"; // "view" for displaying, "select" for filtering
  compact?: boolean; // Compact mode for provider cards
}

function SpecialtyAccordion({
  selectedSpecialties = [],
  onSpecialtySelect,
  displayMode = "view",
  compact = false,
}: SpecialtyAccordionProps) {
  const [expandedSpecialties, setExpandedSpecialties] = useState<Set<string>>(
    new Set()
  );

  const toggleSpecialty = (specialtyId: string) => {
    const newExpanded = new Set(expandedSpecialties);
    if (newExpanded.has(specialtyId)) {
      newExpanded.delete(specialtyId);
    } else {
      newExpanded.add(specialtyId);
    }
    setExpandedSpecialties(newExpanded);
  };

  const handleSpecialtySelect = (specialtyId: string) => {
    if (onSpecialtySelect) {
      onSpecialtySelect(specialtyId);
    }
  };

  if (compact) {
    // Compact mode - show as tags/badges
    return (
      <div className="flex flex-wrap gap-2">
        {SPECIALTIES.map((specialty) => (
          <Badge
            key={specialty.id}
            variant={
              selectedSpecialties.includes(specialty.id)
                ? "default"
                : "secondary"
            }
            className="cursor-pointer"
            onClick={() => handleSpecialtySelect(specialty.id)}
          >
            {specialty.name}
          </Badge>
        ))}
      </div>
    );
  }

  // Full accordion mode
  return (
    <div className="w-full space-y-2">
      {SPECIALTIES.map((specialty) => (
        <div
          key={specialty.id}
          className="border border-border rounded-lg overflow-hidden"
        >
          {/* Specialty Header */}
          <button
            onClick={() => toggleSpecialty(specialty.id)}
            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-foreground">{specialty.name}</h3>
              <p className="text-sm text-muted-foreground">
                {specialty.description}
              </p>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-muted-foreground transition-transform ${
                expandedSpecialties.has(specialty.id) ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Conditions List */}
          {expandedSpecialties.has(specialty.id) && (
            <div className="border-t border-border bg-muted/30 p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {specialty.conditions.map((condition) => (
                  <div
                    key={condition.id}
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted transition-colors"
                  >
                    {displayMode === "select" && (
                      <input
                        type="checkbox"
                        id={`condition-${condition.id}`}
                        className="w-4 h-4 rounded border-border"
                        onChange={() => handleSpecialtySelect(specialty.id)}
                      />
                    )}
                    <label
                      htmlFor={`condition-${condition.id}`}
                      className="flex-1 text-sm font-medium cursor-pointer"
                    >
                      {condition.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Compact specialty display component for provider profiles
 * Shows specialties as expandable badges
 */
export function SpecialtyBadges({
  specialties,
}: {
  specialties: string[];
}) {
  const [expandedSpecialty, setExpandedSpecialty] = useState<string | null>(
    null
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {specialties.map((specialtyId) => {
          const specialty = SPECIALTIES.find((s) => s.id === specialtyId);
          if (!specialty) return null;

          const isExpanded = expandedSpecialty === specialtyId;

          return (
            <div key={specialtyId}>
              <Badge
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() =>
                  setExpandedSpecialty(isExpanded ? null : specialtyId)
                }
              >
                {specialty.name}
                <ChevronDown
                  className={`w-3 h-3 ml-1 transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              </Badge>

              {/* Expanded conditions */}
              {isExpanded && (
                <div className="mt-2 p-3 bg-muted rounded-lg border border-border">
                  <h4 className="text-sm font-semibold mb-2">
                    Conditions treated:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {specialty.conditions.map((condition) => (
                      <div
                        key={condition.id}
                        className="text-sm text-muted-foreground flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {condition.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Specialty dropdown for search/filter
 */
export function SpecialtyDropdown({
  value,
  onChange,
  placeholder = "Select specialty...",
}: {
  value: string[];
  onChange: (specialties: string[]) => void;
  placeholder?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSpecialty = (specialtyId: string) => {
    if (value.includes(specialtyId)) {
      onChange(value.filter((id) => id !== specialtyId));
    } else {
      onChange([...value, specialtyId]);
    }
  };

  return (
    <div className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 text-left border border-border rounded-lg hover:bg-muted/50 transition-colors flex items-center justify-between"
      >
        <span className="text-sm">
          {value.length > 0
            ? `${value.length} specialty(ies) selected`
            : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {SPECIALTIES.map((specialty) => (
            <div key={specialty.id} className="border-b border-border last:border-b-0">
              <button
                onClick={() => toggleSpecialty(specialty.id)}
                className="w-full px-4 py-3 text-left hover:bg-muted transition-colors flex items-start gap-3"
              >
                <input
                  type="checkbox"
                  checked={value.includes(specialty.id)}
                  onChange={() => {}}
                  className="w-4 h-4 mt-1 rounded border-border"
                />
                <div className="flex-1">
                  <p className="font-medium text-sm">{specialty.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {specialty.description}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpecialtyAccordion;
export { SpecialtyAccordion };
