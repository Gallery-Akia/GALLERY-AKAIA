import { useQuery } from "@tanstack/react-query";
import CategoryPage from "./CategoryPage";
import hallwayImage from "@assets/generated_images/Elegant_hallway_furniture_display_c912b352.png";
import { Product } from "@shared/schema";

export default function Hallway() {
  const { data: products = [], isLoading, error } = useQuery<Product[]>({
    queryKey: ['/api/products', 'hallway'],
    queryFn: async () => {
      const response = await fetch('/api/products/hallway');
      if (!response.ok) {
        throw new Error('Failed to fetch hallway products');
      }
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading hallway products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load products</p>
          <button onClick={() => window.location.reload()} className="text-blue-600 hover:underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <CategoryPage
      category="hallway"
      title="Hallway"
      description="Make a stunning first impression with our elegant hallway furniture collection featuring console tables, mirrors, and storage solutions"
      products={products}
      heroImage={hallwayImage}
    />
  );
}