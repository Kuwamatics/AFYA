import { useRoute } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Users,
  Star,
  MessageSquare,
  Share2,
  Heart,
  Map,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Map as GoogleMap } from "@/components/Map";

export default function ClinicProfile() {
  const route = useRoute("/clinic/:id");
  const { user, isAuthenticated } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  if (!route) return null;
  const [, { id }] = route;

  // Mock clinic data - in production, fetch from API
  const clinic = {
    id,
    name: "Premier Health Clinic",
    description: "Leading healthcare provider offering comprehensive medical services across multiple specialties.",
    image: "/manus-storage/clinic-placeholder.jpg",
    rating: 4.8,
    reviews: 156,
    specialties: ["Cardiology", "Dermatology", "General Practice", "Orthopedics"],
    address: "123 Health Street, Nairobi, Kenya",
    phone: "+254 (0)20 1234567",
    email: "info@premierhealth.co.ke",
    website: "www.premierhealth.co.ke",
    latitude: -1.2921,
    longitude: 36.8219,
    hours: {
      monday: "8:00 AM - 6:00 PM",
      tuesday: "8:00 AM - 6:00 PM",
      wednesday: "8:00 AM - 6:00 PM",
      thursday: "8:00 AM - 6:00 PM",
      friday: "8:00 AM - 6:00 PM",
      saturday: "9:00 AM - 2:00 PM",
      sunday: "Closed",
    },
    staff: 45,
    established: 2010,
    services: [
      "Video Consultations",
      "In-Person Visits",
      "Prescription Services",
      "Lab Tests",
      "Health Screening",
    ],
    paymentMethods: ["M-Pesa", "Credit Card", "Debit Card", "Bank Transfer", "Insurance"],
    about: "Premier Health Clinic has been serving the Nairobi community for over a decade. Our team of experienced healthcare professionals is dedicated to providing high-quality, patient-centered care. We specialize in multiple medical disciplines and are equipped with state-of-the-art facilities.",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-8">
        <div className="container px-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{clinic.name}</h1>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                  <span className="font-semibold">{clinic.rating}</span>
                  <span className="text-white/80">({clinic.reviews} reviews)</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="bg-white/20 border-white text-white hover:bg-white/30"
                onClick={() => setIsFavorite(!isFavorite)}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
              </Button>
              <Button
                variant="outline"
                className="bg-white/20 border-white text-white hover:bg-white/30"
              >
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Column - Main Info */}
          <div className="md:col-span-2 space-y-6">
            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-medium">{clinic.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{clinic.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{clinic.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-teal-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Website</p>
                      <p className="font-medium">{clinic.website}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="w-5 h-5" />
                  Location Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-border h-96">
                  <GoogleMap
                    onMapReady={() => setMapReady(true)}
                    initialMarkers={[
                      {
                        lat: clinic.latitude,
                        lng: clinic.longitude,
                        title: clinic.name,
                        description: clinic.address,
                      },
                    ]}
                    initialCenter={{ lat: clinic.latitude, lng: clinic.longitude }}
                    initialZoom={15}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  Click on the marker to see more details about our location.
                </p>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="about" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="specialties">Specialties</TabsTrigger>
                <TabsTrigger value="hours">Hours</TabsTrigger>
                <TabsTrigger value="services">Services</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>About {clinic.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-foreground leading-relaxed">{clinic.about}</p>
                    <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-muted-foreground">Established</p>
                        <p className="font-semibold text-lg">{clinic.established}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Staff Members</p>
                        <p className="font-semibold text-lg">{clinic.staff}+</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="specialties" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Medical Specialties</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {clinic.specialties.map((specialty) => (
                        <Badge key={specialty} variant="secondary" className="px-4 py-2">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="hours" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Operating Hours</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(clinic.hours).map(([day, hours]) => (
                        <div key={day} className="flex justify-between items-center pb-2 border-b last:border-0">
                          <span className="font-medium capitalize">{day}</span>
                          <span className="text-muted-foreground">{hours}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="services" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Services Offered</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {clinic.services.map((service) => (
                        <li key={service} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-600 rounded-full" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {clinic.paymentMethods.map((method) => (
                    <Badge key={method} variant="outline" className="px-3 py-1">
                      {method}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              {isAuthenticated ? (
                <>
                  <Button className="w-full bg-teal-600 hover:bg-teal-700" size="lg">
                    Book Appointment
                  </Button>
                  <Button variant="outline" className="w-full" size="lg">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </>
              ) : (
                <Button className="w-full bg-teal-600 hover:bg-teal-700" size="lg" asChild>
                  <a href="/custom-login">Sign In to Book</a>
                </Button>
              )}
            </div>

            {/* Contact Card */}
            <Card className="bg-teal-50 border-teal-200">
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-foreground">
                  Contact us directly for more information or to schedule an appointment.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <a href={`tel:${clinic.phone}`}>Call Now</a>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <a href={`mailto:${clinic.email}`}>Email Us</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
