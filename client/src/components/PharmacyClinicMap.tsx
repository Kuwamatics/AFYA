import { useEffect, useRef, useState } from "react";
import { MapPin, Phone, Globe, Clock, Star, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface Facility {
  id: number;
  name: string;
  address: string;
  city: string;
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
  type: "pharmacy" | "clinic";
}

interface PharmacyClinicMapProps {
  facilities: Facility[];
  isLoading?: boolean;
  onSelectFacility?: (facility: Facility) => void;
  selectedFacilityId?: number;
  mapHeight?: string;
}

export function PharmacyClinicMap({
  facilities,
  isLoading = false,
  onSelectFacility,
  selectedFacilityId,
  mapHeight = "h-96",
}: PharmacyClinicMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);

  useEffect(() => {
    if (!mapRef.current || facilities.length === 0) return;

    // Initialize map
    const center = {
      lat: parseFloat(facilities[0].latitude?.toString() || "-1.2865"),
      lng: parseFloat(facilities[0].longitude?.toString() || "36.8172"),
    };

    if (!googleMapRef.current) {
      googleMapRef.current = new google.maps.Map(mapRef.current, {
        zoom: 13,
        center,
        mapTypeControl: true,
        fullscreenControl: true,
        streetViewControl: true,
      });
    }

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Add markers for each facility
    facilities.forEach((facility) => {
      const lat = parseFloat(facility.latitude?.toString() || "0");
      const lng = parseFloat(facility.longitude?.toString() || "0");

      if (lat === 0 && lng === 0) return; // Skip if no coordinates

      const marker = new google.maps.Marker({
        position: { lat, lng },
        map: googleMapRef.current,
        title: facility.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: facility.id === selectedFacilityId ? 12 : 8,
          fillColor: facility.type === "pharmacy" ? "#10b981" : "#0ea5e9",
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 2,
        },
      });

      marker.addListener("click", () => {
        setSelectedFacility(facility);
        onSelectFacility?.(facility);

        // Show info window
        if (infoWindowRef.current) {
          infoWindowRef.current.close();
        }

        const content = `
          <div class="p-3 max-w-xs">
            <h3 class="font-bold text-sm mb-1">${facility.name}</h3>
            <p class="text-xs text-gray-600 mb-2">${facility.address}</p>
            <div class="flex items-center gap-1 text-xs mb-2">
              <span class="font-semibold">${facility.distance?.toFixed(1) || "N/A"} km</span>
            </div>
            ${facility.phone ? `<p class="text-xs"><strong>Phone:</strong> ${facility.phone}</p>` : ""}
          </div>
        `;

        infoWindowRef.current = new google.maps.InfoWindow({ content });
        infoWindowRef.current.open(googleMapRef.current, marker);
      });

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers
    if (markersRef.current.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      markersRef.current.forEach((marker) => {
        bounds.extend(marker.getPosition()!);
      });
      googleMapRef.current.fitBounds(bounds);
    }
  }, [facilities, selectedFacilityId, onSelectFacility]);

  if (isLoading) {
    return (
      <div className={`${mapHeight} bg-gray-100 rounded-lg flex items-center justify-center`}>
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      {/* Map */}
      <div className="lg:col-span-2">
        <div
          ref={mapRef}
          className={`${mapHeight} rounded-lg border border-border shadow-sm`}
        />
      </div>

      {/* Facility Details Sidebar */}
      <div className="lg:col-span-1">
        {selectedFacility ? (
          <Card className="shadow-sm sticky top-4">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{selectedFacility.name}</CardTitle>
                  <Badge className="mt-2" variant={selectedFacility.type === "pharmacy" ? "default" : "secondary"}>
                    {selectedFacility.type === "pharmacy" ? "Pharmacy" : "Clinic"}
                  </Badge>
                </div>
                {selectedFacility.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">{selectedFacility.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Distance */}
              {selectedFacility.distance !== undefined && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50">
                  <Navigation className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Distance</p>
                    <p className="font-semibold">{selectedFacility.distance.toFixed(1)} km away</p>
                  </div>
                </div>
              )}

              {/* Address */}
              <div className="flex gap-3">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium text-sm">
                    {selectedFacility.address}
                    {selectedFacility.city && `, ${selectedFacility.city}`}
                  </p>
                </div>
              </div>

              {/* Phone */}
              {selectedFacility.phone && (
                <div className="flex gap-3">
                  <Phone className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <a
                      href={`tel:${selectedFacility.phone}`}
                      className="font-medium text-sm text-primary hover:underline"
                    >
                      {selectedFacility.phone}
                    </a>
                  </div>
                </div>
              )}

              {/* Website */}
              {selectedFacility.website && (
                <div className="flex gap-3">
                  <Globe className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Website</p>
                    <a
                      href={selectedFacility.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-sm text-primary hover:underline truncate"
                    >
                      {selectedFacility.website}
                    </a>
                  </div>
                </div>
              )}

              {/* Operating Hours */}
              {selectedFacility.operatingHours && (
                <div className="flex gap-3">
                  <Clock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Hours</p>
                    <p className="font-medium text-sm">{selectedFacility.operatingHours}</p>
                  </div>
                </div>
              )}

              {/* Facilities (for clinics) */}
              {selectedFacility.type === "clinic" && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Facilities</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedFacility.hasEmergency && (
                      <Badge variant="outline" className="text-xs">
                        🚑 Emergency
                      </Badge>
                    )}
                    {selectedFacility.hasLab && (
                      <Badge variant="outline" className="text-xs">
                        🧪 Lab
                      </Badge>
                    )}
                    {selectedFacility.hasImaging && (
                      <Badge variant="outline" className="text-xs">
                        🖼️ Imaging
                      </Badge>
                    )}
                    {selectedFacility.hasPharmacy && (
                      <Badge variant="outline" className="text-xs">
                        💊 Pharmacy
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Directions Button */}
              <Button
                className="w-full"
                onClick={() => {
                  const lat = parseFloat(selectedFacility.latitude?.toString() || "0");
                  const lng = parseFloat(selectedFacility.longitude?.toString() || "0");
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
                    "_blank"
                  );
                }}
              >
                <Navigation className="w-4 h-4 mr-2" />
                Get Directions
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm">
            <CardContent className="pt-6 text-center">
              <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground">Click on a marker to view facility details</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
