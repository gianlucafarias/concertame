import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import ProfessionalDashboard from "./pages/ProfessionalDashboard";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProfessionalOnboarding from "./pages/ProfessionalOnboarding";
import PublicProfilePage from "./pages/PublicProfilePage";
import HowItWorksPage from "./pages/HowItWorksPage";
import ForProfessionalsPage from "./pages/ForProfessionalsPage";
import FAQPage from "./pages/FAQPage";
import TermsPage from "./pages/TermsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/professional" element={<ProfessionalDashboard />} />
          <Route path="/professional/onboarding" element={<ProfessionalOnboarding />} />
          <Route path="/search" element={<DashboardPage />} />
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/professional-profile" element={<PublicProfilePage />} />
          <Route path="/professional-profile/:slug" element={<PublicProfilePage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/como-funciona" element={<HowItWorksPage />} />
          <Route path="/para-profesionales" element={<ForProfessionalsPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/terminos" element={<TermsPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
