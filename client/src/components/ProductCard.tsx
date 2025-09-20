import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  testId?: string;
}

export default function ProductCard({ 
  id,
  name, 
  description, 
  price, 
  imageUrl,
  category,
  testId
}: ProductCardProps) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const { items, addItem, removeItem } = useCart();
  
  const isInCart = items.some(item => item.id === id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price / 100);
  };

  const handleToggleCart = () => {
    if (isInCart) {
      console.log(`Removing product ${id} from cart`);
      removeItem(id);
    } else {
      console.log(`Adding product ${id} to cart`);
      addItem({ id, name, price, category, imageUrl });
    }
  };

  return (
    <Card 
      className={`group hover-elevate transition-all duration-300 ${
        isInCart ? 'ring-2 ring-ring border-ring' : ''
      }`}
      data-testid={testId}
    >
      <div className="relative overflow-hidden">
        <div className="aspect-square bg-muted">
          <img
            src={imageUrl}
            alt={name}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
              isImageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setIsImageLoaded(true)}
            data-testid={`img-product-${id}`}
          />
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-muted animate-pulse" />
          )}
        </div>

        {/* In Cart Badge */}
        {isInCart && (
          <Badge 
            className="absolute top-3 right-3 bg-ring text-black"
            data-testid={`badge-in-cart-${id}`}
          >
            <Check className="h-3 w-3 mr-1" />
            In Cart
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2 group-hover:text-ring transition-colors" data-testid={`text-name-${id}`}>
          {name}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-3" data-testid={`text-description-${id}`}>
          {description}
        </p>
        <div className="text-2xl font-bold text-ring" data-testid={`text-price-${id}`}>
          {formatPrice(price)}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          variant={isInCart ? "default" : "outline"}
          size="sm"
          className="w-full"
          onClick={handleToggleCart}
          data-testid={`button-cart-${id}`}
        >
          {isInCart ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />
              Add to Cart
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}