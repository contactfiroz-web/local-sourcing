import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useState, useCallback } from "react";
import SplashScreen from "./components/SplashScreen";
import MayaAssistant from "./components/MayaAssistant";
import Home from "./pages/Home";
import RoleSelect from "./pages/RoleSelect";
import SeekerProfile from "./pages/SeekerProfile";
import SeekerMap from "./pages/SeekerMap";
import SeekerApplications from "./pages/SeekerApplications";
import EmployerProfile from "./pages/EmployerProfile";
import EmployerMap from "./pages/EmployerMap";
import EmployerJobs from "./pages/EmployerJobs";
import PostJob from "./pages/PostJob";
import Applicants from "./pages/Applicants";
import Messages from "./pages/Messages";
import Chat from "./pages/Chat";
import Reviews from "./pages/Reviews";
import SavedJobs from "./pages/SavedJobs";
import SavedCandidates from "./pages/SavedCandidates";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/role-select" component={RoleSelect} />
      {/* Seeker routes */}
      <Route path="/seeker/profile" component={SeekerProfile} />
      <Route path="/seeker/map" component={SeekerMap} />
      <Route path="/seeker/applications" component={SeekerApplications} />
      <Route path="/seeker/messages" component={Messages} />
      <Route path="/seeker/reviews" component={Reviews} />
      <Route path="/seeker/saved" component={SavedJobs} />
      {/* Employer routes */}
      <Route path="/employer/profile" component={EmployerProfile} />
      <Route path="/employer/map" component={EmployerMap} />
      <Route path="/employer/jobs" component={EmployerJobs} />
      <Route path="/employer/post-job" component={PostJob} />
      <Route path="/employer/applicants/:jobId" component={Applicants} />
      <Route path="/employer/messages" component={Messages} />
      <Route path="/employer/reviews" component={Reviews} />
      <Route path="/employer/saved" component={SavedCandidates} />
      {/* Shared */}
      <Route path="/chat/:partnerId" component={Chat} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          {!splashDone && <SplashScreen onDone={handleSplashDone} />}
          <div style={{ opacity: splashDone ? 1 : 0, transition: "opacity 0.4s ease" }}>
            <Router />
            {splashDone && <MayaAssistant />}
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
