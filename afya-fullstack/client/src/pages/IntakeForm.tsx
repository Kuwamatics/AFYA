import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  User, Heart, Shield, Stethoscope, CheckCircle2,
  ChevronRight, ChevronLeft, AlertTriangle, Phone, MapPin,
  Calendar, Pill, FileText, Lock
} from "lucide-react";
import { KENYA_INSURANCE_PROVIDERS } from "@/lib/insuranceProviders";
import { PROVIDER_TYPES, SERVICE_OFFERINGS } from "../../../shared/providerTypes";
import { SPECIALTIES } from "../../../shared/specialtiesAndConditions";

const KENYA_COUNTIES = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Malindi",
  "Kitale", "Garissa", "Kakamega", "Nyeri", "Meru", "Embu", "Machakos",
  "Kilifi", "Kwale", "Lamu", "Tana River", "Isiolo", "Marsabit", "Mandera",
  "Wajir", "Turkana", "West Pokot", "Samburu", "Trans Nzoia", "Uasin Gishu",
  "Elgeyo-Marakwet", "Nandi", "Baringo", "Laikipia", "Nakuru", "Narok",
  "Kajiado", "Kericho", "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia",
  "Siaya", "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Kirinyaga",
  "Murang'a", "Kiambu", "Nyandarua", "Nyeri", "Laikipia", "Tharaka-Nithi",
  "Meru", "Embu", "Kitui", "Machakos", "Makueni", "Taita-Taveta"
];

const SYMPTOM_OPTIONS = [
  "Anxiety / Worry", "Depression / Low Mood", "Panic Attacks", "Sleep Problems",
  "Mood Swings", "Anger / Irritability", "Trauma / Flashbacks", "Grief / Loss",
  "Relationship Problems", "Work / School Stress", "Eating Concerns", "Substance Use",
  "Self-Harm Thoughts", "Hallucinations", "Memory Problems", "Chronic Pain",
  "Fatigue / Low Energy", "Concentration Difficulties", "Social Withdrawal", "Other"
];

const MEDICAL_CONDITIONS = [
  "Diabetes", "Hypertension", "Heart Disease", "Asthma", "HIV/AIDS",
  "Cancer", "Epilepsy", "Arthritis", "Thyroid Disorder", "Kidney Disease",
  "Liver Disease", "Stroke", "Parkinson's", "Dementia", "Chronic Pain", "None"
];

const STEPS = [
  { id: 1, title: "Personal Information", icon: User, description: "Basic details about you" },
  { id: 2, title: "Emergency Contact", icon: Phone, description: "Who to contact in an emergency" },
  { id: 3, title: "Health History", icon: Heart, description: "Your medical background" },
  { id: 4, title: "Insurance & Coverage", icon: Shield, description: "Your insurance information" },
  { id: 5, title: "Care Preferences", icon: Stethoscope, description: "What kind of care you need" },
  { id: 6, title: "Consent & Sign", icon: Lock, description: "Review and sign your intake form" },
];

export default function IntakeForm() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({
    fullName: "", dateOfBirth: "", gender: "" as string, phone: "", email: "",
    address: "", county: "",
    emergencyName: "", emergencyRelationship: "", emergencyPhone: "",
    primaryConcern: "", selectedSpecialty: "", selectedConditions: [] as string[], symptomDuration: "",
    previousTherapy: false, previousTherapyDetails: "", currentMedications: "",
    allergies: "", medicalConditions: [] as string[],
    substanceUse: "none" as string, suicidalThoughts: false,
    hasInsurance: false, insuranceProvider: "", insuranceMemberNumber: "", insurancePolicyHolder: "",
    preferredProviderType: "", preferredSessionType: "either" as string,
    preferredLanguage: "English", servicesNeeded: [] as string[],
    consentToTreatment: false, consentToPrivacyPolicy: false, consentToTelehealth: false,
    signature: "",
  });

  const { data: existingForm } = trpc.intake.get.useQuery(undefined, { enabled: isAuthenticated });
  const saveMutation = trpc.intake.save.useMutation();

  useEffect(() => {
    if (existingForm) {
      setForm(prev => ({
        ...prev,
        fullName: existingForm.fullName || "",
        dateOfBirth: existingForm.dateOfBirth || "",
        gender: existingForm.gender || "",
        phone: existingForm.phone || "",
        email: existingForm.email || "",
        address: existingForm.address || "",
        county: existingForm.county || "",
        emergencyName: existingForm.emergencyName || "",
        emergencyRelationship: existingForm.emergencyRelationship || "",
        emergencyPhone: existingForm.emergencyPhone || "",
        primaryConcern: existingForm.primaryConcern || "",
        selectedSpecialty: "",
        selectedConditions: existingForm.currentSymptoms ? JSON.parse(existingForm.currentSymptoms) : [],
        symptomDuration: existingForm.symptomDuration || "",
        previousTherapy: existingForm.previousTherapy || false,
        previousTherapyDetails: existingForm.previousTherapyDetails || "",
        currentMedications: existingForm.currentMedications || "",
        allergies: existingForm.allergies || "",
        medicalConditions: existingForm.medicalConditions ? JSON.parse(existingForm.medicalConditions) : [],
        substanceUse: existingForm.substanceUse || "none",
        suicidalThoughts: existingForm.suicidalThoughts || false,
        hasInsurance: existingForm.hasInsurance || false,
        insuranceProvider: existingForm.insuranceProvider || "",
        insuranceMemberNumber: existingForm.insuranceMemberNumber || "",
        insurancePolicyHolder: existingForm.insurancePolicyHolder || "",
        preferredProviderType: existingForm.preferredProviderType || "",
        preferredSessionType: existingForm.preferredSessionType || "either",
        preferredLanguage: existingForm.preferredLanguage || "English",
        servicesNeeded: existingForm.servicesNeeded ? JSON.parse(existingForm.servicesNeeded) : [],
        consentToTreatment: existingForm.consentToTreatment || false,
        consentToPrivacyPolicy: existingForm.consentToPrivacyPolicy || false,
        consentToTelehealth: existingForm.consentToTelehealth || false,
        signature: existingForm.signature || "",
      }));
    }
  }, [existingForm]);

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      setForm(prev => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || (user as { phone?: string }).phone || "",
      }));
    }
  }, [user, loading, isAuthenticated]);

  const updateForm = (field: string, value: unknown) => setForm(prev => ({ ...prev, [field]: value }));

  const toggleArrayItem = (field: "selectedConditions" | "medicalConditions" | "servicesNeeded", item: string) => {
    setForm(prev => {
      const arr = prev[field] as string[];
      return { ...prev, [field]: arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item] };
    });
  };

  const saveProgress = async (isComplete = false) => {
    setIsSaving(true);
    try {
      await saveMutation.mutateAsync({
        ...form,
        gender: form.gender as "male" | "female" | "other" | "prefer_not_to_say" | undefined,
        substanceUse: form.substanceUse as "none" | "alcohol" | "tobacco" | "recreational_drugs" | "multiple",
        preferredSessionType: form.preferredSessionType as "video" | "in_person" | "either",
        currentSymptoms: JSON.stringify(form.selectedConditions),
        medicalConditions: JSON.stringify(form.medicalConditions),
        servicesNeeded: JSON.stringify(form.servicesNeeded),
        isComplete,
      });
      if (isComplete) {
        toast.success("Intake form completed! You're all set.");
        navigate("/dashboard/patient");
      } else {
        toast.success("Progress saved.");
      }
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const goNext = async () => {
    await saveProgress(false);
    if (currentStep < STEPS.length) setCurrentStep(s => s + 1);
  };

  const goBack = () => { if (currentStep > 1) setCurrentStep(s => s - 1); };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <Card className="max-w-md w-full mx-4">
        <CardHeader className="text-center">
          <CardTitle>Sign In Required</CardTitle>
          <CardDescription>Please sign in to complete your intake form.</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button onClick={() => window.location.href = getLoginUrl()}>Sign In</Button>
        </CardContent>
      </Card>
    </div>
  );

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;
  const StepIcon = STEPS[currentStep - 1].icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Patient Intake Form</h1>
              <p className="text-sm text-muted-foreground">Step {currentStep} of {STEPS.length} — {STEPS[currentStep - 1].title}</p>
            </div>
            <Badge variant={existingForm?.completedAt ? "default" : "secondary"}>
              {existingForm?.completedAt ? "✓ Completed" : "In Progress"}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
          {/* Step indicators */}
          <div className="flex justify-between mt-2">
            {STEPS.map(step => (
              <button
                key={step.id}
                onClick={() => setCurrentStep(step.id)}
                className={`flex flex-col items-center gap-0.5 text-xs transition-colors ${
                  step.id === currentStep ? "text-primary font-semibold" :
                  step.id < currentStep ? "text-emerald-600" : "text-muted-foreground"
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  step.id === currentStep ? "bg-primary text-white border-primary" :
                  step.id < currentStep ? "bg-emerald-500 text-white border-emerald-500" :
                  "bg-white border-gray-300 text-gray-400"
                }`}>
                  {step.id < currentStep ? "✓" : step.id}
                </div>
                <span className="hidden sm:block">{step.title.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <StepIcon className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-white">{STEPS[currentStep - 1].title}</CardTitle>
                <CardDescription className="text-white/80">{STEPS[currentStep - 1].description}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-5">

            {/* STEP 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Full Name *</Label>
                    <Input placeholder="Your full name" value={form.fullName} onChange={e => updateForm("fullName", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Date of Birth</Label>
                    <Input type="date" value={form.dateOfBirth} onChange={e => updateForm("dateOfBirth", e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Gender</Label>
                    <Select value={form.gender} onValueChange={v => updateForm("gender", v)}>
                      <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone Number</Label>
                    <Input placeholder="+254 7XX XXX XXX" value={form.phone} onChange={e => updateForm("phone", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input type="email" placeholder="your@email.com" value={form.email} onChange={e => updateForm("email", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Physical Address</Label>
                  <Textarea placeholder="Street address, apartment, etc." value={form.address} onChange={e => updateForm("address", e.target.value)} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>County</Label>
                  <Select value={form.county} onValueChange={v => updateForm("county", v)}>
                    <SelectTrigger><SelectValue placeholder="Select your county" /></SelectTrigger>
                    <SelectContent className="max-h-60">
                      {KENYA_COUNTIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* STEP 2: Emergency Contact */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-amber-800">This person will be contacted in case of a mental health emergency.</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Emergency Contact Name *</Label>
                  <Input placeholder="Full name" value={form.emergencyName} onChange={e => updateForm("emergencyName", e.target.value)} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Relationship</Label>
                    <Select value={form.emergencyRelationship} onValueChange={v => updateForm("emergencyRelationship", v)}>
                      <SelectTrigger><SelectValue placeholder="Select relationship" /></SelectTrigger>
                      <SelectContent>
                        {["Spouse/Partner", "Parent", "Sibling", "Child", "Friend", "Colleague", "Other"].map(r =>
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone Number *</Label>
                    <Input placeholder="+254 7XX XXX XXX" value={form.emergencyPhone} onChange={e => updateForm("emergencyPhone", e.target.value)} />
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-red-800 mb-1">Crisis Resources in Kenya</p>
                  <p className="text-xs text-red-700">Befrienders Kenya: <strong>+254 722 178 177</strong></p>
                  <p className="text-xs text-red-700">Emergency: <strong>999 / 112</strong></p>
                </div>
              </div>
            )}

            {/* STEP 3: Health History */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label>Primary Reason for Seeking Care *</Label>
                  <Textarea
                    placeholder="Describe what brings you to seek care today..."
                    value={form.primaryConcern}
                    onChange={e => updateForm("primaryConcern", e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Specialty & Conditions *</Label>
                  <Select value={form.selectedSpecialty} onValueChange={v => updateForm("selectedSpecialty", v)}>
                    <SelectTrigger><SelectValue placeholder="Select a specialty" /></SelectTrigger>
                    <SelectContent>
                      {Object.values(SPECIALTIES).map(specialty => (
                        <SelectItem key={specialty.id} value={specialty.id}>
                          {specialty.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {form.selectedSpecialty && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Select Conditions (from {SPECIALTIES[form.selectedSpecialty as keyof typeof SPECIALTIES]?.name})</Label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const allConditionIds = SPECIALTIES[form.selectedSpecialty as keyof typeof SPECIALTIES]?.conditions.map(c => c.id) || [];
                            updateForm("selectedConditions", allConditionIds);
                          }}
                          className="text-xs px-2 py-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => updateForm("selectedConditions", [])}
                          className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SPECIALTIES[form.selectedSpecialty as keyof typeof SPECIALTIES]?.conditions.map(condition => (
                        <label key={condition.id} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                          form.selectedConditions.includes(condition.id) ? "bg-emerald-50 border-emerald-400 text-emerald-800" : "border-gray-200 hover:border-gray-300"
                        }`}>
                          <Checkbox
                            checked={form.selectedConditions.includes(condition.id)}
                            onCheckedChange={() => toggleArrayItem("selectedConditions", condition.id)}
                          />
                          <div className="flex-1">
                            <div className="font-medium">{condition.name}</div>
                            <div className="text-xs text-gray-500">
                              {condition.supportsTelehealth && condition.supportsInPerson ? "Telehealth & In-person" : condition.supportsTelehealth ? "Telehealth only" : "In-person only"}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>How long have you had these symptoms?</Label>
                  <Select value={form.symptomDuration} onValueChange={v => updateForm("symptomDuration", v)}>
                    <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                    <SelectContent>
                      {["Less than 1 week", "1–2 weeks", "2–4 weeks", "1–3 months", "3–6 months", "6–12 months", "More than 1 year"].map(d =>
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox checked={form.previousTherapy} onCheckedChange={v => updateForm("previousTherapy", !!v)} />
                    <Label className="cursor-pointer">Have you received therapy or counselling before?</Label>
                  </div>
                  {form.previousTherapy && (
                    <Textarea placeholder="Briefly describe your previous therapy experience..." value={form.previousTherapyDetails} onChange={e => updateForm("previousTherapyDetails", e.target.value)} rows={2} />
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Current Medications (if any)</Label>
                  <Textarea placeholder="List any medications you are currently taking..." value={form.currentMedications} onChange={e => updateForm("currentMedications", e.target.value)} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>Known Allergies</Label>
                  <Input placeholder="e.g. Penicillin, Latex, None" value={form.allergies} onChange={e => updateForm("allergies", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Existing Medical Conditions</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {MEDICAL_CONDITIONS.map(cond => (
                      <label key={cond} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                        form.medicalConditions.includes(cond) ? "bg-emerald-50 border-emerald-400 text-emerald-800" : "border-gray-200 hover:border-gray-300"
                      }`}>
                        <Checkbox checked={form.medicalConditions.includes(cond)} onCheckedChange={() => toggleArrayItem("medicalConditions", cond)} />
                        {cond}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Substance Use</Label>
                  <Select value={form.substanceUse} onValueChange={v => updateForm("substanceUse", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="alcohol">Alcohol</SelectItem>
                      <SelectItem value="tobacco">Tobacco / Smoking</SelectItem>
                      <SelectItem value="recreational_drugs">Recreational Drugs</SelectItem>
                      <SelectItem value="multiple">Multiple substances</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox checked={form.suicidalThoughts} onCheckedChange={v => updateForm("suicidalThoughts", !!v)} />
                    <Label className="cursor-pointer text-red-800 font-medium">I am currently experiencing thoughts of self-harm or suicide</Label>
                  </div>
                  {form.suicidalThoughts && (
                    <p className="text-xs text-red-700 pl-6">Please contact Befrienders Kenya immediately: <strong>+254 722 178 177</strong> or Emergency: <strong>999</strong></p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: Insurance */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <Checkbox checked={form.hasInsurance} onCheckedChange={v => updateForm("hasInsurance", !!v)} />
                  <Label className="cursor-pointer text-blue-800 font-medium">I have health insurance coverage</Label>
                </div>
                {form.hasInsurance && (
                  <div className="space-y-4 pl-2">
                    <div className="space-y-1.5">
                      <Label>Insurance Provider</Label>
                      <Select value={form.insuranceProvider} onValueChange={v => updateForm("insuranceProvider", v)}>
                        <SelectTrigger><SelectValue placeholder="Select your insurance provider" /></SelectTrigger>
                        <SelectContent className="max-h-72">
                          {KENYA_INSURANCE_PROVIDERS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Member Number / Policy Number</Label>
                        <Input placeholder="e.g. NHIF-12345678" value={form.insuranceMemberNumber} onChange={e => updateForm("insuranceMemberNumber", e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Policy Holder Name</Label>
                        <Input placeholder="Name on the insurance card" value={form.insurancePolicyHolder} onChange={e => updateForm("insurancePolicyHolder", e.target.value)} />
                      </div>
                    </div>
                  </div>
                )}
                {!form.hasInsurance && (
                  <div className="bg-gray-50 rounded-lg p-4 text-sm text-muted-foreground">
                    <p className="font-medium text-gray-700 mb-1">No insurance? No problem.</p>
                    <p>You can pay directly via <strong>M-Pesa</strong>, card, or bank transfer. Sessions start at <strong>KES 3,500</strong>.</p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: Care Preferences */}
            {currentStep === 5 && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label>Preferred Provider Type</Label>
                  <Select value={form.preferredProviderType} onValueChange={v => updateForm("preferredProviderType", v)}>
                    <SelectTrigger><SelectValue placeholder="Select preferred provider" /></SelectTrigger>
                    <SelectContent>
                      {PROVIDER_TYPES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Preferred Session Type</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: "video", label: "Video (Online)", icon: "🎥" },
                      { value: "in_person", label: "In Person", icon: "🏥" },
                      { value: "either", label: "Either is fine", icon: "✓" },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateForm("preferredSessionType", opt.value)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
                          form.preferredSessionType === opt.value
                            ? "border-primary bg-primary/5 text-primary font-semibold"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="text-xl mb-1">{opt.icon}</div>
                        <div className="text-xs">{opt.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Preferred Language</Label>
                  <Select value={form.preferredLanguage} onValueChange={v => updateForm("preferredLanguage", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["English", "Swahili / Kiswahili", "Kikuyu", "Luo", "Kamba", "Kalenjin", "Luhya", "Other"].map(l =>
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Services You Need (select all that apply)</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SERVICE_OFFERINGS.map(svc => (
                      <label key={svc.value} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                        form.servicesNeeded.includes(svc.value) ? "bg-emerald-50 border-emerald-400 text-emerald-800" : "border-gray-200 hover:border-gray-300"
                      }`}>
                        <Checkbox checked={form.servicesNeeded.includes(svc.value)} onCheckedChange={() => toggleArrayItem("servicesNeeded", svc.value)} />
                        {svc.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Consent */}
            {currentStep === 6 && (
              <div className="space-y-5">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <h3 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Review Your Information</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{form.fullName || "—"}</span></div>
                    <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{form.phone || "—"}</span></div>
                    <div><span className="text-muted-foreground">County:</span> <span className="font-medium">{form.county || "—"}</span></div>
                    <div><span className="text-muted-foreground">Insurance:</span> <span className="font-medium">{form.hasInsurance ? form.insuranceProvider || "Yes" : "No"}</span></div>
                    <div><span className="text-muted-foreground">Conditions:</span> <span className="font-medium">{form.selectedConditions.length > 0 ? `${form.selectedConditions.length} selected` : "None"}</span></div>
                    <div><span className="text-muted-foreground">Services:</span> <span className="font-medium">{form.servicesNeeded.length > 0 ? `${form.servicesNeeded.length} selected` : "None"}</span></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Consent & Agreements</h3>
                  {[
                    { field: "consentToTreatment", label: "I consent to receive mental health and wellness care through AFYA and understand that this does not replace emergency services." },
                    { field: "consentToPrivacyPolicy", label: "I have read and agree to the AFYA Privacy Policy. My information will be kept confidential and only shared with my care providers." },
                    { field: "consentToTelehealth", label: "I consent to telehealth/video consultations and understand the limitations of remote care." },
                  ].map(item => (
                    <label key={item.field} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      form[item.field as keyof typeof form] ? "bg-emerald-50 border-emerald-300" : "border-gray-200 hover:border-gray-300"
                    }`}>
                      <Checkbox
                        checked={!!form[item.field as keyof typeof form]}
                        onCheckedChange={v => updateForm(item.field, !!v)}
                        className="mt-0.5"
                      />
                      <span className="text-sm text-gray-700">{item.label}</span>
                    </label>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label>Electronic Signature *</Label>
                  <p className="text-xs text-muted-foreground">Type your full name as your electronic signature</p>
                  <Input
                    placeholder="Type your full name to sign"
                    value={form.signature}
                    onChange={e => updateForm("signature", e.target.value)}
                    className="font-serif italic text-lg"
                  />
                </div>

                {(!form.consentToTreatment || !form.consentToPrivacyPolicy || !form.signature) && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                    Please check all consent boxes and provide your signature to complete the form.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button variant="outline" onClick={goBack} disabled={currentStep === 1} className="gap-2">
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => saveProgress(false)} disabled={isSaving} className="text-sm">
              {isSaving ? "Saving..." : "Save Progress"}
            </Button>
            {currentStep < STEPS.length ? (
              <Button onClick={goNext} disabled={isSaving} className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={() => saveProgress(true)}
                disabled={isSaving || !form.consentToTreatment || !form.consentToPrivacyPolicy || !form.signature}
                className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSaving ? "Submitting..." : "Complete Intake Form"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
