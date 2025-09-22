import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MessageCircle, Trash2, ShoppingBag } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  fabricType?: string;
  fabricColor?: string;
}

interface CartSummaryProps {
  items: CartItem[];
  onRemoveItem: (itemId: string, fabricType?: string, fabricColor?: string) => void;
  onClearCart: () => void;
}

export default function CartSummary({ items, onRemoveItem, onClearCart }: CartSummaryProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price / 100);
  };

  const handleWhatsAppOrder = () => {
    console.log("Processing WhatsApp order for items:", items);

    if (items.length === 0) return;

    // Create formatted message with all items including fabric details
    const itemsList = items.map(item => {
      const fabricInfo = item.fabricType && item.fabricColor 
        ? ` (Fabric: ${item.fabricType}, Color: ${item.fabricColor})`
        : '';
      return `• ${item.name}${fabricInfo} - ${formatPrice(item.price)}`;
    }).join('\n');

    const message = `Hello! I would like to order the following items:

${itemsList}

*Total: ${formatPrice(totalPrice)}*

Please confirm availability and delivery details. Thank you!`;

    // Generate WhatsApp URL - use wa.me format which works better
    const whatsappUrl = `https://wa.me/96176866135?text=${encodeURIComponent(message)}`;

    console.log("Opening WhatsApp URL:", whatsappUrl);

    // Open WhatsApp and clear cart
    try {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      onClearCart();
    } catch (error) {
      console.error("Error opening WhatsApp:", error);
      // Fallback: try direct navigation
      window.location.href = whatsappUrl;
    }
  };

  if (items.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-12 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground mb-6">
            Start exploring our furniture collections to add items to your cart.
          </p>
          <Button data-testid="button-browse-collections">
            Browse Collections
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-serif text-2xl">Your Selection</CardTitle>
          <Badge variant="secondary" data-testid="badge-item-count">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Cart Items */}
        <div className="space-y-4">
          {items.map((item) => {
            const itemKey = `${item.id}-${item.fabricType ?? 'default'}-${item.fabricColor ?? 'default'}`;
            return (
              <div key={itemKey} className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg" data-testid={`cart-item-${item.id}`}>
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-16 h-16 object-cover rounded-md"
                data-testid={`img-cart-${item.id}`}
              />

              <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate" data-testid={`text-cart-name-${item.id}`}>
                  {item.name}
                </h4>
                <p className="text-sm text-muted-foreground capitalize">
                  {item.category}
                </p>
                {(item.fabricType || item.fabricColor) && (
                  <div className="flex gap-2 mt-1">
                    {item.fabricType && (
                      <Badge variant="outline" className="text-xs">
                        قماش: {item.fabricType}
                      </Badge>
                    )}
                    {item.fabricColor && (
                      <Badge variant="outline" className="text-xs">
                        لون: {item.fabricColor}
                      </Badge>
                    )}
                  </div>
                )}
                <p className="font-semibold text-ring" data-testid={`text-cart-price-${item.id}`}>
                  {formatPrice(item.price)}
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  console.log(`Removing item ${item.id} from cart with fabric:`, item.fabricType, item.fabricColor);
                  onRemoveItem(item.id, item.fabricType, item.fabricColor);
                }}
                className="text-destructive hover:text-destructive"
                data-testid={`button-remove-${item.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            );
          })}
        </div>

        <Separator />

        {/* Total */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-lg font-semibold">
            <span>Total:</span>
            <span className="text-2xl text-ring" data-testid="text-total-price">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => {
                console.log("Clearing cart");
                onClearCart();
              }}
              className="flex-1"
              data-testid="button-clear-cart"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear Cart
            </Button>

            <Button
              onClick={handleWhatsAppOrder}
              disabled={isProcessing}
              className="flex-1"
              data-testid="button-order-whatsapp"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Order via WhatsApp
                </>
              )}
            </Button>
          </div>

          <p className="text-sm text-muted-foreground text-center">
            You'll be redirected to WhatsApp to complete your order
          </p>
        </div>
      </CardContent>
    </Card>
  );
}