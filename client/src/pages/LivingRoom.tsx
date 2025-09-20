import CategoryPage from "./CategoryPage";
import livingRoomImage from "@assets/generated_images/Luxury_living_room_furniture_86b93048.png";

export default function LivingRoom() {
  // todo: remove mock functionality - replace with real product data
  const products = [
    {
      id: "sectional-luxury",
      name: "Luxury Sectional Sofa",
      description: "Premium leather sectional with reclining features and built-in cup holders",
      price: 399900, // $3999.00
      imageUrl: livingRoomImage,
    },
    {
      id: "coffee-table-glass",
      name: "Glass Coffee Table",
      description: "Modern tempered glass coffee table with chrome legs and lower storage shelf",
      price: 159900, // $1599.00
      imageUrl: livingRoomImage,
    },
    {
      id: "entertainment-center",
      name: "Entertainment Center",
      description: "Wall-mounted entertainment unit with LED lighting and cable management system",
      price: 229900, // $2299.00
      imageUrl: livingRoomImage,
    },
    {
      id: "accent-chairs",
      name: "Accent Chair Set",
      description: "Pair of designer accent chairs with premium fabric upholstery and swivel base",
      price: 189900, // $1899.00
      imageUrl: livingRoomImage,
    },
  ];

  return (
    <CategoryPage
      category="living-room"
      title="Living Room"
      description="Transform your living space into a comfortable and stylish gathering place with our premium furniture collection"
      products={products}
      heroImage={livingRoomImage}
    />
  );
}