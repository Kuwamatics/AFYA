import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Loader2, User, Bell, Shield, Mail, MessageSquare, Settings2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";

export default function ProfileSettings() {
  const { isAuthenticated, user } = useAuth();
  const utils = trpc.useUtils();

  const profile = user;
  const { data: notifications } = trpc.user.notifications.useQuery(undefined, { enabled: isAuthenticated });
  const { data: notifPrefs } = trpc.notificationService.getNotificationPreferences.useQuery(undefined, { enabled: isAuthenticated });

  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully.");
      utils.auth.me.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateNotifPrefsMutation = trpc.notificationService.updateNotificationPreferences.useMutation({
    onSuccess: () => {
      toast.success("Notification preferences saved.");
      utils.notificationService.getNotificationPreferences.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const markReadMutation = trpc.user.markNotificationRead.useMutation({
    onSuccess: () => utils.user.notifications.invalidate(),
  });

  const markAllReadMutation = trpc.user.markAllNotificationsRead.useMutation({
    onSuccess: () => {
      toast.success("All notifications marked as read.");
      utils.user.notifications.invalidate();
    },
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setEmail(profile.email ?? "");
    }
  }, [profile]);

  const handleSave = () => {
    updateProfileMutation.mutate({ name });
  };

  const handlePrefToggle = (key: string, value: boolean) => {
    updateNotifPrefsMutation.mutate({ [key]: value });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications?.filter((n: any) => !n.isRead).length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Account Settings</h1>
            <p className="text-muted-foreground text-sm">Manage your profile and preferences</p>
          </div>
        </div>

        <Tabs defaultValue="profile">
          <TabsList className="mb-6">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="notifications">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-1.5 bg-primary text-white text-xs rounded-full px-1.5 py-0.5">{unreadCount}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="preferences">
              <Settings2 className="w-3.5 h-3.5 mr-1" />
              Preferences
            </TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {(name || user?.name)?.charAt(0)?.toUpperCase() ?? "U"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{user?.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="mt-1.5 opacity-60"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Email is managed by your OAuth provider</p>
                </div>

                <Button onClick={handleSave} disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                  ) : "Save Changes"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Notifications</CardTitle>
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => markAllReadMutation.mutate()}>
                    Mark all read
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {!notifications || notifications.length === 0 ? (
                  <div className="py-8 text-center">
                    <Bell className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">No notifications yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {notifications.map((n: any) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                          n.isRead ? "border-border bg-background" : "border-primary/20 bg-primary/5"
                        }`}
                        onClick={() => !n.isRead && markReadMutation.mutate({ id: n.id })}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className={`text-sm font-medium ${n.isRead ? "text-foreground" : "text-primary"}`}>
                              {n.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                          </div>
                          {!n.isRead && (
                            <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Preferences Tab */}
          <TabsContent value="preferences">
            <div className="space-y-4">
              {/* Channels */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Notification Channels
                  </CardTitle>
                  <CardDescription>Choose how you want to receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium">Email Notifications</p>
                        <p className="text-xs text-muted-foreground">Receive notifications via email</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifPrefs?.emailEnabled ?? true}
                      onCheckedChange={(v) => handlePrefToggle("emailEnabled", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-sm font-medium">WhatsApp Notifications</p>
                        <p className="text-xs text-muted-foreground">Receive notifications via WhatsApp</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifPrefs?.whatsappEnabled ?? true}
                      onCheckedChange={(v) => handlePrefToggle("whatsappEnabled", v)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Event Types */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Event Notifications
                  </CardTitle>
                  <CardDescription>Choose which events you want to be notified about</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Appointment Booked</p>
                      <p className="text-xs text-muted-foreground">When a new appointment is confirmed</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.appointmentBooked ?? true}
                      onCheckedChange={(v) => handlePrefToggle("appointmentBooked", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Appointment Cancelled</p>
                      <p className="text-xs text-muted-foreground">When an appointment is cancelled</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.appointmentCancelled ?? true}
                      onCheckedChange={(v) => handlePrefToggle("appointmentCancelled", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Appointment Reminders</p>
                      <p className="text-xs text-muted-foreground">Reminder before upcoming appointments</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.appointmentReminder ?? true}
                      onCheckedChange={(v) => handlePrefToggle("appointmentReminder", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Payment Received</p>
                      <p className="text-xs text-muted-foreground">When a payment is successfully processed</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.paymentReceived ?? true}
                      onCheckedChange={(v) => handlePrefToggle("paymentReceived", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Payment Failed</p>
                      <p className="text-xs text-muted-foreground">When a payment attempt fails</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.paymentFailed ?? true}
                      onCheckedChange={(v) => handlePrefToggle("paymentFailed", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Account Updates</p>
                      <p className="text-xs text-muted-foreground">Account status changes and approvals</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.accountUpdates ?? true}
                      onCheckedChange={(v) => handlePrefToggle("accountUpdates", v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div>
                      <p className="text-sm font-medium">Promotions & Tips</p>
                      <p className="text-xs text-muted-foreground">Health tips and promotional offers</p>
                    </div>
                    <Switch
                      checked={notifPrefs?.promotions ?? false}
                      onCheckedChange={(v) => handlePrefToggle("promotions", v)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Security & Privacy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl bg-muted/50 space-y-3">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Authentication</p>
                      <p className="text-xs text-muted-foreground">Secured via AFYA OAuth</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium">Data Encryption</p>
                      <p className="text-xs text-muted-foreground">All data is encrypted in transit and at rest</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
