import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { PharmacyClinicMap } from "@/components/PharmacyClinicMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, List, Map, Phone, Globe, Loader2 } from "lucide-react";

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
  rating?: number;
  operatingHours?: string;
  hasEmergency?: boolean;
  hasLab?: boolean;
  hasImaging?: boolean;
  hasPharmacy?: boolean;
  acceptedInsurance?: string;
  isVerified?: boolean;
  isActive?: boolean;
  type: "clinic";
}

export default function ClinicDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  // Get all clinics
  const { data: allClinics, isLoading: isLoadingAll } = trpc.pharmacyClinic.getAllClinics.useQuery(
    undefined,
    { enabled: true }
  );

  // Search clinics
  const { data: searchResults, isLoading: isLoadingSearch } = trpc.pharmacyClinic.searchClinics.useQuery(
    searchQuery
      ? {
          query: searchQuery,
          limit: 50,
        }
      : { query: "", limit: 50 },
    { enabled: !!searchQuery }
  );

  // Get clinics by city
  const { data: cityResults, isLoading: isLoadingCity } = trpc.pharmacyClinic.getClinicsByCity.useQuery(
    selectedCity
      ? {
          city: selectedCity,
        }
      : { city: "" },
    { enabled: !!selectedCity }
  );

  // Get clinics by specialty
  const { data: specialtyResults, isLoading: isLoadingSpecialty } = trpc.pharmacyClinic.getClinicsBySpecialty.useQuery(
    selectedSpecialty
      ? {
          specialty: selectedSpecialty,
        }
      : { specialty: "" },
    { enabled: !!selectedSpecialty }
  );

  const clinics: Clinic[] = (
    searchQuery && searchResults
      ? (searchResults as any[]).map((c: any) => ({ ...c, type: "clinic" as const }))
      : selectedSpecialty && specialtyResults
        ? (specialtyResults as any[]).map((c: any) => ({ ...c, type: "clinic" as const }))
        : selectedCity && cityResults
          ? (cityResults as any[]).map((c: any) => ({ ...c, type: "clinic" as const }))
          : allClinics
            ? (allClinics as any[]).map((c: any) => ({ ...c, type: "clinic" as const }))
            : []
  ) as Clinic[];

  const isLoading = isLoadingAll || isLoadingSearch || isLoadingCity || isLoadingSpecialty;

  // Get unique cities and specialties
  const cities = Array.from(
    new Set(
      ((allClinics as any[]) || [])
        .map((c: any) => c.city)
        .filter(Boolean)
    )
  ) as string[];

  const specialties = Array.from(
    new Set(
      ((allClinics as any[]) || [])
        .flatMap((c: any) => {
          if (!c.specialties) return [];
          try {
            return JSON.parse(c.specialties);
          } catch {
            return [];
          }
        })
        .filter(Boolean)
    )
  ) as string[];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container py-4">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            Clinic Directory
          </h1>
        </div>
      </div>

      <div className="container py-8">
        {/* Search and Filter Controls */}
        <Card className="mb-8 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Search & Filter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-4 gap-4">
              {/* Search Query */}
              <div>
                <label className="text-sm font-medium mb-2 block">Search Clinic</label>
                <Input
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* City Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">Filter by City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">All Cities</option>
                  {cities.map((city: string) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Specialty Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">Filter by Specialty</label>
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="">All Specialties</option>
                  {specialties.map((specialty: string) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              {/* View Mode Toggle */}
              <div>
                <label className="text-sm font-medium mb-2 block">View Mode</label>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "list" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="flex-1"
                  >
                    <List className="w-4 h-4 mr-1" />
                    List
                  </Button>
                  <Button
                    variant={viewMode === "map" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("map")}
                    className="flex-1"
                  >
                    <Map className="w-4 h-4 mr-1" />
                    Map
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">{clinics.length} Clinics</h2>
            {searchQuery && <p className="text-sm text-muted-foreground">Matching "{searchQuery}"</p>}
            {selectedCity && <p className="text-sm text-muted-foreground">In {selectedCity}</p>}
            {selectedSpecialty && <p className="text-sm text-muted-foreground">Specialty: {selectedSpecialty}</p>}
          </div>
          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
        </div>

        {/* Content */}
        {clinics.length > 0 ? (
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "map")}>
            {/* List View */}
            <TabsContent value="list" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clinics.map((clinic) => (
                  <Card
                    key={clinic.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedClinic?.id === clinic.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => {
                      setSelectedClinic(clinic);
                      setViewMode("map");
                    }}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{clinic.name}</CardTitle>
                          {clinic.isVerified && (
                            <Badge className="mt-2" variant="default">
                              ✓ Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {clinic.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {clinic.description}
                        </p>
                      )}

                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p>{clinic.address}</p>
                          <p className="text-muted-foreground">{clinic.city}</p>
                        </div>
                      </div>

                      {clinic.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                          <a
                            href={`tel:${clinic.phone}`}
                            className="text-sm text-primary hover:underline"
                          >
                            {clinic.phone}
                          </a>
                        </div>
                      )}

                      {clinic.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-primary flex-shrink-0" />
                          <a
                            href={clinic.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline truncate"
                          >
                            {clinic.website}
                          </a>
                        </div>
                      )}

                      {/* Facilities */}
                      <div className="flex flex-wrap gap-1 pt-2">
                        {clinic.hasEmergency && (
                          <Badge variant="outline" className="text-xs">
                            🚑 Emergency
                          </Badge>
                        )}
                        {clinic.hasLab && (
                          <Badge variant="outline" className="text-xs">
                            🧪 Lab
                          </Badge>
                        )}
                        {clinic.hasImaging && (
                          <Badge variant="outline" className="text-xs">
                            🖼️ Imaging
                          </Badge>
                        )}
                        {clinic.hasPharmacy && (
                          <Badge variant="outline" className="text-xs">
                            💊 Pharmacy
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Map View */}
            <TabsContent value="map">
              <PharmacyClinicMap
                facilities={clinics}
                isLoading={isLoading}
                onSelectFacility={(facility) => setSelectedClinic(facility as Clinic)}
                selectedFacilityId={selectedClinic?.id}
                mapHeight="h-[600px]"
              />
            </TabsContent>
          </Tabs>
        ) : (
          <Card className="shadow-sm">
            <CardContent className="pt-12 pb-12 text-center">
              <MapPin className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Clinics Found</h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No clinics match your search for "${searchQuery}"`
                  : selectedCity
                    ? `No clinics found in ${selectedCity}`
                    : selectedSpecialty
                      ? `No clinics found for ${selectedSpecialty}`
                      : "No clinics available"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
