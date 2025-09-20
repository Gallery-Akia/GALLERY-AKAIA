import CategoryPage from "./CategoryPage";
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";

export default function Bedroom() {
  // todo: remove mock functionality - replace with real product data
  const products = [
    {
      id: "bed-luxury-king",
      name: "Luxury King Bed Frame",
      description: "Premium upholstered king-size bed with elegant tufted headboard and solid wood construction",
      price: 189900, // $1899.00
      imageUrl: bedroomImage,
    },
    {
      id: "nightstand-modern",
      name: "Modern Nightstand Set",
      description: "Pair of matching nightstands with soft-close drawers and integrated USB charging",
      price: 79900, // $799.00
      imageUrl: bedroomImage,
    },
    {
      id: "dresser-elegant",
      name: "Elegant 6-Drawer Dresser",
      description: "Spacious dresser with mirror, featuring dovetail construction and premium finishes",
      price: 129900, // $1299.00
      imageUrl: bedroomImage,
    },
    {
      id: "wardrobe-walk-in",
      name: "Walk-in Wardrobe System",
      description: "Complete modular wardrobe solution with hanging space, shelving, and custom organization",
      price: 299900, // $2999.00
      imageUrl: bedroomImage,
    },
  ];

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