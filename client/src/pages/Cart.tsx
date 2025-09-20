import CartSummary from "@/components/CartSummary";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/contexts/CartContext";

export default function Cart() {
  const { items, removeItem, clearCart } = useCart();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-6 bg-muted/30 border-b">
        <div className="container mx-auto px-4 lg:px-8">
          <Link href="/">
            <Button variant="ghost" data-testid="button-back-home">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </section>

      {/* Cart Content */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Your Furniture Selection
            </h1>
            <p className="text-muted-foreground text-lg">
              Review your selected items and proceed to complete your order via WhatsApp
            </p>
          </div>

          <CartSummary 
            items={items}
            onRemoveItem={removeItem}
            onClearCart={clearCart}
          />
        </div>
      </section>
    </div>
  );
}