import { useState, useEffect } from "react";
import CategoryPage from "./CategoryPage";
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";

export default function LivingRoom() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products/living-room");
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        } else {
          console.error("Failed to fetch living room products");
        }
      } catch (error) {
        console.error("Error fetching living room products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <CategoryPage
      category="living-room"
      title="Living Room"
      description="Transform your living space into a comfortable and stylish gathering place with our premium furniture collection"
      products={products}
      heroImage={livingRoomImage}
      isLoading={loading}
    />
  );
}