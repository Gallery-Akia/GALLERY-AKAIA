import CategoryPage from "./CategoryPage";
import hallwayImage from "@assets/generated_images/Elegant_hallway_furniture_display_c912b352.png";

export default function Hallway() {
  // todo: remove mock functionality - replace with real product data
  const products = [
    {
      id: "console-modern",
      name: "Modern Console Table",
      description: "Sleek console table with marble top and gold accents, perfect for entryway styling",
      price: 89900, // $899.00
      imageUrl: hallwayImage,
    },
    {
      id: "mirror-decorative",
      name: "Decorative Wall Mirror",
      description: "Large ornate mirror with sophisticated frame design to enhance your hallway space",
      price: 45900, // $459.00
      imageUrl: hallwayImage,
    },
    {
      id: "coat-rack-premium",
      name: "Premium Coat Rack",
      description: "Elegant standing coat rack with multiple hooks and umbrella storage base",
      price: 32900, // $329.00
      imageUrl: hallwayImage,
    },
    {
      id: "storage-bench",
      name: "Hallway Storage Bench",
      description: "Upholstered bench with hidden storage compartment, ideal for shoes and accessories",
      price: 69900, // $699.00
      imageUrl: hallwayImage,
    },
  ];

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