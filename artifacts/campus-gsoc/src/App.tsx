import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuthContext } from "@/lib/auth-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { OnboardingModal } from "@/components/onboarding-modal";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Projects from "@/pages/projects";
import ProjectDetail from "@/pages/project-detail";
import Organizations from "@/pages/organizations";
import Leaderboard from "@/pages/leaderboard";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import Contribute from "@/pages/contribute";
import Terms from "@/pages/terms";
import Privacy from "@/pages/privacy";
import CodeOfConduct from "@/pages/code-of-conduct";
import FAQ from "@/pages/faq";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const NO_NAVBAR_PATHS = ["/login"];
const NO_FOOTER_PATHS = ["/login", "/dashboard", "/profile"];

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/projects" component={Projects} />
      <Route path="/projects/:id" component={ProjectDetail} />
      <Route path="/organizations" component={Organizations} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/contribute" component={Contribute} />
      <Route path="/profile" component={Profile} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/code-of-conduct" component={CodeOfConduct} />
      <Route path="/faq" component={FAQ} />
      <Route component={NotFound} />
    </Switch>
  );
}

function LayoutWrapper() {
  const [location, navigate] = useLocation();
  const { needsOnboarding, refetchUser } = useAuthContext();

  const showNavbar = !NO_NAVBAR_PATHS.some(
    (p) => location === p || location.startsWith(p + "/"),
  );
  const showFooter = !NO_FOOTER_PATHS.some(
    (p) => location === p || location.startsWith(p + "/"),
  );

  const handleOnboardingComplete = async () => {
    await refetchUser();
    navigate("/dashboard");
  };

  return (
    <>
      {showNavbar && <Navbar />}
      <AppRoutes />
      {showFooter && <Footer />}
      {needsOnboarding && <OnboardingModal onComplete={handleOnboardingComplete} />}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <LayoutWrapper />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
