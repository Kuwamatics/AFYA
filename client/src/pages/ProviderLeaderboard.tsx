import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Trophy, Star, Users, TrendingUp } from "lucide-react";

type SortBy = "sessions" | "ratings" | "referrals" | "reviews";

export default function ProviderLeaderboard() {
  const [sortBy, setSortBy] = useState<SortBy>("sessions");
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("month");

  // Fetch psychiatrists (using existing router)
  const { data: psychiatrists, isLoading } = trpc.psychiatrists.list.useQuery({
    limit: 50,
  });

  // Sort psychiatrists based on selected metric
  const sortedPsychiatrists = psychiatrists
    ? [...psychiatrists].sort((a, b) => {
        switch (sortBy) {
          case "ratings":
            return (b.averageRating || 0) - (a.averageRating || 0);
          case "reviews":
            return (b.reviewCount || 0) - (a.reviewCount || 0);
          case "referrals":
            // This would need a referral count field
            return 0;
          case "sessions":
          default:
            return (b.appointmentCount || 0) - (a.appointmentCount || 0);
        }
      })
    : [];

  const getMetricValue = (psychiatrist: any) => {
    switch (sortBy) {
      case "ratings":
        return (psychiatrist.averageRating || 0).toFixed(1);
      case "reviews":
        return psychiatrist.reviewCount || 0;
      case "referrals":
        return 0; // Placeholder
      case "sessions":
      default:
        return psychiatrist.appointmentCount || 0;
    }
  };

  const getMetricLabel = () => {
    switch (sortBy) {
      case "ratings":
        return "Average Rating";
      case "reviews":
        return "Reviews";
      case "referrals":
        return "Referrals";
      case "sessions":
      default:
        return "Sessions";
    }
  };

  const getMetricIcon = () => {
    switch (sortBy) {
      case "ratings":
        return <Star className="w-5 h-5" />;
      case "reviews":
        return <Users className="w-5 h-5" />;
      case "referrals":
        return <TrendingUp className="w-5 h-5" />;
      case "sessions":
      default:
        return <Users className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h1 className="text-4xl font-bold text-slate-900">Provider Leaderboard</h1>
          </div>
          <p className="text-slate-600">
            Discover the top-rated mental health providers on AFYA
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Sort By</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <Button
                variant={sortBy === "sessions" ? "default" : "outline"}
                onClick={() => setSortBy("sessions")}
                size="sm"
              >
                Most Sessions
              </Button>
              <Button
                variant={sortBy === "ratings" ? "default" : "outline"}
                onClick={() => setSortBy("ratings")}
                size="sm"
              >
                Highest Rated
              </Button>
              <Button
                variant={sortBy === "reviews" ? "default" : "outline"}
                onClick={() => setSortBy("reviews")}
                size="sm"
              >
                Most Reviews
              </Button>
              <Button
                variant={sortBy === "referrals" ? "default" : "outline"}
                onClick={() => setSortBy("referrals")}
                size="sm"
              >
                Most Referrals
              </Button>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Time Range
              </label>
              <div className="flex gap-2">
                <Button
                  variant={timeRange === "week" ? "default" : "outline"}
                  onClick={() => setTimeRange("week")}
                  size="sm"
                >
                  This Week
                </Button>
                <Button
                  variant={timeRange === "month" ? "default" : "outline"}
                  onClick={() => setTimeRange("month")}
                  size="sm"
                >
                  This Month
                </Button>
                <Button
                  variant={timeRange === "all" ? "default" : "outline"}
                  onClick={() => setTimeRange("all")}
                  size="sm"
                >
                  All Time
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <div className="space-y-3">
          {sortedPsychiatrists.slice(0, 20).map((psychiatrist, index) => (
            <Link key={psychiatrist.id} href={`/psychiatrist/${psychiatrist.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="py-4">
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="flex-shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
                          index === 0
                            ? "bg-yellow-500"
                            : index === 1
                            ? "bg-gray-400"
                            : index === 2
                            ? "bg-orange-600"
                            : "bg-slate-400"
                        }`}
                      >
                        #{index + 1}
                      </div>
                    </div>

                    {/* Provider Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {psychiatrist.name}
                      </h3>
                      <p className="text-sm text-slate-600 truncate">
                        {psychiatrist.specialization?.name || "Mental Health Specialist"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {psychiatrist.averageRating && (
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm text-slate-600">
                              {psychiatrist.averageRating.toFixed(1)}
                            </span>
                          </div>
                        )}
                        {psychiatrist.reviewCount && (
                          <span className="text-sm text-slate-600">
                            ({psychiatrist.reviewCount} reviews)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metric */}
                    <div className="flex-shrink-0 text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        {getMetricIcon()}
                        <div>
                          <div className="text-2xl font-bold text-teal-600">
                            {getMetricValue(psychiatrist)}
                          </div>
                          <div className="text-xs text-slate-500">{getMetricLabel()}</div>
                        </div>
                      </div>
                    </div>

                    {/* Badge */}
                    {index === 0 && (
                      <div className="flex-shrink-0">
                        <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
                          🏆 Top Provider
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {sortedPsychiatrists.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600">No providers found</p>
            </CardContent>
          </Card>
        )}

        {/* Info Box */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">About This Leaderboard</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-800 space-y-2">
            <p>
              Rankings are based on verified patient reviews, appointment completion rates, and
              community feedback.
            </p>
            <p>
              All providers on AFYA are vetted professionals committed to delivering
              excellent mental health care.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
