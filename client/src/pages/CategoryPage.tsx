import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

interface CategoryPageProps {
  category: string;
  title: string;
  description: string;
  products: Product[];
  heroImage: string;
}

export default function CategoryPage({ 
  category, 
  title, 
  description, 
  products,
  heroImage 
}: CategoryPageProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const handleToggleSelect = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleAddToCart = () => {
    const selectedProducts = products.filter(product => 
      selectedItems.includes(product.id)
    );
    
    console.log(`Adding ${selectedProducts.length} items to cart from ${category}:`, selectedProducts);
    
    // Create WhatsApp message for selected items
    const itemsList = selectedProducts
      .map(item => `• ${item.name} - $${(item.price / 100).toFixed(2)}`)
      .join('\n');

    const totalPrice = selectedProducts.reduce((sum, item) => sum + item.price, 0);

    const message = `Hello! I'm interested in the following ${title.toLowerCase()} items:

${itemsList}

Total: $${(totalPrice / 100).toFixed(2)}

Please provide more information and availability. Thank you!`;

    const whatsappUrl = `https://wa.me/96171294697?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Clear selections after sending
    setSelectedItems([]);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
        </div>

        <div className="relative z-10 container mx-auto px-4 lg:px-8 text-center text-white">
          <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="font-serif text-4xl md:text-6xl font-bold">
              {title} Collection
            </h1>
            <p className="text-xl md:text-2xl text-white/90 leading-relaxed">
              {description}
            </p>
          </div>
        </div>
      </section>

      {/* Navigation */}
      <section className="py-6 bg-muted/30 border-b">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" data-testid="button-back-home">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>

            {selectedItems.length > 0 && (
              <div className="flex items-center space-x-4">
                <Badge variant="secondary" data-testid="badge-selected-count">
                  {selectedItems.length} selected
                </Badge>
                <Button onClick={handleAddToCart} data-testid="button-add-to-cart">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Continue with Selection
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-2">
              Choose Your Perfect {title} Pieces
            </h2>
            <p className="text-muted-foreground">
              Select multiple items to create your ideal {title.toLowerCase()} setup
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                description={product.description}
                price={product.price}
                imageUrl={product.imageUrl}
                isSelected={selectedItems.includes(product.id)}
                onToggleSelect={handleToggleSelect}
                testId={`card-product-${product.id}`}
              />
            ))}
          </div>

          {selectedItems.length === 0 && (
            <div className="text-center mt-12 p-8 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Start Building Your Collection</h3>
              <p className="text-muted-foreground">
                Select items above to create your perfect {title.toLowerCase()} setup and continue to WhatsApp
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}