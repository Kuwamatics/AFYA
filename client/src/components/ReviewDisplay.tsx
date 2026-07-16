import React, { useState } from "react";
import { Star, ThumbsUp, Flag, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { formatDistanceToNow } from "date-fns";

interface Review {
  id: number;
  patientName: string;
  rating: number;
  communicationRating: number;
  expertiseRating: number;
  availabilityRating: number;
  professionalismRating: number;
  valueRating: number;
  comment: string;
  createdAt: Date;
  helpfulCount: number;
  isHelpful?: boolean;
  isFlagged?: boolean;
}

interface ReviewDisplayProps {
  providerId: number;
  reviews?: Review[];
  isLoading?: boolean;
  onFlagReview?: (reviewId: number) => void;
  onMarkHelpful?: (reviewId: number) => void;
}

const getRatingColor = (rating: number): string => {
  if (rating >= 4.5) return "text-green-600";
  if (rating >= 3.5) return "text-blue-600";
  if (rating >= 2.5) return "text-yellow-600";
  return "text-red-600";
};

const getGradeFromRating = (rating: number): string => {
  if (rating >= 4.7) return "A+";
  if (rating >= 4.5) return "A";
  if (rating >= 4.3) return "A-";
  if (rating >= 4.0) return "B+";
  if (rating >= 3.7) return "B";
  if (rating >= 3.5) return "B-";
  if (rating >= 3.0) return "C+";
  if (rating >= 2.5) return "C";
  return "F";
};

export default function ReviewDisplay({
  providerId,
  reviews = [],
  isLoading = false,
  onFlagReview,
  onMarkHelpful,
}: ReviewDisplayProps) {
  const [sortBy, setSortBy] = useState<"recent" | "helpful" | "rating">("recent");
  const [filterRating, setFilterRating] = useState<number | null>(null);

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === "recent") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "helpful") {
      return b.helpfulCount - a.helpfulCount;
    }
    if (sortBy === "rating") {
      return b.rating - a.rating;
    }
    return 0;
  });

  const filteredReviews = filterRating
    ? sortedReviews.filter((r) => Math.floor(r.rating) === filterRating)
    : sortedReviews;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No reviews yet. Be the first to review this provider!</p>
      </div>
    );
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-3xl font-bold ${getRatingColor(parseFloat(avgRating))}`}>
                {avgRating}
              </span>
              <span className="text-sm text-muted-foreground">/ 5.0</span>
            </div>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(parseFloat(avgRating))
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">{reviews.length} reviews</p>
          </div>

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Grade</p>
            <Badge className="text-lg px-3 py-1" variant="default">
              {getGradeFromRating(parseFloat(avgRating))}
            </Badge>
          </div>

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Communication</p>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.round(reviews.reduce((sum, r) => sum + r.communicationRating, 0) / reviews.length)
                      ? "fill-blue-400 text-blue-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Expertise</p>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.round(reviews.reduce((sum, r) => sum + r.expertiseRating, 0) / reviews.length)
                      ? "fill-purple-400 text-purple-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Filter and Sort Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={sortBy === "recent" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("recent")}
          >
            Most Recent
          </Button>
          <Button
            variant={sortBy === "helpful" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("helpful")}
          >
            Most Helpful
          </Button>
          <Button
            variant={sortBy === "rating" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("rating")}
          >
            Highest Rated
          </Button>
        </div>

        <div className="flex gap-2">
          {[5, 4, 3, 2, 1].map((rating) => (
            <Button
              key={rating}
              variant={filterRating === rating ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterRating(filterRating === rating ? null : rating)}
              className="gap-1"
            >
              <Star className="w-3 h-3" />
              {rating}
            </Button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No reviews match your filter</p>
        ) : (
          filteredReviews.map((review) => (
            <Card key={review.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold">{review.patientName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(review.rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{review.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {getGradeFromRating(review.rating)}
                </Badge>
              </div>

              {/* Factor Breakdown */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Communication</p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < review.communicationRating ? "bg-blue-400" : "bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Expertise</p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < review.expertiseRating ? "bg-purple-400" : "bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Availability</p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < review.availabilityRating ? "bg-green-400" : "bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Professionalism</p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < review.professionalismRating ? "bg-indigo-400" : "bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Value</p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < review.valueRating ? "bg-orange-400" : "bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Review Comment */}
              {review.comment && (
                <p className="text-sm mb-3 text-foreground">{review.comment}</p>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-3 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-xs"
                  onClick={() => onMarkHelpful?.(review.id)}
                >
                  <ThumbsUp className="w-3 h-3" />
                  Helpful ({review.helpfulCount})
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-xs text-red-600 hover:text-red-700"
                  onClick={() => onFlagReview?.(review.id)}
                >
                  <Flag className="w-3 h-3" />
                  Report
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
