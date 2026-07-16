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

interface Pharmacy {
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
  acceptedPaymentMethods?: string;
  isVerified?: boolean;
  isActive?: boolean;
  services?: string;
}

export default function PharmacySearchAdvanced() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  
  // Filter state from URL params
  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [region, setRegion] = useState(searchParams.get("region") || "");
  const [service, setService] = useState(searchParams.get("service") || "");
  const [paymentMethod, setPaymentMethod] = useState(searchParams.get("paymentMethod") || "");
  const [minRating, setMinRating] = useState<number[]>([parseFloat(searchParams.get("minRating") || "0")]);
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);

  // Get filter options
  const { data: cities } = trpc.pharmacySearchAdvanced.getCities.useQuery();
  const { data: regions } = trpc.pharmacySearchAdvanced.getRegions.useQuery();
  const { data: services } = trpc.pharmacySearchAdvanced.getServices.useQuery();
  const { data: paymentMethods } = trpc.pharmacySearchAdvanced.getPaymentMethods.useQuery();

  // Search pharmacies
  const { data: searchResults, isLoading } = trpc.pharmacySearchAdvanced.search.useQuery({
    query: query || undefined,
    city: city || undefined,
    region: region || undefined,
    service: service || undefined,
    paymentMethod: paymentMethod || undefined,
    minRating: minRating[0] > 0 ? minRating[0] : undefined,
    limit: 50,
  });

  // Get nearby pharmacies if user location is available
  const { data: nearbyPharmacies } = trpc.pharmacySearchAdvanced.nearby.useQuery(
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
    if (service) params.set("service", service);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);
    if (minRating[0] > 0) params.set("minRating", minRating[0].toString());
    
    setSearchParams(params);
  }, [query, city, region, service, paymentMethod, minRating, setSearchParams]);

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
    setService("");
    setPaymentMethod("");
    setMinRating([0]);
    setUserLocation(null);
  };

  const pharmacies = nearbyPharmacies || searchResults || [];
  const hasActiveFilters = query || city || region || service || paymentMethod || minRating[0] > 0 || userLocation;

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">Find Pharmacies</h1>
          </div>
          <p className="text-muted-foreground">Search and filter pharmacies by location, services, and ratings</p>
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
                        placeholder="Pharmacy name or address"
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

                    {/* Service & Payment */}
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

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Payment Method</Label>
                      <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentMethods?.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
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
                ) : pharmacies.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No pharmacies found</h3>
                      <p className="text-muted-foreground">Try adjusting your filters</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {pharmacies.map((pharmacy: Pharmacy) => (
                      <Card
                        key={pharmacy.id}
                        className="cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setSelectedPharmacy(pharmacy)}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <CardTitle className="text-xl">{pharmacy.name}</CardTitle>
                                {pharmacy.isVerified && (
                                  <Badge variant="secondary" className="text-xs">
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              <CardDescription className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {pharmacy.address}, {pharmacy.city}
                              </CardDescription>
                            </div>
                            {pharmacy.averageRating && (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-semibold">{pharmacy.averageRating}</span>
                                <span className="text-xs text-muted-foreground">({pharmacy.reviewCount})</span>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {pharmacy.description && (
                            <p className="text-sm text-muted-foreground">{pharmacy.description}</p>
                          )}

                          {/* Services */}
                          {pharmacy.services && (
                            <div className="flex flex-wrap gap-2">
                              {JSON.parse(pharmacy.services).slice(0, 3).map((s: string) => (
                                <Badge key={s} variant="outline">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {/* Contact */}
                          <div className="flex flex-wrap gap-3 pt-2">
                            <Button variant="ghost" size="sm" className="gap-2">
                              <Phone className="w-4 h-4" />
                              {pharmacy.phone}
                            </Button>
                            {pharmacy.website && (
                              <Button variant="ghost" size="sm" className="gap-2" asChild>
                                <a href={pharmacy.website} target="_blank" rel="noopener noreferrer">
                                  <Globe className="w-4 h-4" />
                                  Website
                                </a>
                              </Button>
                            )}
                          </div>

                          {pharmacy.distance && (
                            <p className="text-sm text-muted-foreground">
                              {pharmacy.distance.toFixed(1)} km away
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
            {pharmacies.length > 0 ? (
              <PharmacyClinicMap items={pharmacies} type="pharmacy" />
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No pharmacies to display on map</h3>
                  <p className="text-muted-foreground">Try adjusting your filters</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Pharmacy Details Modal */}
        {selectedPharmacy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>{selectedPharmacy.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" />
                    {selectedPharmacy.address}
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPharmacy(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedPharmacy.description && (
                  <p>{selectedPharmacy.description}</p>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Contact</h4>
                    <p className="text-sm">{selectedPharmacy.phone}</p>
                    {selectedPharmacy.email && <p className="text-sm">{selectedPharmacy.email}</p>}
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Rating</h4>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{selectedPharmacy.averageRating || "N/A"}</span>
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
