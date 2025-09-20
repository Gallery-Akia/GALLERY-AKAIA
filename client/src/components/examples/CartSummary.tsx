import { useState } from "react";
import CartSummary from '../CartSummary';
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";

const mockItems = [
  {
    id: "1",
    name: "Luxury Bedroom Set",
    price: 299900,
    category: "bedroom",
    imageUrl: bedroomImage,
  },
  {
    id: "2", 
    name: "Modern Living Room Set",
    price: 199900,
    category: "living-room",
    imageUrl: livingRoomImage,
  }
];

export default function CartSummaryExample() {
  const [items, setItems] = useState(mockItems);

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearCart = () => {
    setItems([]);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <CartSummary 
        items={items}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}