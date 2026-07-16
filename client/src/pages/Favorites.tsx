import { useState } from "react";
import { useRouter } from "wouter";
import { Heart, MapPin, Star, Trash2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";

export function Favorites() {
  const [, navigate] = useRouter() as any;
  const { data: favorites, isLoading, refetch } = trpc.psychiatrist.getFavorites.useQuery();

  const removeMutation = trpc.psychiatrist.toggleFavorite.useMutation({
    onSuccess: () => {
      toast.success("Removed from favorites");
      refetch();
    },
    onError: () => {
      toast.error("Failed to remove from favorites");
    },
  });

  const handleRemove = async (psychiatristId: number) => {
    await removeMutation.mutateAsync({ psychiatristId });
  };

  const handleBookAppointment = (psychiatristId: number) => {
    navigate(`/book-appointment/${psychiatristId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading your favorites...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Heart className="w-8 h-8 fill-red-500 text-red-500" />
            My Favorite Providers
          </h1>
          <p className="text-muted-foreground mt-2">
            {favorites?.length === 0
              ? "You haven't saved any favorite providers yet"
              : `You have ${favorites?.length} favorite provider${(favorites?.length ?? 0) > 1 ? "s" : ""}`}
          </p>
        </div>

        {favorites && favorites.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Heart className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Favorite Providers Yet</h3>
              <p className="text-muted-foreground mb-6 text-center max-w-sm">
                Browse our providers and click the heart icon to save your favorites for quick access later.
              </p>
              <Button onClick={() => navigate("/find-psychiatrists")} className="bg-emerald-600 hover:bg-emerald-700">
                Browse Providers
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {favorites?.map((provider: any) => (
              <Card key={provider.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{provider.name}</CardTitle>
                      <CardDescription className="mt-1">{provider.specialization}</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(provider.id)}
                      disabled={removeMutation.isPending}
                      className="text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  {/* Rating */}
                  {provider.rating && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(provider.rating || 0)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">({provider.rating})</span>
                    </div>
                  )}

                  {/* Location */}
                  {provider.location && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{provider.location}</span>
                    </div>
                  )}

                  {/* Bio */}
                  {provider.bio && <p className="text-sm text-foreground line-clamp-3">{provider.bio}</p>}

                  {/* Experience */}
                  {provider.yearsOfExperience && (
                    <p className="text-sm text-muted-foreground">
                      {provider.yearsOfExperience} years of experience
                    </p>
                  )}
                </CardContent>

                {/* Actions */}
                <div className="border-t p-4 space-y-2">
                  <Button
                    onClick={() => handleBookAppointment(provider.id)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    Book Appointment
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate(`/psychiatrist/${provider.id}`)}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    View Profile
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
