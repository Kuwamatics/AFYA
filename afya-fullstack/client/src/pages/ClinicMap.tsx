import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { PharmacyClinicMap } from "@/components/PharmacyClinicMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Search, Loader2, AlertCircle, MapPinOff } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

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

export default function ClinicMap() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchRadius, setSearchRadius] = useState(50);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [searchCity, setSearchCity] = useState("");
  const [searchSpecialty, setSearchSpecialty] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);

  // Get nearby clinics
  const { data: nearbyData, isLoading: isLoadingNearby } = trpc.locationQuery.getNearByClinics.useQuery(
    userLocation
      ? {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          radiusKm: searchRadius,
          limit: 50,
          active: true,
        }
      : { latitude: 0, longitude: 0, radiusKm: 50, limit: 50, active: true },
    { enabled: !!userLocation }
  );

  // Search clinics by city
  const { data: cityData, isLoading: isLoadingCity } = trpc.locationQuery.searchClinicsByLocation.useQuery(
    searchCity
      ? {
          city: searchCity,
          active: true,
          limit: 50,
        }
      : { city: "", active: true, limit: 50 },
    { enabled: !!searchCity }
  );

  // Get user's current location
  const handleGetLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        setLocationError(`Unable to get your location: ${error.message}`);
      }
    );
  };

  const clinics: Clinic[] = (
    searchCity && cityData?.clinics
      ? cityData.clinics.map((c) => ({ ...c, type: "clinic" as const }))
      : nearbyData?.clinics
        ? nearbyData.clinics.map((c) => ({ ...c, type: "clinic" as const }))
        : []
  ) as Clinic[];

  const isLoading = isLoadingNearby || isLoadingCity;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <MapPin className="w-8 h-8 text-primary" />
              Find Clinics
            </h1>
            <Button variant="outline" onClick={() => navigate("/clinic-directory")}>
              List View
            </Button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Search Controls */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {/* Location Button */}
          <div>
            <label className="text-sm font-medium mb-2 block">Your Location</label>
            <Button
              onClick={handleGetLocation}
              className="w-full"
              variant={userLocation ? "default" : "outline"}
            >
              <MapPin className="w-4 h-4 mr-2" />
              {userLocation ? "Location Found" : "Find My Location"}
            </Button>
            {locationError && (
              <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {locationError}
              </p>
            )}
          </div>

          {/* Search Radius */}
          {userLocation && (
            <div>
              <label className="text-sm font-medium mb-2 block">Search Radius</label>
              <div className="flex items-center gap-2">
                <Input
                  type="range"
                  min="1"
                  max="100"
                  value={searchRadius}
                  onChange={(e) => setSearchRadius(parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-medium w-12">{searchRadius} km</span>
              </div>
            </div>
          )}

          {/* Search by City */}
          <div>
            <label className="text-sm font-medium mb-2 block">Search by City</label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter city name..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSearchCity("")}
                disabled={!searchCity}
              >
                <MapPinOff className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {clinics.length} Clinics Found
            </h2>
            {userLocation && (
              <p className="text-sm text-muted-foreground">
                Within {searchRadius} km of your location
              </p>
            )}
            {searchCity && (
              <p className="text-sm text-muted-foreground">
                In {searchCity}
              </p>
            )}
          </div>
          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
        </div>

        {/* Map View */}
        {clinics.length > 0 ? (
          <PharmacyClinicMap
            facilities={clinics}
            isLoading={isLoading}
            onSelectFacility={(facility) => setSelectedClinic(facility as Clinic)}
            selectedFacilityId={selectedClinic?.id}
            mapHeight="h-[600px]"
          />
        ) : (
          <Card className="shadow-sm">
            <CardContent className="pt-12 pb-12 text-center">
              <MapPin className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Clinics Found</h3>
              <p className="text-muted-foreground mb-6">
                {userLocation
                  ? `No clinics found within ${searchRadius} km of your location. Try increasing the search radius.`
                  : "Click 'Find My Location' to search for nearby clinics, or enter a city name to search."}
              </p>
              {!userLocation && (
                <Button onClick={handleGetLocation}>
                  <MapPin className="w-4 h-4 mr-2" />
                  Find My Location
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Clinic List */}
        {clinics.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Clinic List</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {clinics.map((clinic) => (
                <Card
                  key={clinic.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedClinic?.id === clinic.id
                      ? "ring-2 ring-primary"
                      : ""
                  }`}
                  onClick={() => setSelectedClinic(clinic)}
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
                    {clinic.distance !== undefined && (
                      <p className="text-sm font-semibold text-primary">
                        {clinic.distance.toFixed(1)} km away
                      </p>
                    )}
                    {clinic.phone && (
                      <a
                        href={`tel:${clinic.phone}`}
                        className="text-sm text-primary hover:underline block"
                      >
                        {clinic.phone}
                      </a>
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
          </div>
        )}
      </div>
    </div>
  );
}
