import React, { useState } from "react";
import { ChevronDown, Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SPECIALTY_LIST } from "@shared/specialtiesAndConditions";
import { toast } from "sonner";

interface ProviderRegistrationMultiSpecialtyProps {
  onSubmit?: (data: ProviderSpecialtyData) => void;
  isLoading?: boolean;
}

export interface ProviderSpecialtyData {
  primarySpecialty: string;
  secondarySpecialties: string[];
  visitMode: "telehealth_only" | "in_person_only" | "both";
  inPersonAddress?: string;
}

export function ProviderRegistrationMultiSpecialty({
  onSubmit,
  isLoading = false,
}: ProviderRegistrationMultiSpecialtyProps) {
  const [primarySpecialty, setPrimarySpecialty] = useState<string>("");
  const [secondarySpecialties, setSecondarySpecialties] = useState<string[]>([]);
  const [visitMode, setVisitMode] = useState<"telehealth_only" | "in_person_only" | "both">("both");
  const [inPersonAddress, setInPersonAddress] = useState("");
  const [showPrimaryDropdown, setShowPrimaryDropdown] = useState(false);
  const [showSecondaryDropdown, setShowSecondaryDropdown] = useState(false);

  // Filter out already selected specialties from secondary options
  const availableSecondarySpecialties = SPECIALTY_LIST.filter(
    (s: any) => s.name !== primarySpecialty && !secondarySpecialties.includes(s.name)
  );

  const handleAddSecondary = (specialty: string) => {
    if (secondarySpecialties.length < 3) {
      setSecondarySpecialties([...secondarySpecialties, specialty]);
      setShowSecondaryDropdown(false);
    } else {
      toast.error("You can only select up to 3 secondary specialties");
    }
  };

  const handleRemoveSecondary = (specialty: string) => {
    setSecondarySpecialties(
      secondarySpecialties.filter((s) => s !== specialty)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!primarySpecialty) {
      toast.error("Please select a primary specialty");
      return;
    }

    if ((visitMode === "in_person_only" || visitMode === "both") && !inPersonAddress) {
      toast.error("Please provide an in-person address");
      return;
    }

    const data: ProviderSpecialtyData = {
      primarySpecialty,
      secondarySpecialties,
      visitMode,
      inPersonAddress: inPersonAddress || undefined,
    };

    onSubmit?.(data);
  };

  const getPrimarySpecialtyData = () => {
    return SPECIALTY_LIST.find((s: any) => s.name === primarySpecialty);
  };

  return (
    <Card className="w-full max-w-2xl p-6">
      <div className="mb-6">
        <h3 className="text-2xl font-bold mb-2">Your Specialties</h3>
        <p className="text-gray-600">
          Select your primary specialty and up to 3 secondary specialties
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Primary Specialty */}
        <div>
          <label className="block text-sm font-semibold mb-2">
            Primary Specialty <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPrimaryDropdown(!showPrimaryDropdown)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left flex justify-between items-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <span className={primarySpecialty ? "text-gray-900" : "text-gray-500"}>
                {primarySpecialty || "Select your primary specialty"}
              </span>
              <ChevronDown size={20} />
            </button>

            {showPrimaryDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                {SPECIALTY_LIST.map((specialty: any) => (
                  <button
                    key={specialty.name}
                    type="button"
                    onClick={() => {
                      setPrimarySpecialty(specialty.name);
                      setShowPrimaryDropdown(false);
                      // Clear secondary specialties if they include the new primary
                      setSecondarySpecialties(
                        secondarySpecialties.filter((s) => s !== specialty.name)
                      );
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-teal-50 flex items-center gap-3 border-b last:border-b-0"
                  >
                    <span className="text-2xl">{specialty.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">
                        {specialty.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {specialty.category}
                      </div>
                    </div>
                    {primarySpecialty === specialty.name && (
                      <Check size={20} className="text-teal-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {primarySpecialty && (
            <div className="mt-2 p-3 bg-teal-50 rounded-lg border border-teal-200">
              <p className="text-sm text-teal-700">
                <strong>Conditions you can treat:</strong>{" "}
                {getPrimarySpecialtyData()?.conditions.slice(0, 3).join(", ")}
                {(getPrimarySpecialtyData()?.conditions.length || 0) > 3 && "..."}
              </p>
            </div>
          )}
        </div>

        {/* Secondary Specialties */}
        <div>
          <label className="block text-sm font-semibold mb-2">
            Secondary Specialties ({secondarySpecialties.length}/3)
          </label>

          {/* Selected Secondary Specialties */}
          {secondarySpecialties.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {secondarySpecialties.map((specialty) => (
                <div
                  key={specialty}
                  className="flex items-center gap-2 bg-teal-100 text-teal-700 px-3 py-1 rounded-full"
                >
                  <span>{specialty}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSecondary(specialty)}
                    className="hover:bg-teal-200 rounded-full p-0.5"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Secondary Specialty Button */}
          {secondarySpecialties.length < 3 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSecondaryDropdown(!showSecondaryDropdown)}
                className="w-full px-4 py-2 border border-dashed border-gray-300 rounded-lg text-left flex justify-between items-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <span className="text-gray-500 flex items-center gap-2">
                  <Plus size={18} />
                  Add secondary specialty
                </span>
                <ChevronDown size={20} />
              </button>

              {showSecondaryDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  {availableSecondarySpecialties.length > 0 ? (
                    availableSecondarySpecialties.map((specialty: any) => (
                      <button
                        key={specialty.name}
                        type="button"
                        onClick={() => handleAddSecondary(specialty.name)}
                        className="w-full px-4 py-3 text-left hover:bg-teal-50 flex items-center gap-3 border-b last:border-b-0"
                      >
                        <span className="text-2xl">{specialty.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">
                            {specialty.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {specialty.category}
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-gray-500 text-sm">
                      No more specialties available
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Visit Mode */}
        <div>
          <label className="block text-sm font-semibold mb-3">
            How do you provide services? <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {[
              {
                value: "telehealth_only",
                label: "Telehealth Only (Video/Phone)",
                icon: "📹",
              },
              {
                value: "in_person_only",
                label: "In-Person Only",
                icon: "🏥",
              },
              {
                value: "both",
                label: "Both Telehealth & In-Person",
                icon: "🔄",
              },
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="radio"
                  name="visitMode"
                  value={option.value}
                  checked={visitMode === option.value}
                  onChange={(e) =>
                    setVisitMode(e.target.value as typeof visitMode)
                  }
                  className="w-4 h-4 text-teal-600"
                />
                <span className="text-2xl">{option.icon}</span>
                <span className="font-semibold text-gray-900">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* In-Person Address              (visitMode === "in_person_only" || visitMode === "both") &&
          <div>
            <label className="block text-sm font-semibold mb-2">
              In-Person Address <span className="text-red-500">*</span>
            </label>
            <textarea
              value={inPersonAddress}
              onChange={(e) => setInPersonAddress(e.target.value)}
              placeholder="Enter your clinic/office address"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-20"
              required={visitMode !== "telehealth_only"}
            />
          </div>
        )}

        {/* Summary */}
        {primarySpecialty && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-700">
              <strong>Summary:</strong> You'll be listed as a{" "}
              <strong>{primarySpecialty}</strong>
              {secondarySpecialties.length > 0 && (
                <>
                  {" "}
                  specialist with expertise in{" "}
                  <strong>{secondarySpecialties.join(", ")}</strong>
                </>
              )}
              . Patients can book{" "}
              <strong>
                {visitMode === "telehealth_only"
                  ? "telehealth sessions"
                  : visitMode === "in_person_only"
                  ? "in-person appointments"
                  : "both telehealth and in-person appointments"}
              </strong>
              .
            </p>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading || !primarySpecialty}
          className="w-full bg-teal-600 hover:bg-teal-700 text-white"
        >
          {isLoading ? "Saving..." : "Continue"}
        </Button>
      </form>
    </Card>
  );
}
