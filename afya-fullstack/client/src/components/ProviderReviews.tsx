import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, ThumbsUp, MessageCircle } from "lucide-react";
import { Link } from "wouter";

interface ProviderReviewsProps {
  psychiatristId: number;
  psychiatristName: string;
}

export function ProviderReviews({ psychiatristId, psychiatristName }: ProviderReviewsProps) {
  const [sortBy, setSortBy] = useState<"recent" | "helpful" | "rating">("recent");

  // Fetch reviews
  const { data: reviews, isLoading } = trpc.reviews.getProviderReviews.useQuery({
    psychiatristId,
    sortBy,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  // Calculate average rating
  const averageRating =
    reviews && reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

  const ratingDistribution = {
    5: reviews?.filter((r) => r.rating === 5).length || 0,
    4: reviews?.filter((r) => r.rating === 4).length || 0,
    3: reviews?.filter((r) => r.rating === 3).length || 0,
    2: reviews?.filter((r) => r.rating === 2).length || 0,
    1: reviews?.filter((r) => r.rating === 1).length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Reviews</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Overall Rating */}
            <div className="flex items-center gap-4">
              <div>
                <div className="text-4xl font-bold text-slate-900">{averageRating}</div>
                <div className="flex items-center gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(parseFloat(averageRating as string))
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 mt-2">
                  Based on {reviews?.length || 0} reviews
                </p>
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 w-12">{rating} ★</span>
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 transition-all"
                      style={{
                        width: `${
                          reviews && reviews.length > 0
                            ? (ratingDistribution[rating as keyof typeof ratingDistribution] /
                                reviews.length) *
                              100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm text-slate-600 w-12">
                    {ratingDistribution[rating as keyof typeof ratingDistribution]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Write Review Button */}
          <Link href={`/submit-review/${psychiatristId}`}>
            <Button className="w-full">Write a Review</Button>
          </Link>
        </CardContent>
      </Card>

      {/* Sort Options */}
      <div className="flex gap-2">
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

      {/* Reviews List */}
      {reviews && reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {/* Review Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                      <h3 className="font-semibold text-slate-900">{review.title}</h3>
                    </div>
                    <span className="text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Review Content */}
                  <p className="text-slate-700 text-sm">{review.content}</p>

                  {/* Reviewer Info */}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    {review.patient?.avatarUrl && (
                      <img
                        src={review.patient.avatarUrl}
                        alt={review.patient.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    )}
                    <span>{review.patient?.name || "Anonymous"}</span>
                  </div>

                  {/* Helpful Button */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    <button className="flex items-center gap-1 text-sm text-slate-600 hover:text-teal-600 transition">
                      <ThumbsUp className="w-4 h-4" />
                      Helpful
                    </button>
                    {review.helpfulCount > 0 && (
                      <span className="text-xs text-slate-500">
                        {review.helpfulCount} found this helpful
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600">No reviews yet</p>
            <p className="text-sm text-slate-500 mt-1">
              Be the first to share your experience with {psychiatristName}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
