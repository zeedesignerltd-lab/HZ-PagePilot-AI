import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/components/ThemeProvider';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import FacebookAccountsPage from '@/pages/FacebookAccountsPage';
import FacebookPagesPage from '@/pages/FacebookPagesPage';
import ContentLibraryPage from '@/pages/ContentLibraryPage';
import SmartSchedulerPage from '@/pages/SmartSchedulerPage';
import PageIntelligencePage from '@/pages/PageIntelligencePage';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/facebook-accounts" component={FacebookAccountsPage} />
      <Route path="/facebook-pages" component={FacebookPagesPage} />
      <Route path="/content-library" component={ContentLibraryPage} />
      <Route path="/smart-scheduler" component={SmartSchedulerPage} />
      <Route path="/page-intelligence" component={PageIntelligencePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
