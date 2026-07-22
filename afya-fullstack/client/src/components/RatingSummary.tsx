import React from "react";
import { Star, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface RatingSummaryProps {
  averageRating: number;
  totalReviews: number;
  grade: string;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  factorAverages?: {
    communication: number;
    expertise: number;
    availability: number;
    professionalism: number;
    value: number;
  };
  trend?: "up" | "down" | "stable";
}

const getGradeColor = (grade: string): string => {
  if (grade.startsWith("A")) return "bg-green-100 text-green-800";
  if (grade.startsWith("B")) return "bg-blue-100 text-blue-800";
  if (grade.startsWith("C")) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
};

export default function RatingSummary({
  averageRating,
  totalReviews,
  grade,
  ratingDistribution,
  factorAverages,
  trend,
}: RatingSummaryProps) {
  const totalRatings = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Main Rating Card */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-0 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Overall Rating */}
          <div className="flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-indigo-600 mb-2">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.round(averageRating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{totalReviews} reviews</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2 text-xs">
                <TrendingUp className={`w-3 h-3 ${trend === "up" ? "text-green-600" : "text-gray-600"}`} />
                <span className={trend === "up" ? "text-green-600" : "text-gray-600"}>
                  {trend === "up" ? "Improving" : trend === "down" ? "Declining" : "Stable"}
                </span>
              </div>
            )}
          </div>

          {/* Grade */}
          <div className="flex flex-col items-center justify-center">
            <Badge className={`${getGradeColor(grade)} text-2xl px-4 py-2 mb-2`}>
              {grade}
            </Badge>
            <p className="text-sm text-muted-foreground text-center">Overall Grade</p>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = ratingDistribution[rating as keyof typeof ratingDistribution];
              const percentage = totalRatings > 0 ? (count / totalRatings) * 100 : 0;
              return (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-xs font-medium w-6">{rating}★</span>
                  <Progress value={percentage} className="flex-1 h-2" />
                  <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Factor Breakdown */}
      {factorAverages && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Rating by Factor</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Communication", value: factorAverages.communication, color: "bg-blue-100 text-blue-800" },
              { label: "Expertise", value: factorAverages.expertise, color: "bg-purple-100 text-purple-800" },
              { label: "Availability", value: factorAverages.availability, color: "bg-green-100 text-green-800" },
              { label: "Professionalism", value: factorAverages.professionalism, color: "bg-indigo-100 text-indigo-800" },
              { label: "Value", value: factorAverages.value, color: "bg-orange-100 text-orange-800" },
            ].map((factor) => (
              <div key={factor.label} className={`p-4 rounded-lg ${factor.color}`}>
                <p className="text-xs font-medium mb-2">{factor.label}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{factor.value.toFixed(1)}</span>
                  <span className="text-xs opacity-75">/ 5.0</span>
                </div>
                <div className="flex gap-0.5 mt-2">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < Math.round(factor.value) ? "opacity-100" : "opacity-30"
                      }`}
                      style={{ backgroundColor: "currentColor" }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-green-600">{totalReviews}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Reviews</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-blue-600">
            {ratingDistribution[5] + ratingDistribution[4]}
          </p>
          <p className="text-xs text-muted-foreground mt-1">4-5 Star Reviews</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-yellow-600">
            {((ratingDistribution[5] + ratingDistribution[4]) / totalRatings * 100).toFixed(0)}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">Satisfaction Rate</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-purple-600">
            {(totalReviews / 30).toFixed(1)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Reviews/Month</p>
        </Card>
      </div>
    </div>
  );
}
