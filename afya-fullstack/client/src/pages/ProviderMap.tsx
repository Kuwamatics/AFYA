import { useEffect, useRef, useState } from "react";
import { MapView } from "@/components/Map";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";

// Kenya's approximate center coordinates
const KENYA_CENTER = { lat: -0.0236, lng: 37.9062 };

// Helper function to create custom marker content
function createMarkerContent(emoji: string, color: string): HTMLElement {
  const div = document.createElement("div");
  div.innerHTML = emoji;
  div.style.fontSize = "24px";
  div.style.width = "32px";
  div.style.height = "32px";
  div.style.display = "flex";
  div.style.alignItems = "center";
  div.style.justifyContent = "center";
  div.style.borderRadius = "50%";
  div.style.backgroundColor = color;
  div.style.border = "2px solid white";
  div.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";
  return div;
}

interface ProviderMarker {
  id: number;
  name: string;
  location: string;
  rating: number;
  distance?: number;
  latitude?: number;
  longitude?: number;
  phone?: string;
  bio?: string;
}

export function ProviderMap() {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<ProviderMarker | null>(null);
  const [mapCenter, setMapCenter] = useState(KENYA_CENTER);

  // Fetch providers with location data
  const { data: providers } = trpc.psychiatrist.list.useQuery({
    userLatitude: userLocation?.lat,
    userLongitude: userLocation?.lng,
    maxDistanceKm: 100, // Show providers within 100km
  });

  // Get user's location
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(location);
          setMapCenter(location);
          if (mapRef.current) {
            mapRef.current.setCenter(location);
            mapRef.current.setZoom(14);
          }
        },
        () => alert("Unable to get your location")
      );
    }
  };

  // Add markers to map
  useEffect(() => {
    if (!mapRef.current || !providers) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.element?.remove());
    markersRef.current = [];

    // Add user location marker if available
    if (userLocation && window.google) {
      const userMarker = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: userLocation,
        title: "Your Location",
        content: createMarkerContent("📍", "#2563eb"),
      });
      markersRef.current.push(userMarker);
    }

    // Add provider markers
    providers.forEach((provider) => {
      if (!provider.psychiatrist.latitude || !provider.psychiatrist.longitude) return;

      const position = {
        lat: Number(provider.psychiatrist.latitude),
        lng: Number(provider.psychiatrist.longitude),
      };

      const marker = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position,
        title: provider.user.name ?? "Provider",
        content: createMarkerContent("🏥", "#059669"),
      });

      marker.addListener("click", () => {
        setSelectedProvider({
          id: provider.psychiatrist.id,
          name: provider.user.name ?? "Provider",
          location: provider.psychiatrist.location ?? "Unknown",
          rating: Number(provider.psychiatrist.rating),
          distance: (provider as any).distance,
          phone: provider.user.phone ?? undefined,
          bio: provider.psychiatrist.bio ?? undefined,
        });
      });

      markersRef.current.push(marker);
    });
  }, [providers, userLocation]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="gradient-hero py-12">
        <div className="container text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Find Providers Near You</h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">
            Discover mental health professionals in Kenya on our interactive map
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3">
            <Card className="shadow-md overflow-hidden">
              <MapView
                initialCenter={mapCenter}
                initialZoom={10}
                onMapReady={(map) => {
                  mapRef.current = map;
                }}
                className="h-[600px]"
              />
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20 shadow-sm">
              <CardContent className="p-5 space-y-4">
                <div>
                  <h3 className="font-semibold text-foreground mb-3">Your Location</h3>
                  <Button
                    onClick={handleGetLocation}
                    variant={userLocation ? "default" : "outline"}
                    className="w-full"
                  >
                    {userLocation ? "📍 Location Found" : "📍 Find My Location"}
                  </Button>
                </div>

                {userLocation && (
                  <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                    <p>Lat: {userLocation.lat.toFixed(4)}</p>
                    <p>Lng: {userLocation.lng.toFixed(4)}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-foreground mb-3">
                    Providers Found: {providers?.length ?? 0}
                  </h3>
                </div>

                {selectedProvider && (
                  <div className="border-t pt-4 space-y-3">
                    <h4 className="font-semibold text-foreground">{selectedProvider.name}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{selectedProvider.location}</span>
                      </div>
                      {selectedProvider.distance !== undefined && selectedProvider.distance !== Infinity && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-primary">
                            {selectedProvider.distance.toFixed(1)} km away
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span>{selectedProvider.rating.toFixed(1)}</span>
                      </div>
                      {selectedProvider.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span>{selectedProvider.phone}</span>
                        </div>
                      )}
                    </div>
                    {selectedProvider.bio && (
                      <p className="text-xs text-muted-foreground line-clamp-3">{selectedProvider.bio}</p>
                    )}
                    <Button className="w-full mt-2">View Profile</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
