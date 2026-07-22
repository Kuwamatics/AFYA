import React, { useState } from "react";
import { Star, Send, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface ReviewFormProps {
  psychiatristId: number;
  psychiatristName: string;
  onSubmitSuccess?: () => void;
}

export function ReviewForm({
  psychiatristId,
  psychiatristName,
  onSubmitSuccess,
}: ReviewFormProps) {
  const [ratings, setRatings] = useState({
    communication: 0,
    expertise: 0,
    availability: 0,
    professionalism: 0,
    valueForMoney: 0,
  });

  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState<string | null>(null);

  const ratingFactors = [
    {
      key: "communication",
      label: "Communication",
      description: "How well did they listen and explain?",
    },
    {
      key: "expertise",
      label: "Expertise",
      description: "Professional knowledge and skills",
    },
    {
      key: "availability",
      label: "Availability",
      description: "Ease of scheduling and responsiveness",
    },
    {
      key: "professionalism",
      label: "Professionalism",
      description: "Conduct and bedside manner",
    },
    {
      key: "valueForMoney",
      label: "Value for Money",
      description: "Was the session worth the cost?",
    },
  ];

  const handleRatingChange = (factor: string, value: number) => {
    setRatings((prev) => ({
      ...prev,
      [factor]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all ratings are set
    if (Object.values(ratings).some((r) => r === 0)) {
      toast.error("Please rate all factors");
      return;
    }

    if (title.trim().length < 5) {
      toast.error("Title must be at least 5 characters");
      return;
    }

    if (comment.trim().length < 10) {
      toast.error("Comment must be at least 10 characters");
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Call tRPC mutation to submit review
      // const result = await trpc.ratings.submitReview.useMutation({...})
      toast.success("Review submitted successfully!");
      onSubmitSuccess?.();
      // Reset form
      setRatings({
        communication: 0,
        expertise: 0,
        availability: 0,
        professionalism: 0,
        valueForMoney: 0,
      });
      setTitle("");
      setComment("");
    } catch (error) {
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const overallRating =
    Object.values(ratings).reduce((a, b) => a + b, 0) / Object.keys(ratings).length;

  return (
    <Card className="w-full max-w-2xl p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2">Share Your Experience</h3>
        <p className="text-gray-600">
          Help other patients by reviewing your session with {psychiatristName}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Rating Factors */}
        <div className="space-y-4">
          {ratingFactors.map((factor) => (
            <div key={factor.key} className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <label className="font-semibold text-sm">{factor.label}</label>
                  <p className="text-xs text-gray-500">{factor.description}</p>
                </div>
                <span className="text-sm font-bold text-teal-600">
                  {ratings[factor.key as keyof typeof ratings]}/5
                </span>
              </div>

              {/* Star Rating */}
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      handleRatingChange(factor.key, star)
                    }
                    onMouseEnter={() => setHoveredRating(`${factor.key}-${star}`)}
                    onMouseLeave={() => setHoveredRating(null)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={24}
                      className={
                        star <= (ratings[factor.key as keyof typeof ratings] ||
                        (hoveredRating?.startsWith(factor.key)
                          ? parseInt(hoveredRating.split("-")[1])
                          : 0))
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Overall Rating Display */}
        {overallRating > 0 && (
          <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={18}
                    className={
                      star <= Math.round(overallRating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
              <span className="font-bold text-teal-700">
                {overallRating.toFixed(1)}/5.0 Overall
              </span>
            </div>
            <p className="text-sm text-teal-600">
              {overallRating >= 4.5
                ? "Excellent experience!"
                : overallRating >= 3.5
                ? "Good experience"
                : overallRating >= 2.5
                ? "Average experience"
                : "Below average experience"}
            </p>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-semibold mb-2">
            Review Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summarize your experience in a few words"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            maxLength={100}
          />
          <p className="text-xs text-gray-500 mt-1">
            {title.length}/100 characters
          </p>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-semibold mb-2">
            Your Review
          </label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share details about your experience. What went well? What could be improved?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-24"
            maxLength={1000}
          />
          <p className="text-xs text-gray-500 mt-1">
            {comment.length}/1000 characters
          </p>
        </div>

        {/* Info Box */}
        <div className="flex gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-700">
            Your review will help other patients make informed decisions. Please be honest and respectful.
          </p>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting || Object.values(ratings).some((r) => r === 0)}
          className="w-full bg-teal-600 hover:bg-teal-700 text-white"
        >
          {isSubmitting ? (
            <>
              <span className="animate-spin mr-2">⏳</span>
              Submitting...
            </>
          ) : (
            <>
              <Send size={18} className="mr-2" />
              Submit Review
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
