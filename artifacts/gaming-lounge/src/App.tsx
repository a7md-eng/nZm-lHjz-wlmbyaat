import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/language-provider";
import NotFound from "@/pages/not-found";

import { MainLayout } from "@/components/layout/main-layout";
import Dashboard from "@/pages/dashboard";
import Sessions from "@/pages/sessions";
import Reservations from "@/pages/reservations";
import Devices from "@/pages/devices";
import Products from "@/pages/products";
import Customers from "@/pages/customers";
import Stats from "@/pages/stats";
import SettingsPage from "@/pages/settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/sessions" component={Sessions} />
        <Route path="/reservations" component={Reservations} />
        <Route path="/devices" component={Devices} />
        <Route path="/products" component={Products} />
        <Route path="/customers" component={Customers} />
        <Route path="/stats" component={Stats} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="ui-theme">
        <LanguageProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster
              position="top-right"
              richColors
              closeButton
              dir="rtl"
              toastOptions={{
                style: { fontFamily: "inherit" },
              }}
            />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
