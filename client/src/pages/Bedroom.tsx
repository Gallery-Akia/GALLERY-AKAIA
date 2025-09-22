import { useState, useEffect } from "react";
import CategoryPage from "./CategoryPage";
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";

export default function Bedroom() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products/bedroom");
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        } else {
          console.error("Failed to fetch bedroom products");
        }
      } catch (error) {
        console.error("Error fetching bedroom products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <CategoryPage
        category="bedroom"
        title="Bedroom"
        description="Create your perfect sanctuary with our luxury bedroom furniture collection featuring premium beds, dressers, and storage solutions"
        products={[]}
        heroImage={bedroomImage}
        isLoading={true}
      />
    );
  }

  return (
    <CategoryPage
      category="bedroom"
      title="Bedroom"
      description="Create your perfect sanctuary with our luxury bedroom furniture collection featuring premium beds, dressers, and storage solutions"
      products={products}
      heroImage={bedroomImage}
    />
  );
}