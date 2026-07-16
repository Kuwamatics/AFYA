import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Star, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function SubmitReview() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const psychiatristId = parseInt(params.id as string);

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch psychiatrist details
  const { data: psychiatrist } = trpc.psychiatrists.getById.useQuery({
    id: psychiatristId,
  });

  // Submit review mutation
  const submitReviewMutation = trpc.reviews.submitReview.useMutation({
    onSuccess: () => {
      toast.success("Review submitted successfully!");
      navigate(`/psychiatrist/${psychiatristId}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please log in to submit a review");
      navigate("/custom-login");
      return;
    }

    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    if (!title.trim()) {
      toast.error("Please enter a review title");
      return;
    }

    if (!content.trim()) {
      toast.error("Please enter review content");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitReviewMutation.mutateAsync({
        psychiatristId,
        rating,
        title,
        content,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(`/psychiatrist/${psychiatristId}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Profile
          </Button>

          <h1 className="text-3xl font-bold text-slate-900 mb-2">Write a Review</h1>
          {psychiatrist && (
            <p className="text-slate-600">
              Share your experience with {psychiatrist.name}
            </p>
          )}
        </div>

        {/* Review Form */}
        <Card>
          <CardHeader>
            <CardTitle>Your Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Rating */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Rating *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= (hoveredRating || rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-slate-600 mt-2">
                    {rating === 1 && "Poor"}
                    {rating === 2 && "Fair"}
                    {rating === 3 && "Good"}
                    {rating === 4 && "Very Good"}
                    {rating === 5 && "Excellent"}
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Review Title *
                </label>
                <Input
                  placeholder="e.g., Very helpful and compassionate"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                  className="h-10"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {title.length}/100 characters
                </p>
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Your Review *
                </label>
                <textarea
                  placeholder="Share your experience. What was helpful? What could be improved?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={1000}
                  rows={6}
                  className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {content.length}/1000 characters
                </p>
              </div>

              {/* Guidelines */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-blue-900 text-sm mb-2">
                  Review Guidelines
                </h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Be honest and fair in your assessment</li>
                  <li>• Focus on your personal experience</li>
                  <li>• Avoid sharing personal health information</li>
                  <li>• Be respectful and constructive</li>
                </ul>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/psychiatrist/${psychiatristId}`)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info Box */}
        <Card className="mt-8 bg-teal-50 border-teal-200">
          <CardHeader>
            <CardTitle className="text-teal-900">Your Review Matters</CardTitle>
          </CardHeader>
          <CardContent className="text-teal-800">
            <p>
              Your honest feedback helps other patients make informed decisions and helps
              providers improve their services. All reviews are moderated to ensure quality
              and appropriateness.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
