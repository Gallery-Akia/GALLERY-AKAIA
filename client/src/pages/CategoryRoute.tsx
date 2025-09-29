import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import CategoryPage from "./CategoryPage";
import { Category, Product } from "@shared/schema";
import NotFound from "./not-found";

// Import category images as fallbacks
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";
import hallwayImage from "@assets/generated_images/Elegant_hallway_furniture_display_c912b352.png"; 
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";
import bathroomImage from "@assets/generated_images/Luxury_bathroom_furniture_set_36db110f.png";

export default function CategoryRoute() {
  const [match, params] = useRoute("/:categorySlug");
  
  if (!match || !params?.categorySlug) {
    return <NotFound />;
  }

  const categorySlug = params.categorySlug;

  // Fetch all categories to find the one matching the slug
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch products for this category
  const { data: products = [], isLoading: productsLoading, error } = useQuery<Product[]>({
    queryKey: ['/api/products', categorySlug],
    enabled: !!categorySlug, // Only fetch when we have a category slug
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Find the category that matches the slug
  const category = categories?.find(cat => cat.name === categorySlug);

  // Get category image with fallback - use first product image if available
  const getCategoryImage = (categoryName: string, products: Product[] = []) => {
    const imageMap: Record<string, string> = {
      'bedroom': bedroomImage,
      'hallway': hallwayImage,
      'living-room': livingRoomImage,
      'bathroom': bathroomImage,
    };
    
    // Use predefined image for known categories
    if (imageMap[categoryName]) {
      return imageMap[categoryName];
    }
    
    // For new categories, use the first product image if available
    if (products.length > 0 && products[0].imageUrl) {
      return products[0].imageUrl;
    }
    
    // For new categories without products, return null to indicate no hero image
    return null;
  };
  
  // Get category description with fallback
  const getCategoryDescription = (categoryName: string, displayName?: string, products: Product[] = []) => {
    const descriptionMap: Record<string, string> = {
      'bedroom': 'Create your perfect sanctuary with our luxury bedroom furniture collection featuring premium beds, dressers, and storage solutions',
      'hallway': 'Make a stunning first impression with our elegant hallway furniture collection featuring console tables, mirrors, and storage solutions',
      'living-room': 'Transform your living space into a comfortable and stylish gathering place with our premium furniture collection',
      'bathroom': 'Design a spa-like retreat with our premium bathroom furniture and fixtures collection',
    };
    
    // Use predefined descriptions for known categories
    if (descriptionMap[categoryName]) {
      return descriptionMap[categoryName];
    }
    
    // For new categories with products, create description based on product count
    if (products.length > 0) {
      return `Explore our ${displayName || categoryName} collection featuring ${products.length} premium furniture piece${products.length > 1 ? 's' : ''} handpicked for style and quality`;
    }
    
    // For new categories without products
    return `Discover our ${displayName || categoryName} furniture collection - new items coming soon`;
  };

  // Loading state
  if (categoriesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading category...</p>
        </div>
      </div>
    );
  }

  // Category not found
  if (!category) {
    return <NotFound />;
  }

  // Products loading error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load products for {category.displayName}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="text-blue-600 hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const heroImage = getCategoryImage(category.name, products);
  
  // If there's no hero image (new category with no products), render a special empty state
  if (!heroImage && products.length === 0 && !productsLoading) {
    return (
      <div className="min-h-screen">
        {/* Simple header for new categories */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 lg:px-8 text-center">
            <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4">
              {category.displayName} Collection
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed mb-8">
              {getCategoryDescription(category.name, category.displayName, products)}
            </p>
            <div className="max-w-md mx-auto p-8 bg-background rounded-lg border">
              <h3 className="font-semibold text-lg mb-2">New Category</h3>
              <p className="text-muted-foreground">
                This category is ready for products. Use the admin panel to upload images and they'll appear here automatically.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <CategoryPage
      category={category.name}
      title={category.displayName}
      description={getCategoryDescription(category.name, category.displayName, products)}
      products={products}
      heroImage={heroImage || bedroomImage} // Only fallback to bedroom image if we have products but no category-specific image
      isLoading={productsLoading}
    />
  );
}