import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";

export function ResendVerification() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const resendMutation = trpc.customAuth.resendVerificationEmail.useMutation();

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setStatus("error");
      setMessage("Please enter your email address");
      return;
    }

    setStatus("loading");

    try {
      const result = await resendMutation.mutateAsync({ email });
      setStatus("success");
      setMessage(result.message);
      setEmail("");

      // Reset after 5 seconds
      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    } catch (error: any) {
      setStatus("error");
      setMessage(error?.message || "Failed to resend verification email");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Resend Verification Email</CardTitle>
          <CardDescription>We'll send a new verification link to your email</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleResend} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
                className="w-full"
              />
            </div>

            <Button
              type="submit"
              disabled={status === "loading"}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Resend Verification Email
                </>
              )}
            </Button>
          </form>

          {status === "success" && (
            <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-900">{message}</p>
                <p className="text-xs text-emerald-700 mt-1">Check your email for the verification link</p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900">{message}</p>
                <p className="text-xs text-red-700 mt-1">Please try again or contact support</p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t">
            <Button
              onClick={() => navigate("/custom-login")}
              variant="ghost"
              className="w-full text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
            >
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
