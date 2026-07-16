import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Trophy, Star, Users, Heart, Zap } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AchievementBadgesProps {
  userId: number;
}

const achievementIcons: Record<string, React.ReactNode> = {
  first_appointment: <Trophy className="w-6 h-6" />,
  five_appointments: <Star className="w-6 h-6" />,
  ten_appointments: <Award className="w-6 h-6" />,
  first_review: <Heart className="w-6 h-6" />,
  five_reviews: <Users className="w-6 h-6" />,
  first_referral: <Zap className="w-6 h-6" />,
  five_referrals: <Trophy className="w-6 h-6" />,
  perfect_rating: <Star className="w-6 h-6" />,
  popular_provider: <Users className="w-6 h-6" />,
  trusted_provider: <Award className="w-6 h-6" />,
  wellness_champion: <Heart className="w-6 h-6" />,
  community_helper: <Users className="w-6 h-6" />,
};

const achievementColors: Record<string, string> = {
  first_appointment: "bg-blue-100 text-blue-700 border-blue-300",
  five_appointments: "bg-purple-100 text-purple-700 border-purple-300",
  ten_appointments: "bg-indigo-100 text-indigo-700 border-indigo-300",
  first_review: "bg-pink-100 text-pink-700 border-pink-300",
  five_reviews: "bg-rose-100 text-rose-700 border-rose-300",
  first_referral: "bg-yellow-100 text-yellow-700 border-yellow-300",
  five_referrals: "bg-orange-100 text-orange-700 border-orange-300",
  perfect_rating: "bg-red-100 text-red-700 border-red-300",
  popular_provider: "bg-green-100 text-green-700 border-green-300",
  trusted_provider: "bg-teal-100 text-teal-700 border-teal-300",
  wellness_champion: "bg-cyan-100 text-cyan-700 border-cyan-300",
  community_helper: "bg-lime-100 text-lime-700 border-lime-300",
};

const achievementTitles: Record<string, string> = {
  first_appointment: "First Appointment",
  five_appointments: "5 Appointments",
  ten_appointments: "10 Appointments",
  first_review: "First Review",
  five_reviews: "5 Reviews",
  first_referral: "First Referral",
  five_referrals: "5 Referrals",
  perfect_rating: "Perfect Rating",
  popular_provider: "Popular Provider",
  trusted_provider: "Trusted Provider",
  wellness_champion: "Wellness Champion",
  community_helper: "Community Helper",
};

const achievementDescriptions: Record<string, string> = {
  first_appointment: "Completed your first appointment",
  five_appointments: "Completed 5 appointments",
  ten_appointments: "Completed 10 appointments",
  first_review: "Left your first review",
  five_reviews: "Left 5 reviews",
  first_referral: "Made your first referral",
  five_referrals: "Made 5 referrals",
  perfect_rating: "Achieved a perfect 5-star rating",
  popular_provider: "Reached 50+ appointments",
  trusted_provider: "Maintained 4.5+ star rating",
  wellness_champion: "Referred 10+ patients",
  community_helper: "Helped 20+ community members",
};

export function AchievementBadges({ userId }: AchievementBadgesProps) {
  const { data: achievements, isLoading } = trpc.achievements.getByUserId.useQuery({
    userId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!achievements || achievements.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <Award className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No achievements yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-slate-900 flex items-center gap-2">
        <Award className="w-5 h-5 text-yellow-500" />
        Achievements ({achievements.length})
      </h3>

      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {achievements.map((achievement) => (
          <Tooltip key={achievement.id}>
            <TooltipTrigger asChild>
              <div
                className={`
                  flex flex-col items-center justify-center p-3 rounded-lg border-2 cursor-pointer
                  transition-transform hover:scale-110
                  ${achievementColors[achievement.type] || "bg-slate-100 text-slate-700 border-slate-300"}
                `}
              >
                <div className="text-2xl mb-1">
                  {achievementIcons[achievement.type] || <Award className="w-6 h-6" />}
                </div>
                <div className="text-xs font-semibold text-center line-clamp-2">
                  {achievementTitles[achievement.type] || achievement.type}
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1">
                <p className="font-semibold">
                  {achievementTitles[achievement.type] || achievement.type}
                </p>
                <p className="text-sm">
                  {achievementDescriptions[achievement.type] || achievement.type}
                </p>
                <p className="text-xs text-slate-400">
                  {new Date(achievement.earnedAt).toLocaleDateString()}
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
