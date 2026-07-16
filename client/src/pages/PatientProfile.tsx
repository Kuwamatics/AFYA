import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Loader2, Save, User, Mail, Phone, Calendar, Heart } from "lucide-react";
import { format } from "date-fns";

export default function PatientProfile() {
  const { user, isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [bio, setBio] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading: profileLoading } = trpc.user.profile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: appointments } = trpc.appointment.myAppointments.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const updateMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      utils.user.profile.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setPhone(profile.phone ?? "");
      setDateOfBirth(profile.dateOfBirth ? format(new Date(profile.dateOfBirth), "yyyy-MM-dd") : "");
      setBio(profile.bio ?? "");
      setEmergencyContact(profile.emergencyContact ?? "");
      setMedicalHistory(profile.medicalHistory ?? "");
    } else if (user) {
      setName(user.name ?? "");
    }
  }, [profile, user]);

  const handleSave = () => {
    updateMutation.mutate({
      name: name.trim() || undefined,
      phone: phone.trim() || undefined,
      dateOfBirth: dateOfBirth || undefined,
      bio: bio.trim() || undefined,
      emergencyContact: emergencyContact.trim() || undefined,
      medicalHistory: medicalHistory.trim() || undefined,
    });
  };

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In to View Your Profile</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  const completedSessions = appointments?.filter((a) => a.appointment.status === "completed").length ?? 0;
  const upcomingSessions = appointments?.filter((a) =>
    new Date(a.appointment.scheduledAt) >= new Date() && !["cancelled", "completed"].includes(a.appointment.status)
  ).length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground">Manage your personal information and health details.</p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" />Save Changes</>
                )}
              </Button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: avatar + stats */}
          <div className="space-y-4">
            {/* Avatar */}
            <Card className="shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl font-bold text-primary">
                    {(name || user?.name)?.charAt(0)?.toUpperCase() ?? "U"}
                  </span>
                </div>
                <h2 className="font-semibold text-foreground text-lg">{name || user?.name}</h2>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <div className="mt-3">
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                    Patient
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Session Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Upcoming Sessions", value: upcomingSessions, icon: Calendar, color: "text-primary" },
                  { label: "Completed Sessions", value: completedSessions, icon: Heart, color: "text-emerald-600" },
                  { label: "Total Sessions", value: appointments?.length ?? 0, icon: User, color: "text-blue-600" },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <s.icon className={`w-4 h-4 ${s.color}`} />
                      <span className="text-sm text-muted-foreground">{s.label}</span>
                    </div>
                    <span className="font-semibold text-foreground">{s.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Member since */}
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Member since</p>
                <p className="font-semibold text-foreground">
                  {user?.createdAt ? format(new Date(user.createdAt), "MMMM yyyy") : "—"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right: editable fields */}
          <div className="lg:col-span-2 space-y-4">
            {/* Personal info */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={!isEditing}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <Input
                        id="email"
                        value={user?.email ?? ""}
                        disabled
                        className="bg-muted/50"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={!isEditing}
                        placeholder="+254 7XX XXX XXX"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      disabled={!isEditing}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="bio">About Me</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Tell us a bit about yourself..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Health info */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Health Information
                  <span className="text-xs text-muted-foreground font-normal ml-1">(visible only to your providers)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="emergency">Emergency Contact</Label>
                  <Input
                    id="emergency"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Name and phone number"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="history">Medical History / Notes</Label>
                  <Textarea
                    id="history"
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Any relevant medical history, current medications, or notes for your provider..."
                    className="mt-1"
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            {!isEditing && (
              <p className="text-xs text-muted-foreground text-center">
                Click "Edit Profile" to update your information.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
