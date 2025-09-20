import { useState } from "react";
import CartSummary from "@/components/CartSummary";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

// todo: remove mock functionality - replace with real cart data
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";

const mockCartItems = [
  {
    id: "bed-luxury-king",
    name: "Luxury King Bed Frame",
    price: 189900,
    category: "bedroom",
    imageUrl: bedroomImage,
  },
  {
    id: "sectional-luxury",
    name: "Luxury Sectional Sofa",
    price: 399900,
    category: "living-room",
    imageUrl: livingRoomImage,
  }
];

export default function Cart() {
  const [cartItems, setCartItems] = useState(mockCartItems);

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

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
            items={cartItems}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        </div>
      </section>
    </div>
  );
}