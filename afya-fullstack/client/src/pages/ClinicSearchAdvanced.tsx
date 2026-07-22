import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { MapPin, List, Map, Phone, Globe, Loader2, Star, AlertCircle, X } from "lucide-react";
import { PharmacyClinicMap } from "@/components/PharmacyClinicMap";
import { useSearchParams } from "wouter";

interface Clinic {
  id: number;
  name: string;
  description?: string;
  address: string;
  city: string;
  region?: string;
  phone: string;
  email?: string;
  website?: string;
  latitude?: string | number;
  longitude?: string | number;
  distance?: number;
  averageRating?: number;
  reviewCount?: number;
  operatingHours?: string;
  hasEmergency?: boolean;
  hasLab?: boolean;
  hasImaging?: boolean;
  hasPharmacy?: boolean;
  acceptedInsurance?: string;
  isVerified?: boolean;
  isActive?: boolean;
  specialties?: string;
  services?: string;
}

export default function ClinicSearchAdvanced() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  
  // Filter state from URL params
  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [region, setRegion] = useState(searchParams.get("region") || "");
  const [specialty, setSpecialty] = useState(searchParams.get("specialty") || "");
  const [service, setService] = useState(searchParams.get("service") || "");
  const [minRating, setMinRating] = useState<number[]>([parseFloat(searchParams.get("minRating") || "0")]);
  const [hasEmergency, setHasEmergency] = useState(searchParams.get("hasEmergency") === "true");
  const [hasLab, setHasLab] = useState(searchParams.get("hasLab") === "true");
  const [hasImaging, setHasImaging] = useState(searchParams.get("hasImaging") === "true");
  const [hasPharmacy, setHasPharmacy] = useState(searchParams.get("hasPharmacy") === "true");
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);

  // Get filter options
  const { data: cities } = trpc.clinicSearch.getCities.useQuery();
  const { data: regions } = trpc.clinicSearch.getRegions.useQuery();
  const { data: specialties } = trpc.clinicSearch.getSpecialties.useQuery();
  const { data: services } = trpc.clinicSearch.getServices.useQuery();

  // Search clinics
  const { data: searchResults, isLoading } = trpc.clinicSearch.search.useQuery({
    query: query || undefined,
    city: city || undefined,
    region: region || undefined,
    specialty: specialty || undefined,
    service: service || undefined,
    minRating: minRating[0] > 0 ? minRating[0] : undefined,
    hasEmergency: hasEmergency || undefined,
    hasLab: hasLab || undefined,
    hasImaging: hasImaging || undefined,
    hasPharmacy: hasPharmacy || undefined,
    limit: 50,
  });

  // Get nearby clinics if user location is available
  const { data: nearbyClinics } = trpc.clinicSearch.nearby.useQuery(
    userLocation
      ? {
          latitude: userLocation.lat,
          longitude: userLocation.lon,
          radiusKm: 5,
          limit: 20,
        }
      : null,
    { enabled: !!userLocation }
  );

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (city) params.set("city", city);
    if (region) params.set("region", region);
    if (specialty) params.set("specialty", specialty);
    if (service) params.set("service", service);
    if (minRating[0] > 0) params.set("minRating", minRating[0].toString());
    if (hasEmergency) params.set("hasEmergency", "true");
    if (hasLab) params.set("hasLab", "true");
    if (hasImaging) params.set("hasImaging", "true");
    if (hasPharmacy) params.set("hasPharmacy", "true");
    
    setSearchParams(params);
  }, [query, city, region, specialty, service, minRating, hasEmergency, hasLab, hasImaging, hasPharmacy, setSearchParams]);

  const handleNearMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      });
    }
  };

  const handleClearFilters = () => {
    setQuery("");
    setCity("");
    setRegion("");
    setSpecialty("");
    setService("");
    setMinRating([0]);
    setHasEmergency(false);
    setHasLab(false);
    setHasImaging(false);
    setHasPharmacy(false);
    setUserLocation(null);
  };

  const clinics = nearbyClinics || searchResults || [];
  const hasActiveFilters = query || city || region || specialty || service || minRating[0] > 0 || hasEmergency || hasLab || hasImaging || hasPharmacy || userLocation;

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">Find Clinics</h1>
          </div>
          <p className="text-muted-foreground">Search and filter clinics by location, services, and specialties</p>
        </div>

        {/* View Mode Tabs */}
        <Tabs value={viewMode} onValueChange={(val) => setViewMode(val as "list" | "map")} className="w-full mb-6">
          <TabsList className="grid w-full grid-cols-2 max-w-xs">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              List
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              Map
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Filters Sidebar */}
              <div className="lg:col-span-1">
                <Card className="sticky top-4">
                  <CardHeader>
                    <CardTitle className="text-lg">Filters</CardTitle>
                    {hasActiveFilters && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearFilters}
                        className="w-full mt-2 text-xs"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Clear All
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Search */}
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Search</Label>
                      <Input
                        placeholder="Clinic name or address"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <Label className="text-sm font-medium mb-2 block">City</Label>
                      <Select value={city} onValueChange={setCity}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent>
                          {cities?.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Region</Label>
                      <Select value={region} onValueChange={setRegion}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                          {regions?.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Specialty & Service */}
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Specialty</Label>
                      <Select value={specialty} onValueChange={setSpecialty}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select specialty" />
                        </SelectTrigger>
                        <SelectContent>
                          {specialties?.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Service</Label>
                      <Select value={service} onValueChange={setService}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service" />
                        </SelectTrigger>
                        <SelectContent>
                          {services?.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Rating */}
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Minimum Rating</Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={minRating}
                          onValueChange={setMinRating}
                          min={0}
                          max={5}
                          step={0.5}
                          className="flex-1"
                        />
                        <span className="text-sm font-medium w-8">{minRating[0].toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Facilities */}
                    <div>
                      <Label className="text-sm font-medium mb-3 block">Facilities</Label>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="emergency"
                            checked={hasEmergency}
                            onCheckedChange={(checked) => setHasEmergency(checked as boolean)}
                          />
                          <Label htmlFor="emergency" className="font-normal cursor-pointer">
                            Emergency
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="lab"
                            checked={hasLab}
                            onCheckedChange={(checked) => setHasLab(checked as boolean)}
                          />
                          <Label htmlFor="lab" className="font-normal cursor-pointer">
                            Lab
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="imaging"
                            checked={hasImaging}
                            onCheckedChange={(checked) => setHasImaging(checked as boolean)}
                          />
                          <Label htmlFor="imaging" className="font-normal cursor-pointer">
                            Imaging
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="pharmacy"
                            checked={hasPharmacy}
                            onCheckedChange={(checked) => setHasPharmacy(checked as boolean)}
                          />
                          <Label htmlFor="pharmacy" className="font-normal cursor-pointer">
                            Pharmacy
                          </Label>
                        </div>
                      </div>
                    </div>

                    {/* Near Me */}
                    <Button onClick={handleNearMe} variant="outline" className="w-full">
                      <MapPin className="w-4 h-4 mr-2" />
                      Near Me
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Results */}
              <div className="lg:col-span-3">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : clinics.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No clinics found</h3>
                      <p className="text-muted-foreground">Try adjusting your filters</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {clinics.map((clinic: Clinic) => (
                      <Card
                        key={clinic.id}
                        className="cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setSelectedClinic(clinic)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <CardTitle className="text-xl">{clinic.name}</CardTitle>
                                {clinic.isVerified && (
                                  <Badge variant="secondary" className="text-xs">
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              <CardDescription className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {clinic.address}, {clinic.city}
                              </CardDescription>
                            </div>
                            {clinic.averageRating && (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-semibold">{clinic.averageRating}</span>
                                <span className="text-xs text-muted-foreground">({clinic.reviewCount})</span>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {clinic.description && (
                            <p className="text-sm text-muted-foreground">{clinic.description}</p>
                          )}

                          {/* Facilities */}
                          <div className="flex flex-wrap gap-2">
                            {clinic.hasEmergency && <Badge variant="outline">Emergency</Badge>}
                            {clinic.hasLab && <Badge variant="outline">Lab</Badge>}
                            {clinic.hasImaging && <Badge variant="outline">Imaging</Badge>}
                            {clinic.hasPharmacy && <Badge variant="outline">Pharmacy</Badge>}
                          </div>

                          {/* Contact */}
                          <div className="flex flex-wrap gap-3 pt-2">
                            <Button variant="ghost" size="sm" className="gap-2">
                              <Phone className="w-4 h-4" />
                              {clinic.phone}
                            </Button>
                            {clinic.website && (
                              <Button variant="ghost" size="sm" className="gap-2" asChild>
                                <a href={clinic.website} target="_blank" rel="noopener noreferrer">
                                  <Globe className="w-4 h-4" />
                                  Website
                                </a>
                              </Button>
                            )}
                          </div>

                          {clinic.distance && (
                            <p className="text-sm text-muted-foreground">
                              {clinic.distance.toFixed(1)} km away
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="map">
            {clinics.length > 0 ? (
              <PharmacyClinicMap items={clinics} type="clinic" />
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No clinics to display on map</h3>
                  <p className="text-muted-foreground">Try adjusting your filters</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Clinic Details Modal */}
        {selectedClinic && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>{selectedClinic.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" />
                    {selectedClinic.address}
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedClinic(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedClinic.description && (
                  <p>{selectedClinic.description}</p>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Contact</h4>
                    <p className="text-sm">{selectedClinic.phone}</p>
                    {selectedClinic.email && <p className="text-sm">{selectedClinic.email}</p>}
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Rating</h4>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{selectedClinic.averageRating || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
