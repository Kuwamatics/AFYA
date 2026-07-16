import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Check, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function CustomSignup() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"user" | "psychiatrist">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Password strength validation
  const passwordStrength = {
    hasLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*]/.test(password),
  };

  const passwordsMatch = password === confirmPassword && password.length > 0;
  const isPasswordStrong = Object.values(passwordStrength).every(Boolean);
  const isFormValid = email && name && isPasswordStrong && passwordsMatch;

  const sendVerificationMutation = trpc.customAuth.sendVerificationEmail.useMutation();

  const signupMutation = trpc.customAuth.customSignup.useMutation({
    onSuccess: async (data) => {
      // Send verification email
      try {
        await sendVerificationMutation.mutateAsync({ email });
        toast.success("Account created! Check your email to verify.");
        // Redirect to verification page
        setTimeout(() => navigate("/resend-verification"), 1000);
      } catch (error) {
        toast.success("Account created successfully!");
        // Reload to refresh auth context
        setTimeout(() => window.location.href = "/", 1000);
      }
    },
    onError: (error: any) => {
      console.error("Signup error:", error);
      toast.error(error.message || "Signup failed");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      toast.error("Please fill in all fields and meet password requirements");
      return;
    }

    setIsLoading(true);
    try {
      await signupMutation.mutateAsync({
        email,
        password,
        name,
        role,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-emerald-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
              CU
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
          <CardDescription>Join AFYA today</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label>I am a:</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={role === "user" ? "default" : "outline"}
                  className={`flex-1 ${
                    role === "user"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : ""
                  }`}
                  onClick={() => setRole("user")}
                >
                  Patient
                </Button>
                <Button
                  type="button"
                  variant={role === "psychiatrist" ? "default" : "outline"}
                  className={`flex-1 ${
                    role === "psychiatrist"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : ""
                  }`}
                  onClick={() => setRole("psychiatrist")}
                >
                  Provider
                </Button>
              </div>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                className="h-10"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="h-10"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Password Strength Indicator */}
              <div className="text-xs space-y-1 mt-2">
                <div className="flex items-center gap-2">
                  {passwordStrength.hasLength ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <X className="w-3 h-3 text-gray-300" />
                  )}
                  <span
                    className={
                      passwordStrength.hasLength
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    At least 8 characters
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordStrength.hasUppercase ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <X className="w-3 h-3 text-gray-300" />
                  )}
                  <span
                    className={
                      passwordStrength.hasUppercase
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    One uppercase letter
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordStrength.hasLowercase ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <X className="w-3 h-3 text-gray-300" />
                  )}
                  <span
                    className={
                      passwordStrength.hasLowercase
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    One lowercase letter
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordStrength.hasNumber ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <X className="w-3 h-3 text-gray-300" />
                  )}
                  <span
                    className={
                      passwordStrength.hasNumber
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    One number
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordStrength.hasSpecial ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <X className="w-3 h-3 text-gray-300" />
                  )}
                  <span
                    className={
                      passwordStrength.hasSpecial
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    One special character (!@#$%^&*)
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  className="h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  disabled={isLoading}
                >
                  {showConfirmPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-600">Passwords do not match</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-medium disabled:opacity-50"
              disabled={isLoading || !isFormValid}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-center text-gray-600">
              Already have an account?{" "}
              <a
                href="/custom-login"
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Sign in
              </a>
            </p>
          </div>

          <div className="mt-4 pt-4 border-t">
            <p className="text-xs text-center text-gray-500">
              Secured by AFYA • Your data is encrypted
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
