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
  Package,
  Star,
  MessageSquare,
  Share2,
  Heart,
  Truck,
  Map,
} from "lucide-react";
import { useState } from "react";
import { Map as GoogleMap } from "@/components/Map";

export default function PharmacyProfile() {
  const route = useRoute("/pharmacy/:id");
  const { user, isAuthenticated } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  if (!route) return null;
  const [, { id }] = route;

  // Mock pharmacy data - in production, fetch from API
  const pharmacy = {
    id,
    name: "HealthCare Plus Pharmacy",
    description: "Your trusted pharmacy partner for all your medication and health needs.",
    image: "/manus-storage/pharmacy-placeholder.jpg",
    rating: 4.6,
    reviews: 89,
    specialties: ["Prescription Medications", "OTC Drugs", "Health Supplements", "Medical Devices"],
    address: "456 Pharmacy Lane, Nairobi, Kenya",
    latitude: -1.2921,
    longitude: 36.8219,
    phone: "+254 (0)20 7654321",
    email: "orders@healthcareplus.co.ke",
    website: "www.healthcareplus.co.ke",
    hours: {
      monday: "7:00 AM - 9:00 PM",
      tuesday: "7:00 AM - 9:00 PM",
      wednesday: "7:00 AM - 9:00 PM",
      thursday: "7:00 AM - 9:00 PM",
      friday: "7:00 AM - 9:00 PM",
      saturday: "8:00 AM - 8:00 PM",
      sunday: "9:00 AM - 6:00 PM",
    },
    staff: 15,
    established: 2015,
    services: [
      "Prescription Fulfillment",
      "Home Delivery",
      "Medication Counseling",
      "Prescription Refills",
      "Health Screening",
      "Vaccination Services",
    ],
    paymentMethods: ["M-Pesa", "Credit Card", "Debit Card", "Bank Transfer", "Insurance"],
    deliveryOptions: ["Same-Day Delivery", "Next-Day Delivery", "In-Store Pickup"],
    about: "HealthCare Plus Pharmacy is committed to providing quality medications and excellent customer service. Our team of licensed pharmacists is available to answer your questions and provide professional advice on medication use and health matters.",
    licenseNumber: "PPB/2015/00456",
    certifications: ["ISO 9001:2015", "Kenya Pharmacy Board Certified", "KEMSA Registered"],
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-8">
        <div className="container px-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{pharmacy.name}</h1>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                  <span className="font-semibold">{pharmacy.rating}</span>
                  <span className="text-white/80">({pharmacy.reviews} reviews)</span>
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
                        lat: pharmacy.latitude,
                        lng: pharmacy.longitude,
                        title: pharmacy.name,
                        description: pharmacy.address,
                      },
                    ]}
                    initialCenter={{ lat: pharmacy.latitude, lng: pharmacy.longitude }}
                    initialZoom={15}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  Click on the marker to see more details about our location.
                </p>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-emerald-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-medium">{pharmacy.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-emerald-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{pharmacy.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-emerald-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{pharmacy.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-emerald-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Website</p>
                      <p className="font-medium">{pharmacy.website}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="about" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="specialties">Specialties</TabsTrigger>
                <TabsTrigger value="hours">Hours</TabsTrigger>
                <TabsTrigger value="services">Services</TabsTrigger>
                <TabsTrigger value="credentials">Credentials</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>About {pharmacy.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-foreground leading-relaxed">{pharmacy.about}</p>
                    <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-muted-foreground">Established</p>
                        <p className="font-semibold text-lg">{pharmacy.established}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Staff Members</p>
                        <p className="font-semibold text-lg">{pharmacy.staff}+</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="specialties" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Pharmacy Specialties</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {pharmacy.specialties.map((specialty) => (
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
                      {Object.entries(pharmacy.hours).map(([day, hours]) => (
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
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-3">Main Services</h4>
                      <ul className="space-y-2">
                        {pharmacy.services.map((service) => (
                          <li key={service} className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-4 border-t">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        Delivery Options
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {pharmacy.deliveryOptions.map((option) => (
                          <Badge key={option} variant="outline" className="px-3 py-1">
                            {option}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="credentials" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Credentials & Certifications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">License Number</p>
                      <p className="font-semibold text-lg">{pharmacy.licenseNumber}</p>
                    </div>
                    <div className="pt-4 border-t">
                      <h4 className="font-semibold mb-3">Certifications</h4>
                      <ul className="space-y-2">
                        {pharmacy.certifications.map((cert) => (
                          <li key={cert} className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                            <span>{cert}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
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
                  {pharmacy.paymentMethods.map((method) => (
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
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg">
                    <Package className="w-4 h-4 mr-2" />
                    Order Medications
                  </Button>
                  <Button variant="outline" className="w-full" size="lg">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </>
              ) : (
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg" asChild>
                  <a href="/custom-login">Sign In to Order</a>
                </Button>
              )}
            </div>

            {/* Contact Card */}
            <Card className="bg-emerald-50 border-emerald-200">
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-foreground">
                  Contact us for prescription inquiries or medication orders.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <a href={`tel:${pharmacy.phone}`}>Call Now</a>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <a href={`mailto:${pharmacy.email}`}>Email Us</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
