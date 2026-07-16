import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Star, MapPin, Clock, Video, Search, Filter, Loader2, ChevronDown, X, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { PROVIDER_TYPES, PROVIDER_TYPE_LABELS, PROVIDER_TYPE_COLORS, AGE_GROUPS, SERVICE_OFFERINGS_BY_CATEGORY } from "../../../shared/providerTypes";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { formatProviderName } from "../../../shared/formatProviderName";
import { FavoriteButton } from "@/components/FavoriteButton";
import { SPECIALTIES } from "../../../shared/specialtiesAndConditions";
import { SpecialtyDropdown } from "@/components/SpecialtyAccordion";


// Get name initials (e.g., "John Smith" -> "J.S.")
const getNameInitials = (name: string | null | undefined): string => {
  if (!name) return "N/A";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()}.${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
  }
  return parts[0].charAt(0).toUpperCase() + ".";
};

export default function FindPsychiatrists() {
  const [search, setSearch] = useState("");
  const [maxFee, setMaxFee] = useState(50000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("rating");
  const [conditionSearch, setConditionSearch] = useState("");
  const [conditionDropdownOpen, setConditionDropdownOpen] = useState(false);
  const [selectedProviderType, setSelectedProviderType] = useState("all");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<"adults" | "children" | "both" | "">("" );
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("");
  const [selectedCondition, setSelectedCondition] = useState<string>("");
  const [specialtyDropdownOpen, setSpecialtyDropdownOpen] = useState(false);
  const [selectedNewSpecialties, setSelectedNewSpecialties] = useState<string[]>([]);
  const [nearMe, setNearMe] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const toggleServiceFilter = (v: string) => setSelectedServices((prev) => prev.includes(v) ? prev.filter((s) => s !== v) : [...prev, v]);
  const handleNearMe = () => {
    if (nearMe) { setNearMe(false); setUserLocation(null); return; }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setNearMe(true); setLocationLoading(false); },
      () => { setLocationLoading(false); import("sonner").then(({ toast }) => toast.error("Could not get your location. Please enable location access.")); }
    );
  };

  const { data: specs } = trpc.specializations.list.useQuery();

  const { data: providers, isLoading } = trpc.psychiatrist.list.useQuery({
    search: search || undefined,
    maxFeeKes: maxFee < 50000 ? maxFee : undefined,
    minRating: minRating > 0 ? minRating : undefined,
    providerType: selectedProviderType !== "all" ? selectedProviderType : undefined,
    ageGroup: selectedAgeGroup || undefined,
    specialties: selectedNewSpecialties.length > 0 ? selectedNewSpecialties : undefined,
    userLatitude: nearMe && userLocation ? userLocation.lat : undefined,
    userLongitude: nearMe && userLocation ? userLocation.lng : undefined,
    maxDistanceKm: nearMe ? 50 : undefined, // 50km radius for "Near Me"
  });

  // Client-side filter by specialty and condition
  const filteredBySpecialty = (providers ?? []).filter(({ psychiatrist }) => {
    if (!selectedSpecialty) return true;
    return psychiatrist.primarySpecialty === selectedSpecialty;
  });

  const filteredByCondition = filteredBySpecialty.filter(({ specializations, psychiatrist }) => {
    const conditionMatch = !selectedCondition || (specializations?.some?.((s: { name: string }) =>
      s.name.toLowerCase() === selectedCondition.toLowerCase()) ?? false);
    const serviceMatch = selectedServices.length === 0 || (() => {
      try {
        const offered: string[] = psychiatrist.serviceOfferings ? JSON.parse(psychiatrist.serviceOfferings as string) : [];
        return selectedServices.every((sv) => offered.includes(sv));
      } catch { return true; }
    })();
    return conditionMatch && serviceMatch;
  });

  const sorted = [...filteredByCondition].sort((a, b) => {
    // If nearMe is active and distance is available, sort by distance
    if (nearMe && (a as any).distance !== undefined) {
      return ((a as any).distance || Infinity) - ((b as any).distance || Infinity);
    }
    if (sortBy === "rating") return Number(b.psychiatrist.rating) - Number(a.psychiatrist.rating);
    if (sortBy === "fee_asc") return Number(a.psychiatrist.sessionFeeKes) - Number(b.psychiatrist.sessionFeeKes);
    if (sortBy === "fee_desc") return Number(b.psychiatrist.sessionFeeKes) - Number(a.psychiatrist.sessionFeeKes);
    return 0;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="gradient-hero py-12">
        <div className="container text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Find Your Care Provider</h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">
            Browse our network of verified psychiatrists, therapists, nurses, and other mental health professionals.
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* ── Filters Sidebar ──────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20 shadow-sm">
              <CardContent className="p-5 space-y-6">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <Filter className="w-4 h-4" />
                  Filters
                </div>

                {/* Search */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Name, specialty..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                {/* Max Fee */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Max Session Fee: KES {maxFee.toLocaleString()}
                  </label>
                  <Slider
                    min={500}
                    max={50000}
                    step={500}
                    value={[maxFee]}
                    onValueChange={([v]) => setMaxFee(v)}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>KES 500</span>
                    <span>KES 50,000</span>
                  </div>
                </div>

                {/* Min Rating */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Min Rating: {minRating > 0 ? `${minRating}★` : "Any"}
                  </label>
                  <div className="flex gap-1">
                    {[0, 3, 4, 4.5].map((r) => (
                      <button
                        key={r}
                        onClick={() => setMinRating(r)}
                        className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                          minRating === r
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        {r === 0 ? "Any" : `${r}+`}
                      </button>
                    ))}
                  </div>

                {/* New Specialty Filter with Dropdown */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Medical Specialties</label>
                  <SpecialtyDropdown
                    value={selectedNewSpecialties}
                    onChange={setSelectedNewSpecialties}
                    placeholder="Select specialties..."
                  />
                </div>
                </div>

                {/* Specialty Filter */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Specialty</label>
                  <div className="relative">
                    <button
                      onClick={() => setSpecialtyDropdownOpen(!specialtyDropdownOpen)}
                      className="w-full px-3 py-2 text-sm text-left border border-border rounded-lg bg-background hover:border-primary transition-colors flex items-center justify-between"
                    >
                      <span className="truncate">
                        {selectedSpecialty
                          ? Object.values(SPECIALTIES).find((s) => s.id === selectedSpecialty)?.name
                          : "All specialties"}
                      </span>
                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                    </button>
                    {specialtyDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                        <button
                          onClick={() => {
                            setSelectedSpecialty("");
                            setSelectedCondition("");
                            setSpecialtyDropdownOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors"
                        >
                          All specialties
                        </button>
                        {Object.values(SPECIALTIES).map((specialty) => (
                          <button
                            key={specialty.id}
                            onClick={() => {
                              setSelectedSpecialty(specialty.id);
                              setSelectedCondition("");
                              setSpecialtyDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                              selectedSpecialty === specialty.id
                                ? "bg-primary text-primary-foreground"
                                : "hover:bg-accent"
                            }`}
                          >
                            {specialty.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Condition Filter (based on selected specialty) */}
                {selectedSpecialty && (
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Conditions in {Object.values(SPECIALTIES).find((s) => s.id === selectedSpecialty)?.name}
                    </label>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      <button
                        onClick={() => setSelectedCondition("")}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                          selectedCondition === ""
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        All conditions
                      </button>
                      {Object.values(SPECIALTIES)
                        .find((s) => s.id === selectedSpecialty)
                        ?.conditions.map((condition) => (
                          <button
                            key={condition.id}
                            onClick={() => setSelectedCondition(condition.name)}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                              selectedCondition === condition.name
                                ? "bg-primary text-primary-foreground border-primary"
                                : "border-border hover:border-primary"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span>{condition.name}</span>
                              <span className="text-xs opacity-70">
                                {condition.supportsTelehealth && condition.supportsInPerson
                                  ? "📹🏥"
                                  : condition.supportsTelehealth
                                    ? "📹"
                                    : "🏥"}
                              </span>
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {/* Provider Type */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Provider Type</label>
                  <Select value={selectedProviderType} onValueChange={setSelectedProviderType}>
                    <SelectTrigger>
                      <SelectValue placeholder="All providers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Providers</SelectItem>
                      {PROVIDER_TYPES.map((pt) => (
                        <SelectItem key={pt.value} value={pt.value}>
                          {pt.icon} {pt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Patient Age Group */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Patient Age Group</label>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => setSelectedAgeGroup("")}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                        selectedAgeGroup === "" ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
                      }`}
                    >
                      All ages
                    </button>
                    {AGE_GROUPS.filter(ag => ag.value !== "both").map((ag) => (
                      <button
                        key={ag.value}
                        onClick={() => setSelectedAgeGroup(ag.value as "adults" | "children")}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                          selectedAgeGroup === ag.value ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
                        }`}
                      >
                        {ag.value === "adults" ? "👨 Adults (18+)" : "👶 Children (under 18)"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="fee_asc">Lowest Fee</SelectItem>
                      <SelectItem value="fee_desc">Highest Fee</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Condition / Specialization */}


                {/* Near Me */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Location</label>
                  <button
                    type="button"
                    onClick={handleNearMe}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                      nearMe ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary text-foreground"
                    }`}
                  >
                    {locationLoading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Locating...</>
                    ) : nearMe ? (
                      <><MapPin className="w-4 h-4" /> Near Me (On)</>
                    ) : (
                      <><MapPin className="w-4 h-4" /> Find Near Me in Kenya</>
                    )}
                  </button>
                  {nearMe && userLocation && (
                    <p className="text-xs text-primary mt-1 text-center">Showing providers near your location</p>
                  )}
                </div>

                {/* Services Needed */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">I Need Help With</label>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {SERVICE_OFFERINGS_BY_CATEGORY.map((cat) => (
                      <div key={cat.category}>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">{cat.category}</p>
                        <div className="space-y-1.5">
                          {cat.services.map((svc) => (
                            <div key={svc.value} className="flex items-center gap-2">
                              <Checkbox
                                id={`filter-svc-${svc.value}`}
                                checked={selectedServices.includes(svc.value)}
                                onCheckedChange={() => toggleServiceFilter(svc.value)}
                              />
                              <Label htmlFor={`filter-svc-${svc.value}`} className="text-xs cursor-pointer font-normal">{svc.label}</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  {selectedServices.length > 0 && (
                    <button type="button" onClick={() => setSelectedServices([])} className="text-xs text-muted-foreground underline mt-1 hover:text-destructive">Clear ({selectedServices.length})</button>
                  )}
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => { setSearch(""); setMaxFee(50000); setMinRating(0); setSortBy("rating"); setSelectedCondition(""); setSelectedProviderType("all"); setSelectedAgeGroup(""); setSelectedServices([]); setNearMe(false); setUserLocation(null); }}
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* ── Results ──────────────────────────────────────────────────── */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {isLoading ? "Loading..." : `${sorted.length} provider${sorted.length !== 1 ? "s" : ""} found`}
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : sorted.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">No psychiatrists found</h3>
                <p className="text-muted-foreground text-sm">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {sorted.map(({ psychiatrist, user, specializations }) => (
                  <Card key={psychiatrist.id} className="card-hover border-border/50 shadow-sm overflow-hidden">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {psychiatrist.photoUrl ? (
                            <img src={psychiatrist.photoUrl} alt={user.name ?? ""} className="w-16 h-16 object-cover" />
                          ) : (
                            <span className="text-2xl font-bold text-primary">
                              {user.name?.charAt(0)?.toUpperCase() ?? "D"}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${PROVIDER_TYPE_COLORS[psychiatrist.providerType ?? "psychiatrist"] ?? "bg-gray-100 text-gray-700"}`}>
                                {PROVIDER_TYPE_LABELS[psychiatrist.providerType ?? "psychiatrist"]}
                              </span>
                              {psychiatrist.patientAgeGroups === "children" && (
                                <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">Children</span>
                              )}
                              {psychiatrist.patientAgeGroups === "adults" && (
                                <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full">Adults</span>
                              )}
                            </div>
                            <FavoriteButton psychiatristId={psychiatrist.id} size="sm" />
                          </div>

                          <h3 className="font-semibold text-foreground truncate">{getNameInitials(user.name)}</h3>
                          {psychiatrist.location && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                              <MapPin className="w-3 h-3" />
                              {psychiatrist.location}
                            </div>
                          )}
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{Number(psychiatrist.rating).toFixed(1)}</span>
                            <span className="text-xs text-muted-foreground">({psychiatrist.reviewCount})</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{psychiatrist.bio}</p>

                      {specializations && specializations.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {specializations.slice(0, 3).map((s) => (
                            <span key={s.id} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{s.name}</span>
                          ))}
                          {specializations.length > 3 && (
                            <span className="text-xs text-muted-foreground">+{specializations.length - 3} more</span>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {psychiatrist.isAvailableOnline && (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Video className="w-3 h-3" /> Online
                          </Badge>
                        )}
                        {psychiatrist.isNonEmergencyOnly && (
                          <Badge variant="secondary" className="text-xs gap-1 bg-blue-50 text-blue-700">
                            Non-emergency
                          </Badge>
                        )}
                        <Badge variant="secondary" className="text-xs gap-1">
                          <Clock className="w-3 h-3" /> {psychiatrist.sessionDurationMinutes}min
                        </Badge>
                        {psychiatrist.yearsOfExperience && (
                          <Badge variant="secondary" className="text-xs">
                            {psychiatrist.yearsOfExperience}yr exp
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border/50">
                        <div>
                          <span className="text-lg font-bold text-primary">
                            KES {Number(psychiatrist.sessionFeeKes).toLocaleString()}
                          </span>
                          <span className="text-xs text-muted-foreground ml-1">/session</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/psychiatrist/${psychiatrist.id}`}>Profile</Link>
                          </Button>
                          <Button size="sm" asChild>
                            <Link href={`/psychiatrist/${psychiatrist.id}/book`}>Book</Link>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
