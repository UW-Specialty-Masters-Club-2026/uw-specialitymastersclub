import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import JoinClub from "./pages/JoinClub";
import Articles from "./pages/Articles";
import ArticleDetail from "./pages/ArticleDetail";
import Newsletters from "./pages/Newsletters";
import NewsletterDetail from "./pages/NewsletterDetail";
import PdfReader from "./pages/PdfReader";
import MeetTheTeam from "./pages/MeetTheTeam";
import EventsPage from "./pages/EventsPage";
import SkillsLibrary from "./pages/SkillsLibrary";
import CaseCompetition from "./pages/CaseCompetition";
import { CASE_WORKSHOP_PATH } from "./data/caseCompetition";
import ClaudeWorkshop from "./pages/ClaudeWorkshop";
import ClaudeWorkshopNotes from "./pages/ClaudeWorkshopNotes";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/join" element={<JoinClub />} />
          <Route path="/team" element={<MeetTheTeam />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ArticleDetail />} />
          <Route path="/newsletters" element={<Newsletters />} />
          <Route path="/newsletters/:slug" element={<NewsletterDetail />} />
          <Route path="/pdf-reader" element={<PdfReader />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/skills" element={<SkillsLibrary />} />
          <Route path={CASE_WORKSHOP_PATH} element={<CaseCompetition />} />
          <Route path="/skills/claude-digital-twin" element={<ClaudeWorkshop />} />
          <Route path="/skills/claude-workshop-notes" element={<ClaudeWorkshopNotes />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
