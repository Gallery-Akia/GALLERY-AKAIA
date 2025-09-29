import HeroSection from "@/components/HeroSection";
import CategoryCard from "@/components/CategoryCard";
import { Button } from "@/components/ui/button";
import { MessageCircle, Star, Shield, Truck } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";

// Import category images as fallbacks
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";
import hallwayImage from "@assets/generated_images/Elegant_hallway_furniture_display_c912b352.png"; 
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";
import bathroomImage from "@assets/generated_images/Luxury_bathroom_furniture_set_36db110f.png";

export default function Home() {
  // Fetch categories dynamically from the backend
  const { data: backendCategories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 5 * 60 * 1000, // 5 minutes - categories don't change often
  });
  
  // Map backend categories to frontend format with images and descriptions
  const getCategoryImage = (categoryName: string) => {
    const imageMap: Record<string, string> = {
      'bedroom': bedroomImage,
      'hallway': hallwayImage,
      'living-room': livingRoomImage,
      'bathroom': bathroomImage,
    };
    return imageMap[categoryName] || bedroomImage; // fallback to bedroom image
  };
  
  const getCategoryDescription = (categoryName: string) => {
    const descriptionMap: Record<string, string> = {
      'bedroom': 'Create your perfect sanctuary with our luxury bedroom furniture collection',
      'hallway': 'Make a stunning first impression with elegant hallway furniture and decor',
      'living-room': 'Transform your living space into a comfortable and stylish gathering place',
      'bathroom': 'Design a spa-like retreat with our premium bathroom furniture and fixtures',
    };
    return descriptionMap[categoryName] || `Discover our premium ${categoryName} furniture collection`;
  };
  
  const categories = backendCategories?.map(category => ({
    title: category.displayName,
    description: getCategoryDescription(category.name),
    imageUrl: getCategoryImage(category.name),
    href: `/${category.name}`,
    testId: `card-${category.name}-category`
  })) || [];

  const features = [
    {
      icon: Star,
      title: "Premium Quality",
      description: "Handcrafted furniture made from the finest materials and expert craftsmanship"
    },
    {
      icon: Shield,
      title: "Quality Guarantee",
      description: "Every piece comes with our comprehensive warranty and satisfaction guarantee"
    },
    {
      icon: Truck,
      title: "Professional Delivery",
      description: "White-glove delivery and installation service included with every purchase"
    },
    {
      icon: MessageCircle,
      title: "Expert Consultation",
      description: "Free design consultation to help you create your perfect living space"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Categories Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Explore Our Collections
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover premium furniture for every room in your home, 
              carefully curated for style, comfort, and quality.
            </p>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Loading skeletons */}
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-64 bg-muted rounded-lg animate-pulse" data-testid="category-skeleton" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <CategoryCard
                  key={category.title}
                  title={category.title}
                  description={category.description}
                  imageUrl={category.imageUrl}
                  href={category.href}
                  testId={category.testId}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Why Choose Gallery Asia
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Experience the difference of working with Lebanon's premier furniture and design specialists.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="text-center" data-testid={`feature-${index}`}>
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-ring/10 rounded-full mb-4">
                    <IconComponent className="h-8 w-8 text-ring" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Space?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Get started with a free consultation and let our experts help you create 
            the home of your dreams.
          </p>
          
          <Link href="/consultation">
            <Button 
              size="lg" 
              variant="secondary"
              className="px-8 py-6 text-lg"
              data-testid="button-cta-consultation"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Schedule Free Consultation
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}