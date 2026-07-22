import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { PharmacyClinicMap } from "@/components/PharmacyClinicMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, List, Map, Phone, Globe, Star, Loader2 } from "lucide-react";

interface Pharmacy {
  id: number;
  name: string;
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
  acceptedInsurance?: string;
  isVerified?: boolean;
  isActive?: boolean;
  type: "pharmacy";
}

export default function PharmacyDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  // Get all pharmacies
  const { data: allPharmacies, isLoading: isLoadingAll } = trpc.pharmacyClinic.getAllPharmacies.useQuery(
    undefined,
    { enabled: true }
  );

  // Search pharmacies
  const { data: searchResults, isLoading: isLoadingSearch } = trpc.pharmacyClinic.searchPharmacies.useQuery(
    searchQuery
      ? {
          query: searchQuery,
          limit: 50,
        }
      : { query: "", limit: 50 },
    { enabled: !!searchQuery }
  );

  // Get pharmacies by city
  const { data: cityResults, isLoading: isLoadingCity } = trpc.pharmacyClinic.getPharmaciesByCity.useQuery(
    selectedCity
      ? {
          city: selectedCity,
        }
      : { city: "" },
    { enabled: !!selectedCity }
  );

  const pharmacies: Pharmacy[] = (
    searchQuery && searchResults
      ? (searchResults as any[]).map((p: any) => ({ ...p, type: "pharmacy" as const }))
      : selectedCity && cityResults
        ? (cityResults as any[]).map((p: any) => ({ ...p, type: "pharmacy" as const }))
        : allPharmacies
          ? (allPharmacies as any[]).map((p: any) => ({ ...p, type: "pharmacy" as const }))
          : []
  ) as Pharmacy[];

  const isLoading = isLoadingAll || isLoadingSearch || isLoadingCity;

  // Get unique cities
  const cities = Array.from(
    new Set(
      ((allPharmacies as any[]) || [])
        .map((p: any) => p.city)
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
            Pharmacy Directory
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
            <div className="grid md:grid-cols-3 gap-4">
              {/* Search Query */}
              <div>
                <label className="text-sm font-medium mb-2 block">Search Pharmacy</label>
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
            <h2 className="text-xl font-semibold">{pharmacies.length} Pharmacies</h2>
            {searchQuery && <p className="text-sm text-muted-foreground">Matching "{searchQuery}"</p>}
            {selectedCity && <p className="text-sm text-muted-foreground">In {selectedCity}</p>}
          </div>
          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
        </div>

        {/* Content */}
        {pharmacies.length > 0 ? (
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "map")}>
            {/* List View */}
            <TabsContent value="list" className="space-y-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pharmacies.map((pharmacy) => (
                  <Card
                    key={pharmacy.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedPharmacy?.id === pharmacy.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => {
                      setSelectedPharmacy(pharmacy);
                      setViewMode("map");
                    }}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{pharmacy.name}</CardTitle>
                          {pharmacy.isVerified && (
                            <Badge className="mt-2" variant="default">
                              ✓ Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p>{pharmacy.address}</p>
                          <p className="text-muted-foreground">{pharmacy.city}</p>
                        </div>
                      </div>

                      {pharmacy.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                          <a
                            href={`tel:${pharmacy.phone}`}
                            className="text-sm text-primary hover:underline"
                          >
                            {pharmacy.phone}
                          </a>
                        </div>
                      )}

                      {pharmacy.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-primary flex-shrink-0" />
                          <a
                            href={pharmacy.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline truncate"
                          >
                            {pharmacy.website}
                          </a>
                        </div>
                      )}

                      {pharmacy.operatingHours && (
                        <p className="text-sm text-muted-foreground">
                          <strong>Hours:</strong> {pharmacy.operatingHours}
                        </p>
                      )}

                      {pharmacy.acceptedInsurance && (
                        <p className="text-sm text-muted-foreground">
                          <strong>Insurance:</strong> {pharmacy.acceptedInsurance}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Map View */}
            <TabsContent value="map">
              <PharmacyClinicMap
                facilities={pharmacies}
                isLoading={isLoading}
                onSelectFacility={(facility) => setSelectedPharmacy(facility as Pharmacy)}
                selectedFacilityId={selectedPharmacy?.id}
                mapHeight="h-[600px]"
              />
            </TabsContent>
          </Tabs>
        ) : (
          <Card className="shadow-sm">
            <CardContent className="pt-12 pb-12 text-center">
              <MapPin className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Pharmacies Found</h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? `No pharmacies match your search for "${searchQuery}"`
                  : selectedCity
                    ? `No pharmacies found in ${selectedCity}`
                    : "No pharmacies available"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
