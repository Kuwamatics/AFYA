import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Settings,
  LogOut,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

export default function YourClinic() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: appointments } = trpc.appointment.myAppointments.useQuery(undefined, {
    enabled: isAuthenticated,
  }) as any;
  const { data: providerStats } = trpc.psychiatrist.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "psychiatrist",
  }) as any;

  // Redirect if not authenticated
  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  // Show different content based on user role
  if (user?.role === "psychiatrist") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
        <Navbar />
        
        <div className="container py-12">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-2">Your Clinic Dashboard</h1>
            <p className="text-lg text-muted-foreground">Manage your practice, appointments, and patient care</p>
          </div>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  Total Patients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{providerStats?.totalPatients || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Active patients</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-600" />
                  Appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{appointments?.length || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-amber-600" />
                  Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">KES {providerStats?.monthlyRevenue || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-rose-600" />
                  Rating
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{providerStats?.averageRating?.toFixed(1) || "N/A"}</div>
                <p className="text-xs text-muted-foreground mt-1">Out of 5.0</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Upcoming Appointments */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle>Upcoming Appointments</CardTitle>
                  <CardDescription>Your scheduled consultations</CardDescription>
                </CardHeader>
                <CardContent>
                  {appointments && appointments.length > 0 ? (
                    <div className="space-y-4">
                      {appointments?.slice(0, 5).map((apt: any) => (
                        <div key={apt.id} className="flex items-center justify-between p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                              <Calendar className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">Patient ID: {apt.patientId}</p>
                              <p className="text-sm text-muted-foreground">{new Date(apt.appointmentDate).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            {apt.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground">No upcoming appointments</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                    <Link href="/manage-availability">
                      <Clock className="w-4 h-4 mr-2" />
                      Manage Availability
                    </Link>
                  </Button>
                  <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white" asChild>
                    <Link href="/profile-settings">
                      <Settings className="w-4 h-4 mr-2" />
                      Update Profile
                    </Link>
                  </Button>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" asChild>
                    <Link href="/messages">
                      <Users className="w-4 h-4 mr-2" />
                      Messages
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2 text-blue-900">
                    <AlertCircle className="w-4 h-4" />
                    Tip
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-blue-800">Complete your profile and add availability to start receiving patient bookings.</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Patient Management Section */}
          <div className="mt-12">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Patient Management</CardTitle>
                <CardDescription>Manage your patient relationships and care</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition cursor-pointer">
                    <Users className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-1">View Patients</h3>
                    <p className="text-sm text-muted-foreground">See all your patients and their history</p>
                  </div>
                  <div className="text-center p-6 border border-teal-100 rounded-lg hover:bg-teal-50 transition cursor-pointer">
                    <CheckCircle className="w-8 h-8 text-teal-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-1">Treatment Plans</h3>
                    <p className="text-sm text-muted-foreground">Create and manage treatment plans</p>
                  </div>
                  <div className="text-center p-6 border border-blue-100 rounded-lg hover:bg-blue-50 transition cursor-pointer">
                    <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-1">Progress Tracking</h3>
                    <p className="text-sm text-muted-foreground">Monitor patient progress and outcomes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // For patients
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <Navbar />
      
      <div className="container py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Your Healthcare Hub</h1>
          <p className="text-lg text-muted-foreground">Access your appointments, medical records, and care team</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-md hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                My Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{appointments?.length || 0}</p>
              <p className="text-sm text-muted-foreground mb-4">Upcoming consultations</p>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                <Link href="/appointments">View All</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-600" />
                My Providers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground mb-2">Your Care Team</p>
              <p className="text-sm text-muted-foreground mb-4">Connected specialists</p>
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white" asChild>
                <Link href="/find">Find More</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                My Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground mb-2">Medical Files</p>
              <p className="text-sm text-muted-foreground mb-4">Prescriptions & notes</p>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" asChild>
                <Link href="/medical-records">Access</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
