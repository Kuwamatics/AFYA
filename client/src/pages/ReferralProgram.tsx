import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Copy,
  Check,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  Loader2,
} from "lucide-react";

export default function ReferralProgram() {
  const { user, isAuthenticated } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referralLink, setReferralLink] = useState("");

  // Get referral stats from backend
  const { data: stats, isLoading } = trpc.referral.getReferralStats.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "psychiatrist" }
  );

  // Generate referral link
  useEffect(() => {
    if (user?.id && isAuthenticated) {
      const baseUrl = window.location.origin;
      const link = `${baseUrl}?referrer=${user.id}`;
      setReferralLink(link);
    }
  }, [user?.id, isAuthenticated]);

  const handleCopyLink = () => {
    if (referralLink) {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isAuthenticated || user?.role !== "psychiatrist") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">
            Only providers can access the referral program.
          </p>
          <Button asChild>
            <a href="/">Return to Home</a>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const referralStats = stats || {
    totalReferrals: 0,
    completedReferrals: 0,
    pendingReferrals: 0,
    totalEarningsKes: 0,
    referrals: [],
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Referral Program
          </h1>
          <p className="text-muted-foreground">
            Earn KES 500 for every patient you refer who books an appointment
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Referrals
                  </p>
                  <p className="text-3xl font-bold text-foreground">
                    {referralStats.totalReferrals}
                  </p>
                </div>
                <Users className="w-10 h-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Completed
                  </p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {referralStats.completedReferrals}
                  </p>
                </div>
                <Check className="w-10 h-10 text-emerald-600/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {referralStats.pendingReferrals}
                  </p>
                </div>
                <Clock className="w-10 h-10 text-amber-600/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Earnings
                  </p>
                  <p className="text-3xl font-bold text-primary">
                    KES {referralStats.totalEarningsKes.toLocaleString()}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Section */}
        <Card className="shadow-sm mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Your Referral Link</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Share this link with patients to earn referral fees when they book
              appointments.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={referralLink}
                readOnly
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-muted text-sm font-mono"
              />
              <Button
                onClick={handleCopyLink}
                variant="outline"
                className="gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Referral History */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Referral History</CardTitle>
          </CardHeader>
          <CardContent>
            {referralStats.referrals.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  No referrals yet. Share your link to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {referralStats.referrals.map((referral) => (
                  <div
                    key={referral.id}
                    className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          Referral #{referral.id}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Created{" "}
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-semibold text-primary">
                            KES {Number(referral.referralFeeKes).toLocaleString()}
                          </p>
                          <Badge
                            variant={
                              referral.status === "completed"
                                ? "default"
                                : referral.status === "pending"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="text-xs"
                          >
                            {referral.status.charAt(0).toUpperCase() +
                              referral.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="shadow-sm mt-8 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-white font-bold text-sm">
                  1
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">Share Your Link</p>
                <p className="text-sm text-muted-foreground">
                  Copy and share your unique referral link with patients
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-white font-bold text-sm">
                  2
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">Patient Registers</p>
                <p className="text-sm text-muted-foreground">
                  When a patient signs up using your link, they are tracked as
                  your referral
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-white font-bold text-sm">
                  3
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Patient Books Appointment
                </p>
                <p className="text-sm text-muted-foreground">
                  Once your referral books an appointment, you earn KES 500
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-white font-bold text-sm">
                  4
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">Get Paid</p>
                <p className="text-sm text-muted-foreground">
                  Earnings are credited to your account and can be withdrawn
                  monthly
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
