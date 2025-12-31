import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import CompanyLogin from "./pages/CompanyLogin";
import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import PurchaseOrders from "./pages/PurchaseOrders";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";

function Router() {
  return (
     <Switch>
      <Route path="/" component={Home} />
      <Route path="/company-login" component={CompanyLogin} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path={"/companies"} component={Companies} />
      <Route path={"/purchase-orders"} component={PurchaseOrders} />
      <Route path={"/payments"} component={Payments} />
      <Route path={"/reports"} component={Reports} />
      <Route path={"/404"} component={NotFound} />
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
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
