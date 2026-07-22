import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import FindPsychiatrists from "./pages/FindPsychiatrists";
import { ProviderMap } from "./pages/ProviderMap";
import PsychiatristProfile from "./pages/PsychiatristProfile";
import PsychiatristRegister from "./pages/PsychiatristRegister";
import PsychiatristDashboard from "./pages/PsychiatristDashboard";
import PatientDashboard from "./pages/PatientDashboard";
import BookAppointment from "./pages/BookAppointment";
import AdminDashboard from "./pages/AdminDashboard";
import AIMatch from "./pages/AIMatch";
import PaymentPage from "./pages/PaymentPage";
import ProfileSettings from "@/pages/ProfileSettings";
import VideoSession from "@/pages/VideoSession";
import PatientProfile from "@/pages/PatientProfile";
import AdminUserProfile from "@/pages/AdminUserProfile";
import AdminProviderProfile from "@/pages/AdminProviderProfile";
import AIChatWidget from "@/components/AIChatWidget";
import IntakeForm from "@/pages/IntakeForm";
import ReferralProgram from "@/pages/ReferralProgram";
import AdminLogin from "@/pages/AdminLogin";
import CustomLogin from "@/pages/CustomLogin";
import CustomSignup from "@/pages/CustomSignup";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import { VerifyEmail } from "@/pages/VerifyEmail";
import { ResendVerification } from "@/pages/ResendVerification";
import { Favorites } from "@/pages/Favorites";
import ProviderDashboard from "@/pages/ProviderDashboard";
import PatientMedicalRecords from "@/pages/PatientMedicalRecords";
import PharmacyMap from "@/pages/PharmacyMap";
import ClinicMap from "@/pages/ClinicMap";
import PharmacyDirectory from "@/pages/PharmacyDirectory";
import ClinicDirectory from "@/pages/ClinicDirectory";
import PharmacyRegistration from "@/pages/PharmacyRegistration";
import ClinicRegistration from "@/pages/ClinicRegistration";
import Messages from "@/pages/Messages";
import YourClinic from "@/pages/YourClinic";
import ReferralDashboard from "@/pages/ReferralDashboard";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import SubmitReview from "@/pages/SubmitReview";
import BlogAdmin from "@/pages/BlogAdmin";
import ProviderLeaderboard from "@/pages/ProviderLeaderboard";
import GeneratePrescription from "@/pages/GeneratePrescription";
import PharmacyDashboard from "@/pages/PharmacyDashboard";
// ClinicsHub and PharmacyHub replaced by ClinicSearchAdvanced and PharmacySearchAdvanced
import PharmacyImportAdmin from "@/pages/PharmacyImportAdmin";
import ClinicSearchAdvanced from "@/pages/ClinicSearchAdvanced";
import PharmacySearchAdvanced from "@/pages/PharmacySearchAdvanced";
function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/find" component={FindPsychiatrists} />
      <Route path="/find-map" component={ProviderMap} />
      <Route path="/psychiatrist/:id" component={PsychiatristProfile} />
      <Route path="/psychiatrist/:id/book" component={BookAppointment} />
      <Route path="/register-psychiatrist" component={PsychiatristRegister} />
      <Route path="/psychiatrist-dashboard" component={PsychiatristDashboard} />
      <Route path="/dashboard" component={PatientDashboard} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/ai-match" component={AIMatch} />
      <Route path="/payment/:appointmentId" component={PaymentPage} />
      <Route path="/settings" component={ProfileSettings} />
      <Route path="/session/:appointmentId" component={VideoSession} />
      <Route path="/profile" component={PatientProfile} />
      <Route path="/admin/user/:userId" component={AdminUserProfile} />
      <Route path="/admin/provider/:psychiatristId" component={AdminProviderProfile} />
      <Route path="/intake" component={IntakeForm} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/resend-verification" component={ResendVerification} />
      <Route path="/custom-login" component={CustomLogin} />
      <Route path="/custom-signup" component={CustomSignup} />
      <Route path="/referrals" component={ReferralProgram} />
      <Route path="/referral-dashboard" component={ReferralDashboard} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/submit-review/:id" component={SubmitReview} />
      <Route path="/admin/blog" component={BlogAdmin} />
      <Route path="/leaderboard" component={ProviderLeaderboard} />
      <Route path="/generate-prescription/:patientId" component={GeneratePrescription} />
      <Route path="/pharmacy-dashboard" component={PharmacyDashboard} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/provider-dashboard" component={ProviderDashboard} />
      <Route path="/medical-records" component={PatientMedicalRecords} />
      <Route path="/pharmacy-map" component={PharmacyMap} />
      <Route path="/clinic-map" component={ClinicMap} />
      <Route path="/pharmacy-directory" component={PharmacyDirectory} />
      <Route path="/clinic-directory" component={ClinicDirectory} />
      <Route path="/pharmacy-registration" component={PharmacyRegistration} />
      <Route path="/clinic-registration" component={ClinicRegistration} />
      <Route path="/messages" component={Messages} />
      <Route path="/your-clinic" component={YourClinic} />
      <Route path="/clinics" component={ClinicSearchAdvanced} />
      <Route path="/pharmacy" component={PharmacySearchAdvanced} />
      <Route path="/admin/pharmacy-import" component={PharmacyImportAdmin} />
      <Route path="/find-clinics" component={ClinicSearchAdvanced} />
      <Route path="/find-pharmacies" component={PharmacySearchAdvanced} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <AIChatWidget />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
