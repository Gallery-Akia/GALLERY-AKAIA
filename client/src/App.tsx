import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import Bedroom from "@/pages/Bedroom";
import Hallway from "@/pages/Hallway";
import LivingRoom from "@/pages/LivingRoom";
import Bathroom from "@/pages/Bathroom";
import Consultation from "@/pages/Consultation";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/bedroom" component={Bedroom} />
      <Route path="/hallway" component={Hallway} />
      <Route path="/living-room" component={LivingRoom} />
      <Route path="/bathroom" component={Bathroom} />
      <Route path="/consultation" component={Consultation} />
      <Route path="/cart" component={Cart} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen flex flex-col">
          <Header cartItemsCount={2} />
          <main className="flex-1">
            <Router />
          </main>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
