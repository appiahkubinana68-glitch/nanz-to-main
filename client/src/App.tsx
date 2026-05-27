import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import SearchPage from "./pages/Search";
import AnimeDetailPage from "./pages/AnimeDetail";
import ProfilePage from "./pages/Profile";
import LegalPage from "./pages/LegalPage";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[oklch(10%_0.06_280)]">
      <Navbar />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Layout><Home /></Layout>} />
      <Route path="/search" component={() => <Layout><SearchPage /></Layout>} />
      <Route path="/anime/:id" component={() => <Layout><AnimeDetailPage /></Layout>} />
      <Route path="/profile" component={() => <Layout><ProfilePage /></Layout>} />
      <Route path="/legal/terms" component={() => <Layout><LegalPage /></Layout>} />
      <Route path="/legal/privacy" component={() => <Layout><LegalPage /></Layout>} />
      <Route path="/legal/dmca" component={() => <Layout><LegalPage /></Layout>} />
      <Route path="/legal/copyright" component={() => <Layout><LegalPage /></Layout>} />
      <Route path="/legal/disclaimer" component={() => <Layout><LegalPage /></Layout>} />
      <Route path="/404" component={() => <Layout><NotFound /></Layout>} />
      <Route component={() => <Layout><NotFound /></Layout>} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
