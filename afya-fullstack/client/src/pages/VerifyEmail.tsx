import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export function VerifyEmail() {
  const [, navigate] = useLocation();
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const verifyEmailMutation = trpc.customAuth.verifyEmail.useMutation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token"));
  }, []);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token provided");
      return;
    }

    const verifyEmail = async () => {
      try {
        const result = await verifyEmailMutation.mutateAsync({ token });
        setStatus("success");
        setMessage(result.message);

        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate("/custom-login");
        }, 3000);
      } catch (error: any) {
        setStatus("error");
        setMessage(error?.message || "Failed to verify email");
      }
    };

    verifyEmail();
  }, [token, verifyEmailMutation, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Email Verification</CardTitle>
          <CardDescription>Verifying your email address</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {status === "loading" && (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
              <p className="text-center text-gray-600 text-sm sm:text-base">Verifying your email...</p>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              <div className="text-center space-y-2">
                <p className="font-semibold text-gray-900 text-sm sm:text-base">{message}</p>
                <p className="text-xs sm:text-sm text-gray-600">Redirecting to login...</p>
              </div>
              <Button
                onClick={() => navigate("/custom-login")}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                Go to Login
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-600" />
              <div className="text-center space-y-2">
                <p className="font-semibold text-gray-900 text-sm sm:text-base">{message}</p>
                <p className="text-xs sm:text-sm text-gray-600">
                  {message.includes("expired")
                    ? "Please request a new verification email"
                    : "Please try again or contact support"}
                </p>
              </div>
              <div className="space-y-2 w-full">
                <Button
                  onClick={() => navigate("/custom-login")}
                  variant="outline"
                  className="w-full"
                >
                  Back to Login
                </Button>
                <Button
                  onClick={() => navigate("/resend-verification")}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  Resend Verification Email
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
