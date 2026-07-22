import { useState } from "react";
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
import { useLocation } from "wouter";
import { Loader2, CheckCircle, MapPin } from "lucide-react";
import { KENYA_INSURANCE_PROVIDERS } from "@/lib/insuranceProviders";

const KENYA_COUNTIES = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Malindi",
  "Kitale", "Garissa", "Kakamega", "Nyeri", "Meru", "Embu", "Machakos",
  "Kilifi", "Kwale", "Lamu", "Tana River", "Isiolo", "Marsabit", "Mandera",
  "Wajir", "Turkana", "West Pokot", "Samburu", "Trans Nzoia", "Uasin Gishu",
  "Elgeyo-Marakwet", "Nandi", "Baringo", "Laikipia", "Narok",
  "Kajiado", "Kericho", "Bomet", "Vihiga", "Bungoma", "Busia",
  "Siaya", "Homa Bay", "Migori", "Kisii", "Nyamira", "Kirinyaga",
  "Murang'a", "Kiambu", "Nyandarua", "Tharaka-Nithi",
  "Kitui", "Makueni", "Taita-Taveta"
];

const CLINIC_SPECIALTIES = [
  "General Practice", "Psychiatry", "Psychology", "Pediatrics", "Cardiology",
  "Dermatology", "Orthopedics", "Neurology", "Ophthalmology", "ENT",
  "Dentistry", "Physiotherapy", "Occupational Therapy", "Nursing Care"
];

export default function ClinicRegistration() {
  const { isAuthenticated, user } = useAuth();
  const [, navigate] = useLocation();

  const registerMutation = trpc.pharmacyClinic.addClinic.useMutation();

  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    region: "",
    phone: "",
    email: "",
    website: "",
    latitude: "",
    longitude: "",
    operatingHours: "",
    specialties: [] as string[],
    acceptedInsurance: [] as string[],
    paymentMethods: [] as string[],
    hasEmergency: false,
    hasLab: false,
    hasImaging: false,
    hasPharmacy: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const toggleSpecialty = (specialty: string) => {
    setForm(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const toggleInsurance = (provider: string) => {
    setForm(prev => ({
      ...prev,
      acceptedInsurance: prev.acceptedInsurance.includes(provider)
        ? prev.acceptedInsurance.filter(p => p !== provider)
        : [...prev.acceptedInsurance, provider]
    }));
  };

  const togglePaymentMethod = (method: string) => {
    setForm(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(method)
        ? prev.paymentMethods.filter(m => m !== method)
        : [...prev.paymentMethods, method]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Clinic name is required");
      return;
    }

    if (!form.address.trim()) {
      toast.error("Address is required");
      return;
    }

    if (!form.phone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    if (form.specialties.length === 0) {
      toast.error("Please select at least one specialty");
      return;
    }

    setIsLoading(true);
    try {
      await registerMutation.mutateAsync({
        name: form.name,
        address: form.address,
        city: form.city,
        phone: form.phone,
        description: form.description || undefined,
        region: form.region || undefined,
        email: form.email || undefined,
        website: form.website || undefined,
        latitude: form.latitude ? parseFloat(form.latitude) : undefined,
        longitude: form.longitude ? parseFloat(form.longitude) : undefined,
        operatingHours: form.operatingHours || undefined,
        specialties: JSON.stringify(form.specialties),
        hasEmergency: form.hasEmergency,
        hasLab: form.hasLab,
        hasImaging: form.hasImaging,
        hasPharmacy: form.hasPharmacy,
      });
      setSubmitted(true);
      toast.success("Clinic registered successfully!");
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message ?? "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-20 text-center">
          <MapPin className="w-16 h-16 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Sign In Required</h2>
          <p className="text-muted-foreground mb-6">You need to be signed in to register a clinic.</p>
          <Button onClick={() => window.location.href = getLoginUrl()}>Sign In</Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-20 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Clinic Registered!</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Thank you for registering your clinic. Your facility has been added to our directory and will be visible to patients searching for nearby clinics.
          </p>
          <Button onClick={() => navigate("/clinic-directory")}>View Directory</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-12">
        <div className="container text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Register Your Clinic</h1>
          <p className="text-white/80 max-w-xl mx-auto">
            Add your clinic to our directory and connect with patients searching for nearby healthcare facilities.
          </p>
        </div>
      </div>

      <div className="container py-10 max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Tell us about your clinic</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Clinic Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. City Medical Clinic"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your clinic, services offered, etc."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1.5"
                  rows={3}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="+254 7XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1.5"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="info@clinic.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://www.clinic.com"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="mt-1.5"
                />
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Location Information</CardTitle>
              <CardDescription>Where is your clinic located?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="address">Street Address *</Label>
                <Input
                  id="address"
                  placeholder="e.g. 123 Main Street"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5"
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="e.g. Nairobi"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1.5"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="region">County</Label>
                  <select
                    id="region"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background mt-1.5"
                  >
                    <option value="">Select County</option>
                    {KENYA_COUNTIES.map(county => (
                      <option key={county} value={county}>{county}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="0.000001"
                    placeholder="e.g. -1.2865"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="0.000001"
                    placeholder="e.g. 36.8172"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specialties */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Specialties *</CardTitle>
              <CardDescription>What specialties does your clinic offer?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                {CLINIC_SPECIALTIES.map(specialty => (
                  <div key={specialty} className="flex items-center gap-2">
                    <Checkbox
                      id={`specialty-${specialty}`}
                      checked={form.specialties.includes(specialty)}
                      onCheckedChange={() => toggleSpecialty(specialty)}
                    />
                    <Label htmlFor={`specialty-${specialty}`} className="text-sm cursor-pointer font-normal">
                      {specialty}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Facilities */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Facilities & Services</CardTitle>
              <CardDescription>What facilities does your clinic have?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="emergency"
                  checked={form.hasEmergency}
                  onCheckedChange={(v) => setForm({ ...form, hasEmergency: !!v })}
                />
                <Label htmlFor="emergency" className="cursor-pointer font-normal">🚑 Emergency Services</Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="lab"
                  checked={form.hasLab}
                  onCheckedChange={(v) => setForm({ ...form, hasLab: !!v })}
                />
                <Label htmlFor="lab" className="cursor-pointer font-normal">🧪 Laboratory Services</Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="imaging"
                  checked={form.hasImaging}
                  onCheckedChange={(v) => setForm({ ...form, hasImaging: !!v })}
                />
                <Label htmlFor="imaging" className="cursor-pointer font-normal">🖼️ Imaging Services</Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="pharmacy"
                  checked={form.hasPharmacy}
                  onCheckedChange={(v) => setForm({ ...form, hasPharmacy: !!v })}
                />
                <Label htmlFor="pharmacy" className="cursor-pointer font-normal">💊 In-house Pharmacy</Label>
              </div>
            </CardContent>
          </Card>

          {/* Operating Hours */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Operating Hours</CardTitle>
              <CardDescription>When is your clinic open?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="hours">Operating Hours</Label>
                <Textarea
                  id="hours"
                  placeholder="e.g. Mon-Fri: 8AM-6PM, Sat: 9AM-2PM, Sun: Closed"
                  value={form.operatingHours}
                  onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
                  className="mt-1.5"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Insurance & Payment */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Insurance & Payment</CardTitle>
              <CardDescription>What payment methods and insurance do you accept?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <Label className="mb-3 block font-medium">Accepted Insurance Providers</Label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {KENYA_INSURANCE_PROVIDERS.map(provider => (
                    <div key={provider} className="flex items-center gap-2">
                      <Checkbox
                        id={`insurance-${provider}`}
                        checked={form.acceptedInsurance.includes(provider)}
                        onCheckedChange={() => toggleInsurance(provider)}
                      />
                      <Label htmlFor={`insurance-${provider}`} className="text-sm cursor-pointer font-normal">
                        {provider}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block font-medium">Payment Methods</Label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {["Cash", "Card", "M-Pesa", "Bank Transfer", "Insurance"].map(method => (
                    <div key={method} className="flex items-center gap-2">
                      <Checkbox
                        id={`payment-${method}`}
                        checked={form.paymentMethods.includes(method)}
                        onCheckedChange={() => togglePaymentMethod(method)}
                      />
                      <Label htmlFor={`payment-${method}`} className="text-sm cursor-pointer font-normal">
                        {method}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                "Register Clinic"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate("/clinic-directory")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
