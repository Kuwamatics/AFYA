import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import { Plus, Trash2, Loader2, CheckCircle, Brain, ChevronDown, X, Search } from "lucide-react";
import { PROVIDER_TYPES, AGE_GROUPS, SERVICE_OFFERINGS_BY_CATEGORY } from "../../../shared/providerTypes";
import { SpecialtyAccordion } from "@/components/SpecialtyAccordion";


interface Credential {
  title: string;
  institution: string;
  year: string;
}

export default function PsychiatristRegister() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();

  const { data: specs } = trpc.specializations.list.useQuery();
  const registerMutation = trpc.psychiatrist.register.useMutation();

  const [specSearch, setSpecSearch] = useState("");
  const [specDropdownOpen, setSpecDropdownOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const toggleService = (v: string) => setSelectedServices((prev) => prev.includes(v) ? prev.filter((s) => s !== v) : [...prev, v]);

  const [form, setForm] = useState({
    bio: "",
    licenseNumber: "",
    yearsOfExperience: "",
    sessionFeeKes: "3500",
    sessionFeeUsd: "",
    sessionDurationMinutes: "60",
    location: "",
    timeZone: "UTC",
    isAvailableOnline: true,
    isAvailableInPerson: false,
    isNonEmergencyOnly: true,
    providerType: "psychiatrist" as string,
    patientAgeGroups: "both" as string,
    languages: ["English"],
  });

  const [selectedSpecs, setSelectedSpecs] = useState<number[]>([]);
  const [selectedMedicalSpecialties, setSelectedMedicalSpecialties] = useState<string[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([{ title: "", institution: "", year: "" }]);
  const [submitted, setSubmitted] = useState(false);

  const toggleSpec = (id: number) => {
    setSelectedSpecs((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const addCredential = () => setCredentials((prev) => [...prev, { title: "", institution: "", year: "" }]);
  const removeCredential = (i: number) => setCredentials((prev) => prev.filter((_, idx) => idx !== i));
  const updateCredential = (i: number, field: keyof Credential, value: string) => {
    setCredentials((prev) => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSpecs.length === 0) {
      toast.error("Please select at least one specialization.");
      return;
    }
    if (form.bio.length < 50) {
      toast.error("Bio must be at least 50 characters.");
      return;
    }

    try {
      await registerMutation.mutateAsync({
        bio: form.bio,
        licenseNumber: form.licenseNumber,
        yearsOfExperience: parseInt(form.yearsOfExperience) || 0,
        sessionFeeKes: parseFloat(form.sessionFeeKes) || 0,
        sessionFeeUsd: parseFloat(form.sessionFeeUsd) || 0,
        sessionDurationMinutes: parseInt(form.sessionDurationMinutes) || 60,
        location: form.location || undefined,
        timeZone: form.timeZone,
        isAvailableOnline: form.isAvailableOnline,
        isAvailableInPerson: form.isAvailableInPerson,
        providerType: form.providerType as "psychiatrist" | "psychologist" | "clinical_officer" | "therapist" | "nurse" | "cna" | "physical_therapist" | "occupational_therapist" | "nurse_aid",
        serviceOfferings: selectedServices.length > 0 ? selectedServices : undefined,
        patientAgeGroups: form.patientAgeGroups as "adults" | "children" | "both",
        isNonEmergencyOnly: form.isNonEmergencyOnly,
        languages: form.languages,
        specializationIds: selectedSpecs,
        medicalSpecialties: selectedMedicalSpecialties.length > 0 ? selectedMedicalSpecialties : undefined,
        credentials: credentials.filter((c) => c.title).map((c) => ({
          title: c.title,
          institution: c.institution || undefined,
          year: c.year ? parseInt(c.year) : undefined,
        })),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message ?? "Registration failed. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <Brain className="w-16 h-16 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Sign In to Register</h2>
          <p className="text-muted-foreground mb-6">You need to be signed in to register as a psychiatrist.</p>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  if (user?.role === "psychiatrist") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Already Registered</h2>
          <p className="text-muted-foreground mb-6">You are already registered as a psychiatrist.</p>
          <Button onClick={() => navigate("/psychiatrist-dashboard")}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Application Submitted!</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Thank you for applying to join AFYA as a provider. Our team will review your application 
            and credentials. You will be notified once your profile is approved, typically within 2–3 business days.
          </p>
          <Button onClick={() => navigate("/")}>Return to Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="gradient-hero py-12">
        <div className="container text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Join as a Provider</h1>
          <p className="text-white/80 max-w-xl mx-auto">
            Register as a psychiatrist, therapist, nurse, or other care professional and start connecting with patients.
          </p>
        </div>
      </div>

      <div className="container py-10 max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Provider Type */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Provider Type <span className="text-destructive">*</span></CardTitle>
              <CardDescription>Select the type of care professional you are.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Dropdown selector */}
              <div>
                <Label htmlFor="providerType" className="mb-1.5 block">I am a... <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <select
                    id="providerType"
                    value={form.providerType}
                    onChange={(e) => setForm({ ...form, providerType: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  >
                    {PROVIDER_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>{pt.icon} {pt.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
                {/* Description of selected type */}
                {(() => {
                  const selected = PROVIDER_TYPES.find((p) => p.value === form.providerType);
                  return selected ? (
                    <p className="text-xs text-muted-foreground mt-1.5 px-1">{selected.description}</p>
                  ) : null;
                })()}
              </div>
              {/* Card grid for visual confirmation */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {PROVIDER_TYPES.map((pt) => (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => setForm({ ...form, providerType: pt.value })}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left transition-all ${
                      form.providerType === pt.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <span className="text-xl">{pt.icon}</span>
                    <p className={`font-medium text-xs leading-tight ${form.providerType === pt.value ? "text-primary" : "text-foreground"}`}>{pt.label}</p>
                  </button>
                ))}
              </div>

              <div>
                <Label className="mb-2 block">Patients Served <span className="text-destructive">*</span></Label>
                <div className="flex flex-wrap gap-2">
                  {AGE_GROUPS.map((ag) => (
                    <button
                      key={ag.value}
                      type="button"
                      onClick={() => setForm({ ...form, patientAgeGroups: ag.value })}
                      className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${
                        form.patientAgeGroups === ag.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary text-foreground"
                      }`}
                    >
                      {ag.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                <Checkbox
                  id="nonEmergency"
                  checked={form.isNonEmergencyOnly}
                  onCheckedChange={(v) => setForm({ ...form, isNonEmergencyOnly: !!v })}
                />
                <div>
                  <Label htmlFor="nonEmergency" className="font-medium text-blue-900 cursor-pointer">Non-Emergency Virtual Consultations Only</Label>
                  <p className="text-xs text-blue-700 mt-0.5">Check this if you only accept non-emergency cases via video/virtual sessions.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Basic Info */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
              <CardDescription>Tell patients about your background and expertise.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bio">Professional Bio <span className="text-destructive">*</span></Label>
                <Textarea
                  id="bio"
                  placeholder="Describe your background, approach to treatment, and what patients can expect from sessions with you. (min. 50 characters)"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="mt-1.5 min-h-32"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">{form.bio.length} characters</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="license">License Number <span className="text-destructive">*</span></Label>
                  <Input
                    id="license"
                    placeholder="e.g. KMB-12345"
                    value={form.licenseNumber}
                    onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                    className="mt-1.5"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input
                    id="experience"
                    type="number"
                    min="0"
                    placeholder="e.g. 10"
                    value={form.yearsOfExperience}
                    onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g. Nairobi, Kenya"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="timezone">Time Zone</Label>
                <select
                  id="timezone"
                  value={form.timeZone}
                  onChange={(e) => setForm({ ...form, timeZone: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background mt-1.5"
                >
                  <option value="UTC">UTC (Coordinated Universal Time)</option>
                  <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
                  <option value="Africa/Johannesburg">Africa/Johannesburg (SAST)</option>
                  <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                  <option value="Africa/Cairo">Africa/Cairo (EET)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="Europe/Paris">Europe/Paris (CET/CEST)</option>
                  <option value="America/New_York">America/New_York (EST/EDT)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                  <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                  <option value="Australia/Sydney">Australia/Sydney (AEDT/AEST)</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Medical Specialties */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Medical Specialties & Conditions</CardTitle>
              <CardDescription>Select the specialties and conditions you treat.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SpecialtyAccordion
                selectedSpecialties={selectedMedicalSpecialties}
                onSpecialtySelect={(specialtyId) => {
                  setSelectedMedicalSpecialties((prev) =>
                    prev.includes(specialtyId)
                      ? prev.filter((id) => id !== specialtyId)
                      : [...prev, specialtyId]
                  );
                }}
                displayMode="select"
              />
              {selectedMedicalSpecialties.length > 0 && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-900">
                    <strong>{selectedMedicalSpecialties.length}</strong> specialty/specialties selected
                  </p>
                </div>
              )}
            </CardContent>
          </Card>


          {/* Session Details */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Session Details & Fees</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="feeKes">Fee (KES) <span className="text-destructive">*</span></Label>
                  <Input
                    id="feeKes"
                    type="number"
                    min="0"
                    placeholder="e.g. 5000"
                    value={form.sessionFeeKes}
                    onChange={(e) => setForm({ ...form, sessionFeeKes: e.target.value })}
                    className="mt-1.5"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="feeUsd">Fee (USD)</Label>
                  <Input
                    id="feeUsd"
                    type="number"
                    min="0"
                    placeholder="e.g. 50"
                    value={form.sessionFeeUsd}
                    onChange={(e) => setForm({ ...form, sessionFeeUsd: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duration (min)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="30"
                    max="120"
                    step="15"
                    value={form.sessionDurationMinutes}
                    onChange={(e) => setForm({ ...form, sessionDurationMinutes: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="online"
                    checked={form.isAvailableOnline}
                    onCheckedChange={(v) => setForm({ ...form, isAvailableOnline: !!v })}
                  />
                  <Label htmlFor="online">Available Online (Video)</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="inperson"
                    checked={form.isAvailableInPerson}
                    onCheckedChange={(v) => setForm({ ...form, isAvailableInPerson: !!v })}
                  />
                  <Label htmlFor="inperson">Available In-Person</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Service Offerings */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Services You Offer</CardTitle>
              <CardDescription>Check all services you provide. Patients will use these to find the right care.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {SERVICE_OFFERINGS_BY_CATEGORY.map((cat) => (
                <div key={cat.category}>
                  <p className="text-sm font-semibold text-foreground mb-2 pb-1 border-b border-border">{cat.category}</p>
                  <div className="grid sm:grid-cols-2 gap-y-2 gap-x-4">
                    {cat.services.map((svc) => (
                      <div key={svc.value} className="flex items-center gap-2.5">
                        <Checkbox
                          id={`svc-${svc.value}`}
                          checked={selectedServices.includes(svc.value)}
                          onCheckedChange={() => toggleService(svc.value)}
                        />
                        <Label htmlFor={`svc-${svc.value}`} className="text-sm cursor-pointer font-normal leading-snug">{svc.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {selectedServices.length > 0 && (
                <p className="text-xs text-primary font-medium">{selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} selected</p>
              )}
            </CardContent>
          </Card>

          {/* Specializations */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Conditions Treated <span className="text-destructive">*</span></CardTitle>
              <CardDescription>Select all mental health conditions you specialise in treating.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Selected tags */}
              {selectedSpecs.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedSpecs.map((id) => {
                    const spec = specs?.find((s) => s.id === id);
                    return spec ? (
                      <span key={id} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                        {spec.name}
                        <button type="button" onClick={() => toggleSpec(id)} className="ml-0.5 hover:text-destructive transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ) : null;
                  })}
                  <button type="button" onClick={() => setSelectedSpecs([])} className="text-xs text-muted-foreground hover:text-destructive underline">
                    Clear all
                  </button>
                </div>
              )}

              {/* Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSpecDropdownOpen((o) => !o)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-input bg-background text-sm hover:border-primary transition-colors"
                >
                  <span className="text-muted-foreground">
                    {selectedSpecs.length === 0 ? "Select conditions..." : `${selectedSpecs.length} condition${selectedSpecs.length > 1 ? "s" : ""} selected`}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${specDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {specDropdownOpen && (
                  <div className="absolute z-50 mt-1 w-full bg-background border border-border rounded-xl shadow-lg overflow-hidden">
                    {/* Search */}
                    <div className="p-2 border-b border-border">
                      <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-muted">
                        <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        <input
                          autoFocus
                          type="text"
                          placeholder="Search conditions..."
                          value={specSearch}
                          onChange={(e) => setSpecSearch(e.target.value)}
                          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                        />
                        {specSearch && (
                          <button type="button" onClick={() => setSpecSearch("")}>
                            <X className="w-3 h-3 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Options list */}
                    <div className="max-h-56 overflow-y-auto py-1">
                      {specs
                        ?.filter((s) => s.name.toLowerCase().includes(specSearch.toLowerCase()))
                        .map((spec) => (
                          <button
                            key={spec.id}
                            type="button"
                            onClick={() => toggleSpec(spec.id)}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors flex items-center justify-between ${
                              selectedSpecs.includes(spec.id) ? "text-primary font-medium" : "text-foreground"
                            }`}
                          >
                            {spec.name}
                            {selectedSpecs.includes(spec.id) && (
                              <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">✓</span>
                            )}
                          </button>
                        ))}
                      {specs?.filter((s) => s.name.toLowerCase().includes(specSearch.toLowerCase())).length === 0 && (
                        <p className="text-center text-muted-foreground text-sm py-4">No conditions found</p>
                      )}
                    </div>
                    <div className="p-2 border-t border-border">
                      <button type="button" onClick={() => setSpecDropdownOpen(false)} className="w-full text-xs text-center text-muted-foreground hover:text-foreground py-1">
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {selectedSpecs.length === 0 && (
                <p className="text-xs text-muted-foreground">Please select at least one condition.</p>
              )}
            </CardContent>
          </Card>

          {/* Credentials */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Credentials & Education</CardTitle>
              <CardDescription>Add your degrees, certifications, and training.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {credentials.map((cred, i) => (
                <div key={i} className="grid sm:grid-cols-3 gap-3 p-3 rounded-xl bg-muted/50 relative">
                  <Input
                    placeholder="Degree/Certification title"
                    value={cred.title}
                    onChange={(e) => updateCredential(i, "title", e.target.value)}
                  />
                  <Input
                    placeholder="Institution"
                    value={cred.institution}
                    onChange={(e) => updateCredential(i, "institution", e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Year"
                      type="number"
                      value={cred.year}
                      onChange={(e) => updateCredential(i, "year", e.target.value)}
                    />
                    {credentials.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeCredential(i)} className="text-destructive hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addCredential} className="gap-2">
                <Plus className="w-4 h-4" /> Add Credential
              </Button>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate("/")}>Cancel</Button>
            <Button type="submit" disabled={registerMutation.isPending} className="min-w-32">
              {registerMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</>
              ) : (
                "Submit Application"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
