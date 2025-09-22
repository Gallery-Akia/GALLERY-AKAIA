import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider, useCart } from "@/contexts/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminButton from "@/components/AdminButton";
import Home from "@/pages/Home";
import Bedroom from "@/pages/Bedroom";
import Hallway from "@/pages/Hallway";
import LivingRoom from "@/pages/LivingRoom";
import Bathroom from "@/pages/Bathroom";
import Consultation from "@/pages/Consultation";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/not-found";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  return (
    <>
      <ScrollToTop />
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
    </>
  );
}

function AppContent() {
  const { itemCount } = useCart();
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header cartItemsCount={itemCount} />
      <main className="flex-1">
        <Router />
      </main>
      <Footer />
      <AdminButton />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <AppContent />
          <Toaster />
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
