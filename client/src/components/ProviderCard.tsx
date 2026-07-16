import React from "react";
import { Star, MapPin, DollarSign, Heart, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

interface ProviderCardProps {
  id: number;
  name: string;
  specialty: string;
  bio: string;
  location: string;
  sessionFeeKes: number;
  rating: number;
  reviewCount: number;
  grade: string;
  photoUrl?: string;
  visitMode: "telehealth_only" | "in_person_only" | "both";
  isFavorite?: boolean;
  onFavoriteToggle?: (id: number) => void;
  onChat?: (id: number) => void;
  onBook?: (id: number) => void;
}

const getGradeColor = (grade: string): string => {
  if (grade.startsWith("A")) return "bg-green-100 text-green-800";
  if (grade.startsWith("B")) return "bg-blue-100 text-blue-800";
  if (grade.startsWith("C")) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
};

const getVisitModeBadge = (mode: string): string => {
  if (mode === "telehealth_only") return "📹 Telehealth";
  if (mode === "in_person_only") return "🏥 In-Person";
  return "📹 🏥 Both";
};

export default function ProviderCard({
  id,
  name,
  specialty,
  bio,
  location,
  sessionFeeKes,
  rating,
  reviewCount,
  grade,
  photoUrl,
  visitMode,
  isFavorite = false,
  onFavoriteToggle,
  onChat,
  onBook,
}: ProviderCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="flex flex-col md:flex-row h-full">
        {/* Photo Section */}
        <div className="md:w-32 flex-shrink-0 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="text-4xl font-bold text-blue-600">
              {name.charAt(0)}
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex-1 p-4 md:p-5 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <Link href={`/provider/${id}`}>
                  <h3 className="font-bold text-lg hover:text-primary cursor-pointer transition-colors">
                    {name}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground">{specialty}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="flex-shrink-0"
                onClick={() => onFavoriteToggle?.(id)}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"
                  }`}
                />
              </Button>
            </div>

            {/* Bio */}
            <p className="text-sm text-foreground mb-3 line-clamp-2">{bio}</p>

            {/* Rating Section */}
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <div className="flex items-center gap-1">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground">({reviewCount})</span>
              </div>
              <Badge className={`${getGradeColor(grade)} text-xs`}>
                Grade: {grade}
              </Badge>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>{location}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <DollarSign className="w-3 h-3" />
                <span>KES {sessionFeeKes.toLocaleString()}</span>
              </div>
            </div>

            {/* Visit Mode */}
            <Badge variant="outline" className="text-xs mb-3">
              {getVisitModeBadge(visitMode)}
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-3 border-t">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1"
              onClick={() => onChat?.(id)}
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Chat</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              className="flex-1"
              onClick={() => onBook?.(id)}
            >
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
