import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Check, Palette } from "lucide-react";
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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFabricType, setSelectedFabricType] = useState("");
  const [selectedFabricColor, setSelectedFabricColor] = useState("");
  const { items, addItem, removeItem } = useCart();

  // Fabric options (same as in ConsultationForm)
  const fabricTypes = [
    { value: "cotton", label: "القطن" },
    { value: "linen", label: "الكتان" },
    { value: "silk", label: "الحرير" },
    { value: "wool", label: "الصوف" },
    { value: "polyester", label: "البوليستر" },
    { value: "velvet", label: "المخمل" },
    { value: "chiffon", label: "الشيفون" },
    { value: "lace", label: "الدانتيل" },
    { value: "crepe", label: "الكريب" },
    { value: "satin", label: "الساتان" },
    { value: "bamboo", label: "بامبو" },
    { value: "hemp", label: "القنب" },
    { value: "jute", label: "الجوت" },
    { value: "rayon", label: "الرايون" },
    { value: "jacquard", label: "الجاكار" },
    { value: "organza", label: "الاورجانزا" },
    { value: "jersey", label: "الجيرسي" },
    { value: "felt", label: "الجوخ" },
    { value: "fiber", label: "الفيبر" },
    { value: "spandex", label: "السِبانداكس (ليكرا)" },
  ];

  const fabricColors = [
    { value: "white", label: "أبيض" },
    { value: "black", label: "أسود" },
    { value: "red", label: "أحمر" },
    { value: "blue", label: "أزرق" },
    { value: "green", label: "أخضر" },
    { value: "yellow", label: "أصفر" },
    { value: "brown", label: "بني" },
    { value: "gray", label: "رمادي" },
    { value: "pink", label: "وردي" },
    { value: "purple", label: "بنفسجي" },
    { value: "orange", label: "برتقالي" },
    { value: "navy", label: "كحلي" },
    { value: "beige", label: "بيج" },
    { value: "cream", label: "كريمي" },
    { value: "gold", label: "ذهبي" },
    { value: "silver", label: "فضي" },
    { value: "burgundy", label: "خمري" },
    { value: "teal", label: "أزرق مخضر" },
    { value: "ivory", label: "عاجي" },
    { value: "charcoal", label: "فحمي" },
  ];

  const isInCart = items.some(item => item.id === id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price / 100);
  };

  const handleAddToCart = () => {
    if (selectedFabricType && selectedFabricColor) {
      console.log(`Adding product ${id} to cart with fabric:`, selectedFabricType, selectedFabricColor);
      addItem({ 
        id, 
        name, 
        price, 
        category, 
        imageUrl, 
        fabricType: selectedFabricType, 
        fabricColor: selectedFabricColor 
      });
      setIsDialogOpen(false);
      setSelectedFabricType("");
      setSelectedFabricColor("");
    }
  };

  const handleRemoveFromCart = () => {
    // Remove all variants of this product from cart
    const itemsToRemove = items.filter(item => item.id === id);
    itemsToRemove.forEach(item => {
      removeItem(item.id, item.fabricType, item.fabricColor);
    });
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
        <div className="w-full space-y-2">
          {isInCart ? (
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={handleRemoveFromCart}
              data-testid={`button-remove-cart-${id}`}
            >
              <Check className="mr-2 h-4 w-4" />
              Remove from Cart
            </Button>
          ) : (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  data-testid={`button-cart-${id}`}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>اختر قماش و لون (Choose Fabric & Color)</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fabric-type">نوع القماش (Fabric Type) *</Label>
                    <Select
                      value={selectedFabricType}
                      onValueChange={setSelectedFabricType}
                    >
                      <SelectTrigger data-testid="select-fabric-type">
                        <SelectValue placeholder="اختر نوع القماش" />
                      </SelectTrigger>
                      <SelectContent>
                        {fabricTypes.map((fabric) => (
                          <SelectItem key={fabric.value} value={fabric.value}>
                            {fabric.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fabric-color">لون القماش (Fabric Color) *</Label>
                    <Select
                      value={selectedFabricColor}
                      onValueChange={setSelectedFabricColor}
                    >
                      <SelectTrigger data-testid="select-fabric-color">
                        <SelectValue placeholder="اختر لون القماش" />
                      </SelectTrigger>
                      <SelectContent>
                        {fabricColors.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            {color.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={!selectedFabricType || !selectedFabricColor}
                      className="flex-1"
                      data-testid={`button-add-to-cart-${id}`}
                    >
                      <Palette className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}