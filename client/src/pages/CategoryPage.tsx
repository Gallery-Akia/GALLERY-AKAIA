import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/contexts/CartContext";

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
  products: any[];
  heroImage: string;
  isLoading?: boolean;
}

export default function CategoryPage({
  category,
  title,
  description,
  products,
  heroImage,
  isLoading = false
}: CategoryPageProps) {
  const { items } = useCart();

  // Check if any products from this category are in cart
  const cartItemsInCategory = items.filter(item =>
    products.some(product => product.id === item.id)
  ).length;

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

            {cartItemsInCategory > 0 && (
              <div className="flex items-center space-x-4">
                <Badge variant="secondary" data-testid="badge-cart-items">
                  {cartItemsInCategory} in cart
                </Badge>
                <Link href="/cart">
                  <Button data-testid="button-view-cart">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    View Cart
                  </Button>
                </Link>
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
              Add items to your cart and checkout when ready
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {isLoading ? (
              // Loading skeletons
              Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-300 aspect-square rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded mb-2"></div>
                  <div className="h-6 bg-gray-300 rounded w-20"></div>
                </div>
              ))
            ) : products.length > 0 ? (
              products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  description={product.description}
                  price={product.price}
                  imageUrl={product.imageUrl}
                  category={category}
                  testId={`card-product-${product.id}`}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No products found in this category yet.</p>
              </div>
            )}
          </div>

          {cartItemsInCategory === 0 && (
            <div className="text-center mt-12 p-8 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Start Building Your Collection</h3>
              <p className="text-muted-foreground">
                Add items to your cart and proceed to checkout when you're ready
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}