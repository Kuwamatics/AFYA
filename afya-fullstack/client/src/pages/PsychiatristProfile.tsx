import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Star, MapPin, Clock, Video, Award, Globe, Calendar,
  ChevronLeft, Loader2, User, MessageSquare
} from "lucide-react";
import { Link, useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { formatProviderName } from "../../../shared/formatProviderName";
import { SpecialtyBadges } from "@/components/SpecialtyAccordion";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const sz = size === "lg" ? "w-5 h-5" : "w-4 h-4";
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${sz} ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
      ))}
    </div>
  );
}


// Get name initials (e.g., "John Smith" -> "J.S.")
const getNameInitials = (name: string | null | undefined): string => {
  if (!name) return "N/A";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()}.${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
  }
  return parts[0].charAt(0).toUpperCase() + ".";
};

export default function PsychiatristProfile() {
  const { id } = useParams<{ id: string }>();
  const psychiatristId = parseInt(id ?? "0");
  const { isAuthenticated } = useAuth();

  const { data: profile, isLoading } = trpc.psychiatrist.getProfile.useQuery({ id: psychiatristId });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Psychiatrist not found</h2>
          <Button asChild><Link href="/find">Back to Search</Link></Button>
        </div>
      </div>
    );
  }

  const { psychiatrist, user, specializations, credentials, availabilitySlots, reviews } = profile;
  const languages = psychiatrist.languages ? JSON.parse(psychiatrist.languages) : ["English"];
  
  // Calculate rating statistics
  const ratingStats = reviews.length > 0 ? {
    averageRating: reviews.reduce((sum, r) => sum + r.review.rating, 0) / reviews.length,
    totalReviews: reviews.length,
    ratingDistribution: {
      5: reviews.filter(r => r.review.rating === 5).length,
      4: reviews.filter(r => r.review.rating === 4).length,
      3: reviews.filter(r => r.review.rating === 3).length,
      2: reviews.filter(r => r.review.rating === 2).length,
      1: reviews.filter(r => r.review.rating === 1).length,
    }
  } : null;

  const slotsByDay = DAY_NAMES.map((day, idx) => ({
    day,
    slots: availabilitySlots.filter((s) => s.dayOfWeek === idx),
  })).filter((d) => d.slots.length > 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Back */}
        <Button variant="ghost" size="sm" className="mb-6 -ml-2" asChild>
          <Link href="/find">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Search
          </Link>
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Left: Profile Card ─────────────────────────────────────── */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                  {psychiatrist.photoUrl ? (
                    <img src={psychiatrist.photoUrl} alt={user.name ?? ""} className="w-24 h-24 object-cover" />
                  ) : (
                    <span className="text-4xl font-bold text-primary">
                      {user.name?.charAt(0)?.toUpperCase() ?? "D"}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {getNameInitials(user.name)}
                </h1>
                {psychiatrist.location && (
                  <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mb-3">
                    <MapPin className="w-3.5 h-3.5" />
                    {psychiatrist.location}
                  </div>
                )}

                {/* Rating Display */}
                {ratingStats && (
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className={`w-4 h-4 ${i <= Math.round(ratingStats.averageRating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{ratingStats.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({ratingStats.totalReviews})</span>
                  </div>
                )}

                <Button className="w-full mb-3" asChild>
                  <Link href={`/psychiatrist/${psychiatristId}/book`}>Book Appointment</Link>
                </Button>
                {isAuthenticated && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/messages?startWith=${psychiatrist.userId}`}>Message</Link>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Bio */}
            {psychiatrist.bio && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">About</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{psychiatrist.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Session Fees */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Session Fees</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {psychiatrist.sessionFeeKes && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">KES</span>
                    <span className="font-medium">{psychiatrist.sessionFeeKes}</span>
                  </div>
                )}
                {psychiatrist.sessionFeeUsd && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">USD</span>
                    <span className="font-medium">{psychiatrist.sessionFeeUsd}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Languages */}
            {languages.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Globe className="w-5 h-5 text-primary" />
                    Languages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang: string) => (
                      <Badge key={lang} className="bg-primary/10 text-primary border-0 px-3 py-1">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Specializations with Conditions */}
            {specializations.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Specializations & Conditions Treated</CardTitle>
                </CardHeader>
                <CardContent>
                  <SpecialtyBadges specialties={specializations.map((s) => s.name.toLowerCase().replace(/\s+/g, "_"))} />
                </CardContent>
              </Card>
            )}

            {/* Credentials */}
            {credentials.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    Credentials & Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {credentials.map((cred) => (
                    <div key={cred.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Award className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{cred.title}</p>
                        {cred.institution && (
                          <p className="text-xs text-muted-foreground">{cred.institution}{cred.year ? ` · ${cred.year}` : ""}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Availability */}
            {slotsByDay.length > 0 && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Availability
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {slotsByDay.map(({ day, slots }) => (
                      <div key={day} className="p-3 rounded-xl bg-muted/50">
                        <p className="font-medium text-sm text-foreground mb-2">{day}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {slots.map((slot) => (
                            <Badge key={slot.id} variant="secondary" className="text-xs">
                              {slot.startTime} – {slot.endTime}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Rating Summary */}
            {ratingStats && (
              <Card className="shadow-sm bg-gradient-to-br from-blue-50 to-indigo-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Rating Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating} className="flex items-center gap-2 text-xs">
                        <span className="w-8">{rating} ★</span>
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400"
                            style={{
                              width: `${ratingStats.totalReviews > 0 ? (ratingStats.ratingDistribution[rating as keyof typeof ratingStats.ratingDistribution] / ratingStats.totalReviews) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="w-6 text-right">{ratingStats.ratingDistribution[rating as keyof typeof ratingStats.ratingDistribution]}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  Patient Reviews ({reviews.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-6">No reviews yet. Be the first to leave a review!</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map(({ review, patient }) => (
                      <div key={review.id} className="p-4 rounded-xl bg-muted/50">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-xs font-bold text-primary">
                                {review.isAnonymous ? "A" : patient.name?.charAt(0)?.toUpperCase() ?? "P"}
                              </span>
                            </div>
                            <span className="text-sm font-medium">
                              {review.isAnonymous ? "Anonymous" : patient.name}
                            </span>
                          </div>
                          <StarRating rating={review.rating} />
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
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

// Placeholder Navbar component
function Navbar() {
  return <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" />;
}
