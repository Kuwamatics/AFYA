import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Copy, Share2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function ReferralDashboard() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  // Fetch referral rewards
  const { data: rewards, isLoading } = trpc.referralRewards.getMyRewards.useQuery(
    undefined,
    { enabled: !!user }
  );

  // Fetch leaderboard
  const { data: leaderboard } = trpc.referralRewards.getLeaderboard.useQuery({
    limit: 10,
    sortBy: "totalEarned",
  });

  const referralUrl = user
    ? `${window.location.origin}/signup?ref=${user.id}`
    : "";

  const copyToClipboard = () => {
    if (referralUrl) {
      navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      toast.success("Referral link copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareOnWhatsApp = () => {
    const message = `Join me on AFYA! Get quality healthcare. Use my referral link: ${referralUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const shareOnFacebook = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralUrl)}`;
    window.open(facebookUrl, "_blank");
  };

  const shareOnTwitter = () => {
    const message = `I'm using AFYA for quality healthcare. Join me using my referral link!`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(referralUrl)}`;
    window.open(twitterUrl, "_blank");
  };

  const shareViaEmail = () => {
    const subject = "Join me on AFYA";
    const body = `I'd like to invite you to join AFYA for quality healthcare.\n\nUse my referral link: ${referralUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Referral Dashboard</h1>
          <p className="text-slate-600">Earn rewards by referring friends and family to AFYA</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Referred</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{rewards?.totalReferred || 0}</div>
              <p className="text-xs text-slate-500 mt-1">people invited</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{rewards?.totalCompleted || 0}</div>
              <p className="text-xs text-slate-500 mt-1">bookings made</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pending Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                KES {parseFloat(rewards?.pendingRewards?.toString() || "0").toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">waiting to claim</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-teal-600">
                KES {parseFloat(rewards?.totalEarned?.toString() || "0").toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">all time</p>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Section */}
        <Card className="mb-8 border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5" />
              Your Referral Link
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={referralUrl}
                readOnly
                className="bg-slate-50 text-sm"
              />
              <Button
                onClick={copyToClipboard}
                variant="outline"
                size="sm"
                className="whitespace-nowrap"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>

            {/* Share Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <Button
                onClick={shareOnWhatsApp}
                variant="outline"
                size="sm"
                className="w-full"
              >
                WhatsApp
              </Button>
              <Button
                onClick={shareOnFacebook}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Facebook
              </Button>
              <Button
                onClick={shareOnTwitter}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Twitter
              </Button>
              <Button
                onClick={shareViaEmail}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Email
              </Button>
              <Button
                onClick={() => {
                  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralUrl)}`;
                  window.open(linkedInUrl, "_blank");
                }}
                variant="outline"
                size="sm"
                className="w-full"
              >
                LinkedIn
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Top Referrers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 px-2 font-semibold text-slate-600">Rank</th>
                    <th className="text-left py-2 px-2 font-semibold text-slate-600">Total Referred</th>
                    <th className="text-left py-2 px-2 font-semibold text-slate-600">Completed</th>
                    <th className="text-left py-2 px-2 font-semibold text-slate-600">Total Earned</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard && leaderboard.length > 0 ? (
                    leaderboard.map((entry, index) => (
                      <tr
                        key={entry.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition"
                      >
                        <td className="py-3 px-2">
                          <span className="font-semibold text-slate-900">#{index + 1}</span>
                        </td>
                        <td className="py-3 px-2 text-slate-700">{entry.totalReferred}</td>
                        <td className="py-3 px-2 text-slate-700">{entry.totalCompleted}</td>
                        <td className="py-3 px-2 font-semibold text-teal-600">
                          KES {parseFloat(entry.totalEarned?.toString() || "0").toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        No referral data yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">How Referrals Work</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-800 space-y-2">
            <p>1. Share your referral link with friends and family</p>
            <p>2. When they sign up using your link, they get a discount on their first appointment</p>
            <p>3. When they complete their first appointment, you earn KES 500</p>
            <p>4. Claim your rewards anytime to your wallet</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
