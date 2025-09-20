import { useState } from "react";
import ProductCard from '../ProductCard';
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";

export default function ProductCardExample() {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const handleToggleSelect = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="max-w-sm">
      <ProductCard 
        id="luxury-bed-set"
        name="Luxury Bedroom Set"
        description="Complete bedroom collection with king-size bed, nightstands, and dresser"
        price={299900}
        imageUrl={bedroomImage}
        isSelected={selectedItems.includes("luxury-bed-set")}
        onToggleSelect={handleToggleSelect}
        testId="card-luxury-bed-set"
      />
    </div>
  );
}