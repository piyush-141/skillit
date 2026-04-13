import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/AppShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import NotFound from "./pages/NotFound.tsx";
import { HomeScreen } from "./pages/HomeScreen.tsx";
import { InternshipsScreen } from "./pages/InternshipsScreen.tsx";
import { InternshipDetailScreen } from "./pages/InternshipDetailScreen.tsx";
import { RoadmapsScreen } from "./pages/RoadmapsScreen.tsx";
import { ProjectsScreen } from "./pages/ProjectsScreen.tsx";
import { CompaniesScreen } from "./pages/CompaniesScreen.tsx";
import { CompanyResultScreen } from "./pages/CompanyResultScreen.tsx";
import { ResumeBuilderScreen } from "./pages/ResumeBuilderScreen.tsx";
import { ProfileScreen } from "./pages/ProfileScreen.tsx";
import { LoginScreen } from "./pages/LoginScreen.tsx";
import { RegisterScreen } from "./pages/RegisterScreen.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/auth/login" element={<LoginScreen />} />
            <Route path="/auth/register" element={<RegisterScreen />} />

            <Route element={<AppShell />}>
              <Route index element={<HomeScreen />} />
              <Route path="/internships" element={<InternshipsScreen />} />
              <Route path="/internships/:internshipId" element={<InternshipDetailScreen />} />
              <Route path="/roadmaps" element={<RoadmapsScreen />} />
              <Route path="/projects" element={<ProjectsScreen />} />
              <Route path="/companies" element={<CompaniesScreen />} />
              <Route path="/companies/result" element={<CompanyResultScreen />} />
              <Route path="/resume" element={<ResumeBuilderScreen />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<ProfileScreen />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
