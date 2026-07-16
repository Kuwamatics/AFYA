import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { safeFormatDate } from "@/lib/dateUtils";
import {
  CreditCard, Smartphone, Building2, CheckCircle, Loader2,
  Calendar, Clock, Video, ChevronLeft, Shield, Lock, HeartPulse
} from "lucide-react";
import { Link } from "wouter";
import { KENYA_INSURANCE_PROVIDERS } from "@/lib/insuranceProviders";

type PaymentMethod = "mpesa" | "card" | "bank_transfer" | "insurance";

const PAYMENT_METHODS = [
  {
    id: "mpesa" as PaymentMethod,
    name: "M-Pesa",
    description: "Pay via M-Pesa mobile money (Kenya)",
    icon: Smartphone,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    badge: "Most Popular in Kenya",
  },
  {
    id: "insurance" as PaymentMethod,
    name: "Insurance",
    description: "NHIF, SHA, Jubilee, AAR, CIC & 40+ more",
    icon: HeartPulse,
    color: "text-teal-600",
    bg: "bg-teal-50",
    badge: "All Kenyan Insurers",
  },
  {
    id: "card" as PaymentMethod,
    name: "Credit / Debit Card",
    description: "Visa, Mastercard, or any major card",
    icon: CreditCard,
    color: "text-blue-600",
    bg: "bg-blue-50",
    badge: null,
  },
  {
    id: "bank_transfer" as PaymentMethod,
    name: "Bank Transfer",
    description: "Direct bank transfer (EFT / RTGS)",
    icon: Building2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    badge: null,
  },
];

const SESSION_FEE_KES = 3500;

export default function PaymentPage() {
  const { appointmentId: apptIdParam } = useParams<{ appointmentId: string }>();
  const appointmentId = parseInt(apptIdParam ?? "0");
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const { data: appointment, isLoading } = trpc.appointment.get.useQuery({ id: appointmentId });
  const payMutation = trpc.payment.initiate.useMutation();

  const [method, setMethod] = useState<PaymentMethod>("mpesa");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [insuranceProvider, setInsuranceProvider] = useState("");
  const [insuranceMemberNo, setInsuranceMemberNo] = useState("");
  const [insurancePolicyHolder, setInsurancePolicyHolder] = useState("");
  const [paid, setPaid] = useState(false);

  const handlePay = async () => {
    if (method === "mpesa" && !mpesaPhone) {
      toast.error("Please enter your M-Pesa phone number.");
      return;
    }
    if (method === "card" && (!cardNumber || !cardExpiry || !cardCvv || !cardName)) {
      toast.error("Please fill in all card details.");
      return;
    }
    if (method === "insurance" && (!insuranceProvider || !insuranceMemberNo)) {
      toast.error("Please select your insurer and enter your member number.");
      return;
    }

    try {
      await payMutation.mutateAsync({
        appointmentId,
        method: method === "insurance" ? "bank_transfer" : method, // map insurance to bank_transfer on backend
        mpesaPhone: method === "mpesa" ? mpesaPhone : undefined,
      });
      setPaid(true);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message ?? "Payment failed. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In to Pay</h2>
          <Button asChild><a href="/custom-login">Sign In</a></Button>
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

  if (paid) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Payment Successful!</h2>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            Your appointment has been confirmed. A video session link will be generated and sent to you.
            You can view it in your dashboard.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
            <Button variant="outline" onClick={() => navigate("/find")}>Book Another</Button>
          </div>
        </div>
      </div>
    );
  }

  const appt = appointment;
  const feeKes = Number(appt?.feeKes ?? SESSION_FEE_KES);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 max-w-4xl mx-auto">
        <Button variant="ghost" size="sm" className="mb-6 -ml-2" asChild>
          <Link href="/dashboard">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
        </Button>

        <div className="grid md:grid-cols-5 gap-6">
          {/* ── Order Summary ─────────────────────────────────────────── */}
          <div className="md:col-span-2">
            <Card className="shadow-sm sticky top-20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {appt && (
                  <>
                    <div className="p-3 rounded-xl bg-muted/50 space-y-2">
                      <p className="font-semibold text-sm text-foreground">
                        Appointment #{appointmentId}
                      </p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {safeFormatDate(appt.scheduledAt, "EEE, MMM d, yyyy")}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {safeFormatDate(appt.scheduledAt, "h:mm a")}
                        </div>
                        {appt.type === "video" && (
                          <div className="flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5" />
                            Video Consultation
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Session Fee</span>
                        <span>KES {feeKes.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Platform Fee</span>
                        <span>KES 0</span>
                      </div>
                      <div className="border-t border-border pt-2 flex justify-between font-bold">
                        <span>Total</span>
                        <span className="text-primary">KES {feeKes.toLocaleString()}</span>
                      </div>
                    </div>
                  </>
                )}

                {!appt && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Session Fee</span>
                      <span>KES {SESSION_FEE_KES.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span className="text-primary">KES {SESSION_FEE_KES.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground p-2 rounded-lg bg-muted/30">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>Your payment is secured with 256-bit SSL encryption.</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── Payment Form ──────────────────────────────────────────── */}
          <div className="md:col-span-3 space-y-5">
            {/* Method Selection */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Select Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setMethod(pm.id)}
                    className={`w-full p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-colors ${
                      method === pm.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${pm.bg} flex items-center justify-center flex-shrink-0`}>
                      <pm.icon className={`w-5 h-5 ${pm.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm text-foreground">{pm.name}</p>
                        {pm.badge && (
                          <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">{pm.badge}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{pm.description}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${
                      method === pm.id ? "border-primary bg-primary" : "border-border"
                    }`} />
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Payment Details */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  {method === "mpesa" ? "M-Pesa Details"
                    : method === "card" ? "Card Details"
                    : method === "insurance" ? "Insurance Details"
                    : "Bank Transfer Details"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* M-Pesa */}
                {method === "mpesa" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                      <p className="text-sm font-medium text-emerald-800 mb-1">How M-Pesa Payment Works</p>
                      <ol className="text-xs text-emerald-700 space-y-1 list-decimal list-inside">
                        <li>Enter your M-Pesa registered phone number below</li>
                        <li>Click "Pay Now" to initiate the STK push</li>
                        <li>You'll receive a prompt on your phone to enter your M-Pesa PIN</li>
                        <li>Confirm the payment on your phone</li>
                      </ol>
                    </div>
                    <div>
                      <Label htmlFor="mpesa-phone">M-Pesa Phone Number</Label>
                      <Input
                        id="mpesa-phone"
                        placeholder="e.g. 0712345678 or +254712345678"
                        value={mpesaPhone}
                        onChange={(e) => setMpesaPhone(e.target.value)}
                        className="mt-1.5"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Enter the phone number registered with M-Pesa</p>
                    </div>
                    <div className="text-center py-2">
                      <p className="text-2xl font-bold text-emerald-700">KES {feeKes.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">will be charged via M-Pesa</p>
                    </div>
                  </div>
                )}

                {/* Insurance */}
                {method === "insurance" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                      <p className="text-sm font-medium text-teal-800 mb-1">Insurance Payment</p>
                      <p className="text-xs text-teal-700">
                        Select your insurance provider and enter your member details. Our billing team will verify
                        your cover and process the claim directly with your insurer.
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="insurance-provider">Insurance Provider</Label>
                      <Select value={insuranceProvider} onValueChange={setInsuranceProvider}>
                        <SelectTrigger className="mt-1.5" id="insurance-provider">
                          <SelectValue placeholder="Select your insurer..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-64">
                          {KENYA_INSURANCE_PROVIDERS.map((ins) => (
                            <SelectItem key={ins} value={ins}>{ins}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="insurance-member">Member / Policy Number</Label>
                      <Input
                        id="insurance-member"
                        placeholder="e.g. NHIF-1234567"
                        value={insuranceMemberNo}
                        onChange={(e) => setInsuranceMemberNo(e.target.value)}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="insurance-holder">Policy Holder Name</Label>
                      <Input
                        id="insurance-holder"
                        placeholder="Name as it appears on your insurance card"
                        value={insurancePolicyHolder}
                        onChange={(e) => setInsurancePolicyHolder(e.target.value)}
                        className="mt-1.5"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <p className="text-xs text-amber-800">
                        <strong>Note:</strong> Insurance claims are processed within 24 hours. Your appointment
                        is confirmed immediately — payment is billed to your insurer after the session.
                      </p>
                    </div>
                  </div>
                )}

                {/* Card */}
                {method === "card" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="card-name">Cardholder Name</Label>
                      <Input
                        id="card-name"
                        placeholder="As it appears on your card"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="card-number">Card Number</Label>
                      <Input
                        id="card-number"
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim())}
                        maxLength={19}
                        className="mt-1.5"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="card-expiry">Expiry Date</Label>
                        <Input
                          id="card-expiry"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          maxLength={5}
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <Label htmlFor="card-cvv">CVV</Label>
                        <Input
                          id="card-cvv"
                          placeholder="123"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                          maxLength={4}
                          className="mt-1.5"
                          type="password"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      Card details are encrypted and never stored on our servers.
                    </div>
                  </div>
                )}

                {/* Bank Transfer */}
                {method === "bank_transfer" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 space-y-3">
                      <p className="text-sm font-semibold text-violet-800">Bank Transfer Details</p>
                      <div className="space-y-2 text-sm">
                        {[
                          { label: "Bank Name", value: "Equity Bank Kenya" },
                          { label: "Account Name", value: "AFYA Healthcare Ltd" },
                          { label: "Account Number", value: "0123456789" },
                          { label: "Branch", value: "Nairobi CBD" },
                          { label: "Swift Code", value: "EQBLKENA" },
                          { label: "Reference", value: `APPT-${appointmentId}` },
                        ].map((item) => (
                          <div key={item.label} className="flex justify-between">
                            <span className="text-violet-700 font-medium">{item.label}:</span>
                            <span className="text-violet-900 font-semibold">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <p className="text-xs text-amber-800">
                        <strong>Important:</strong> Use reference code <strong>APPT-{appointmentId}</strong> when making the transfer.
                        Your appointment will be confirmed within 1–2 business hours after payment verification.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pay Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handlePay}
              disabled={payMutation.isPending}
            >
              {payMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing Payment...</>
              ) : method === "insurance" ? (
                <><HeartPulse className="w-4 h-4 mr-2" /> Submit Insurance Claim</>
              ) : method === "bank_transfer" ? (
                <><Building2 className="w-4 h-4 mr-2" /> Confirm Bank Transfer</>
              ) : (
                <><Shield className="w-4 h-4 mr-2" /> Pay KES {feeKes.toLocaleString()} via {method === "mpesa" ? "M-Pesa" : "Card"}</>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              By completing payment you agree to AFYA's{" "}
              <a href="#" className="underline hover:text-foreground">Terms of Service</a> and{" "}
              <a href="#" className="underline hover:text-foreground">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
