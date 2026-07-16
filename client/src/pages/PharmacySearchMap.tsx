import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Map } from "@/components/Map";
import { MapPin, Search, Filter, Loader2, Phone, MapPinIcon, Star } from "lucide-react";
import { toast } from "sonner";

interface Pharmacy {
  id: number;
  name: string;
  address: string;
  city: string;
  region: string | null;
  phone: string;
  email: string | null;
  website: string | null;
  latitude: number | null;
  longitude: number | null;
  isVerified: boolean;
  isActive: boolean;
  distance?: number | null;
}

export default function PharmacySearchMap() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [radius, setRadius] = useState(5);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  // Queries
  const citiesQuery = trpc.pharmacySearch.getCities.useQuery();
  const regionsQuery = trpc.pharmacySearch.getRegions.useQuery();
  const searchQuery_trpc = trpc.pharmacySearch.searchPharmacies.useQuery(
    {
      query: searchQuery || undefined,
      city: selectedCity || undefined,
      region: selectedRegion || undefined,
      latitude: userLocation?.lat,
      longitude: userLocation?.lng,
      radius,
      isActive: true,
      isVerified: true,
      limit: 100,
    },
    { enabled: true }
  );

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          toast.info("Enable location for nearby pharmacies");
        }
      );
    }
  }, []);

  const handleNearMe = () => {
    if (!userLocation) {
      toast.error("Location not available");
      return;
    }
    setSearchQuery("");
    setSelectedCity("");
    setSelectedRegion("");
  };

  const pharmacies = searchQuery_trpc.data || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">Find Pharmacies</h1>
          </div>
          <p className="text-muted-foreground">Search and locate pharmacies near you</p>
        </div>

        {/* Search & Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Search & Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* City Filter */}
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="px-3 py-2 border rounded-md bg-background"
              >
                <option value="">All Cities</option>
                {citiesQuery.data?.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>

              {/* Region Filter */}
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-3 py-2 border rounded-md bg-background"
              >
                <option value="">All Regions</option>
                {regionsQuery.data?.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>

              {/* Radius */}
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={radius}
                  onChange={(e) => setRadius(parseInt(e.target.value))}
                  className="w-16"
                />
                <span className="text-sm text-muted-foreground">km</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleNearMe} variant="outline">
                📍 Near Me
              </Button>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCity("");
                  setSelectedRegion("");
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* View Toggle */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={viewMode === "map" ? "default" : "outline"}
            onClick={() => setViewMode("map")}
          >
            🗺️ Map View
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            onClick={() => setViewMode("list")}
          >
            📋 List View
          </Button>
          <span className="text-sm text-muted-foreground ml-auto pt-2">
            {pharmacies.length} pharmacies found
          </span>
        </div>

        {/* Map View */}
        {viewMode === "map" && (
          <Card className="mb-8">
            <CardContent className="p-0">
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPinIcon className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    Map view requires Google Maps integration
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Showing {pharmacies.length} pharmacies
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* List View */}
        {viewMode === "list" && (
          <div className="space-y-4">
            {searchQuery_trpc.isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : pharmacies.length > 0 ? (
              pharmacies.map((pharmacy) => (
                <Card
                  key={pharmacy.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedPharmacy(pharmacy)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold">{pharmacy.name}</h3>
                          {pharmacy.isVerified && (
                            <Badge className="bg-green-100 text-green-800">Verified</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {pharmacy.address}, {pharmacy.city}
                          {pharmacy.region && `, ${pharmacy.region}`}
                        </p>
                      </div>
                      {pharmacy.distance !== null && (
                        <div className="text-right">
                          <div className="text-lg font-semibold text-primary">
                            {pharmacy.distance.toFixed(1)} km
                          </div>
                          <p className="text-xs text-muted-foreground">away</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <a href={`tel:${pharmacy.phone}`} className="text-primary hover:underline">
                          {pharmacy.phone}
                        </a>
                      </div>
                      {pharmacy.email && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">📧</span>
                          <a href={`mailto:${pharmacy.email}`} className="text-primary hover:underline">
                            Email
                          </a>
                        </div>
                      )}
                      {pharmacy.website && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">🌐</span>
                          <a
                            href={pharmacy.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            Website
                          </a>
                        </div>
                      )}
                    </div>

                    <Button className="mt-4 w-full" onClick={() => setSelectedPharmacy(pharmacy)}>
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No pharmacies found matching your criteria</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Pharmacy Details Modal */}
        {selectedPharmacy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{selectedPharmacy.name}</CardTitle>
                    <CardDescription>{selectedPharmacy.city}</CardDescription>
                  </div>
                  <button
                    onClick={() => setSelectedPharmacy(null)}
                    className="text-2xl text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-semibold mb-1">Address</p>
                  <p className="text-sm text-muted-foreground">{selectedPharmacy.address}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold mb-1">Location</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedPharmacy.city}
                    {selectedPharmacy.region && `, ${selectedPharmacy.region}`}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold mb-1">Contact</p>
                  <p className="text-sm">
                    <a href={`tel:${selectedPharmacy.phone}`} className="text-primary hover:underline">
                      {selectedPharmacy.phone}
                    </a>
                  </p>
                  {selectedPharmacy.email && (
                    <p className="text-sm">
                      <a
                        href={`mailto:${selectedPharmacy.email}`}
                        className="text-primary hover:underline"
                      >
                        {selectedPharmacy.email}
                      </a>
                    </p>
                  )}
                </div>

                {selectedPharmacy.distance !== null && (
                  <div>
                    <p className="text-sm font-semibold mb-1">Distance</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedPharmacy.distance.toFixed(1)} km away
                    </p>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button className="flex-1" onClick={() => window.open(`tel:${selectedPharmacy.phone}`)}>
                    Call
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelectedPharmacy(null)}
                  >
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
