import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState } from "react";
import { Link } from "wouter";
import {
  Brain, Sparkles, Star, MapPin, Clock, DollarSign,
  Loader2, ChevronRight, MessageSquare, User, Stethoscope
} from "lucide-react";
import { PROVIDER_TYPES } from "@/../../shared/providerTypes";
import { formatProviderName } from "@/../../shared/formatProviderName";

interface MatchedProvider {
  id: number;
  name: string;
  bio: string;
  providerType: string;
  specializations: string[];
  sessionFeeKes: number;
  sessionDurationMinutes: number;
  location: string | null;
  averageRating: number;
  totalReviews: number;
  photoUrl: string | null;
  matchReason: string;
  matchScore: number;
}

const EXAMPLE_PROMPTS = [
  "I've been feeling extremely anxious and have panic attacks at work. I need someone who specializes in anxiety disorders.",
  "I'm struggling with depression after losing my job. I want a compassionate provider who offers affordable sessions.",
  "I need help with wound care and post-surgical recovery at home. Looking for a nurse who does home visits.",
  "I had a stroke and need physical and occupational therapy to regain mobility and daily function.",
  "I have ADHD and need help managing my focus. Looking for someone experienced with adult ADHD.",
  "I'm an elderly person who needs daily personal care, grooming, and companionship support.",
];

const PROVIDER_TYPE_OPTIONS = [
  { value: "any", label: "Any Provider Type" },
  ...PROVIDER_TYPES.map((pt) => ({ value: pt.value, label: pt.label })),
];

const PROVIDER_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  PROVIDER_TYPES.map((pt) => [pt.value, pt.label])
);


// Get name initials (e.g., "John Smith" -> "J.S.")
const getNameInitials = (name: string | null | undefined): string => {
  if (!name) return "N/A";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()}.${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
  }
  return parts[0].charAt(0).toUpperCase() + ".";
};

export default function AIMatch() {
  const { isAuthenticated } = useAuth();
  const [description, setDescription] = useState("");
  const [providerTypeFilter, setProviderTypeFilter] = useState("any");
  const [locationFilter, setLocationFilter] = useState("any");
  const [specialtyFilter, setSpecialtyFilter] = useState("any");
  const [matches, setMatches] = useState<MatchedProvider[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const matchMutation = trpc.aiMatch.match.useMutation({
    onSuccess: (data: { recommendations?: { psychiatristId: number; name: string; reason: string; matchScore: number; providerType?: string }[]; reasoning?: string }) => {
      const mapped: MatchedProvider[] = (data.recommendations ?? []).map((r) => ({
        id: r.psychiatristId,
        name: r.name,
        bio: "",
        providerType: r.providerType ?? "psychiatrist",
        specializations: [],
        sessionFeeKes: 0,
        sessionDurationMinutes: 60,
        location: null,
        averageRating: 0,
        totalReviews: 0,
        photoUrl: null,
        matchReason: r.reason,
        matchScore: r.matchScore,
      }));
      setMatches(mapped);
      setHasSearched(true);
      if (!mapped.length) {
        toast.info("No specific matches found. Try describing your concerns differently.");
      }
    },
    onError: (e: { message?: string }) => {
      toast.error(e.message ?? "AI matching failed. Please try again.");
    },
  });

  const handleMatch = () => {
    if (!description.trim() || description.trim().length < 20) {
      toast.error("Please describe your concerns in at least 20 characters.");
      return;
    }
    matchMutation.mutate({
      symptoms: description,
      preferences: providerTypeFilter !== "any" ? `Preferred provider type: ${providerTypeFilter}` : undefined,
      location: locationFilter !== "any" ? locationFilter : undefined,
      specialty: specialtyFilter !== "any" ? specialtyFilter : undefined,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl gradient-hero flex items-center justify-center mx-auto mb-6">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3">AI Provider Matching</h2>
          <p className="text-muted-foreground mb-6">Sign in to use our AI-powered matching to find the best healthcare provider for your needs.</p>
          <Button asChild><a href="/custom-login">Sign In to Continue</a></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">AI Provider Matching</h1>
          <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Describe your health concerns, symptoms, or what you're looking for in a care provider.
            Our AI will analyze your needs and recommend the most suitable professionals — psychiatrists,
            nurses, therapists, physiotherapists, and more.
          </p>
        </div>

        {/* Input Section */}
        <Card className="shadow-sm mb-8">
          <CardContent className="p-6 space-y-4">
            {/* Filters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Provider Type Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Provider type
                </label>
                <Select value={providerTypeFilter} onValueChange={setProviderTypeFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Any Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDER_TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Location
                </label>
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Any Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Location</SelectItem>
                    <SelectItem value="nairobi">Nairobi</SelectItem>
                    <SelectItem value="mombasa">Mombasa</SelectItem>
                    <SelectItem value="kisumu">Kisumu</SelectItem>
                    <SelectItem value="nakuru">Nakuru</SelectItem>
                    <SelectItem value="eldoret">Eldoret</SelectItem>
                    <SelectItem value="thika">Thika</SelectItem>
                    <SelectItem value="kericho">Kericho</SelectItem>
                    <SelectItem value="nyeri">Nyeri</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Specialty Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Specialty
                </label>
                <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Any Specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Specialty</SelectItem>
                    <SelectItem value="anxiety">Anxiety Disorders</SelectItem>
                    <SelectItem value="depression">Depression</SelectItem>
                    <SelectItem value="trauma">Trauma & PTSD</SelectItem>
                    <SelectItem value="adhd">ADHD</SelectItem>
                    <SelectItem value="bipolar">Bipolar Disorder</SelectItem>
                    <SelectItem value="schizophrenia">Schizophrenia</SelectItem>
                    <SelectItem value="ocd">OCD</SelectItem>
                    <SelectItem value="addiction">Addiction</SelectItem>
                    <SelectItem value="wound-care">Wound Care</SelectItem>
                    <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                    <SelectItem value="occupational-therapy">Occupational Therapy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Describe your concerns or what you're looking for
              </label>
              <Textarea
                placeholder="e.g. I've been struggling with anxiety and panic attacks. I need wound care after surgery. I'm looking for a physiotherapist for knee rehabilitation..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] resize-none"
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                {description.length}/500 characters — Be as specific as possible for better matches
              </p>
            </div>

            {/* Example prompts */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDescription(prompt)}
                    className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-primary/10 hover:text-primary border border-border transition-colors text-left"
                  >
                    {prompt.substring(0, 50)}...
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleMatch}
              disabled={matchMutation.isPending || description.trim().length < 20}
              className="w-full gap-2"
              size="lg"
            >
              {matchMutation.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing your needs...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Find My Best Match</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Loading State */}
        {matchMutation.isPending && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Brain className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">AI is analyzing your needs...</h3>
            <p className="text-muted-foreground text-sm">Matching you with the most suitable healthcare providers</p>
          </div>
        )}

        {/* Results */}
        {hasSearched && !matchMutation.isPending && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {matches.length > 0 ? `${matches.length} Recommended Provider${matches.length !== 1 ? "s" : ""}` : "No Matches Found"}
              </h2>
              {matches.length > 0 && (
                <Badge className="bg-primary/10 text-primary border-0">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI Powered
                </Badge>
              )}
            </div>

            {matches.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="py-12 text-center">
                  <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No matches found</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Try describing your concerns differently or browse all providers.
                  </p>
                  <Button variant="outline" asChild>
                    <Link href="/find">Browse All Providers</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {matches.map((provider, index) => (
                  <Card key={provider.id} className="shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row gap-5">
                        {/* Photo / Avatar */}
                        <div className="flex-shrink-0">
                          {provider.photoUrl ? (
                            <img
                              src={provider.photoUrl}
                              alt={provider.name}
                              className="w-16 h-16 rounded-2xl object-cover"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center">
                              <span className="text-2xl font-bold text-white">
                                {provider.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          {index === 0 && (
                            <div className="mt-2 text-center">
                              <Badge className="bg-amber-100 text-amber-800 border-0 text-xs">
                                <Star className="w-3 h-3 mr-0.5 fill-amber-500 text-amber-500" />
                                Best Match
                              </Badge>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground text-lg">{getNameInitials(provider.name)}</h3>
                                {provider.providerType && (
                                  <Badge variant="secondary" className="text-xs capitalize">
                                    <Stethoscope className="w-3 h-3 mr-1" />
                                    {PROVIDER_TYPE_LABELS[provider.providerType] ?? provider.providerType}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-1 flex-wrap text-sm text-muted-foreground">
                                {provider.averageRating > 0 && (
                                  <span className="flex items-center gap-1">
                                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                    {provider.averageRating.toFixed(1)} ({provider.totalReviews})
                                  </span>
                                )}
                                {provider.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5" />
                                    {provider.location}
                                  </span>
                                )}
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {provider.sessionDurationMinutes}min
                                </span>
                                {provider.sessionFeeKes > 0 && (
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="w-3.5 h-3.5" />
                                    KES {provider.sessionFeeKes.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Match Score */}
                            <div className="flex-shrink-0">
                              <div className="text-center px-3 py-2 rounded-xl bg-primary/10">
                                <p className="text-xl font-bold text-primary">{provider.matchScore}%</p>
                                <p className="text-xs text-muted-foreground">Match</p>
                              </div>
                            </div>
                          </div>

                          {/* Specializations */}
                          {provider.specializations.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {provider.specializations.map((s) => (
                                <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                              ))}
                            </div>
                          )}

                          {/* AI Match Reason */}
                          <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                            <div className="flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-foreground leading-relaxed">{provider.matchReason}</p>
                            </div>
                          </div>

                          {/* Bio excerpt */}
                          {provider.bio && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{provider.bio}</p>
                          )}

                          {/* Actions */}
                          <div className="flex gap-2 mt-4">
                            <Button asChild size="sm">
                              <Link href={`/psychiatrist/${provider.id}/book`}>
                                Book Session <ChevronRight className="w-3.5 h-3.5 ml-1" />
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/psychiatrist/${provider.id}`}>
                                <User className="w-3.5 h-3.5 mr-1" />
                                View Profile
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Browse All CTA */}
        {!hasSearched && (
          <div className="text-center mt-6">
            <p className="text-muted-foreground text-sm mb-3">
              Prefer to browse manually?
            </p>
            <Button variant="outline" asChild>
              <Link href="/find">Browse All Providers</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
