import CategoryPage from "./CategoryPage";
import bathroomImage from "@assets/generated_images/Luxury_bathroom_furniture_set_36db110f.png";

export default function Bathroom() {
  // todo: remove mock functionality - replace with real product data
  const products = [
    {
      id: "vanity-double",
      name: "Double Vanity Set",
      description: "Luxury double vanity with marble countertop, integrated sinks, and premium fixtures",
      price: 299900, // $2999.00
      imageUrl: bathroomImage,
    },
    {
      id: "storage-cabinet",
      name: "Tall Storage Cabinet",
      description: "Floor-to-ceiling storage cabinet with adjustable shelves and soft-close doors",
      price: 129900, // $1299.00
      imageUrl: bathroomImage,
    },
    {
      id: "mirror-led",
      name: "LED Bathroom Mirror",
      description: "Smart mirror with integrated LED lighting, anti-fog technology, and touch controls",
      price: 89900, // $899.00
      imageUrl: bathroomImage,
    },
    {
      id: "shower-caddy-luxury",
      name: "Luxury Shower Organizer",
      description: "Premium shower caddy system with multiple compartments and rust-resistant finish",
      price: 45900, // $459.00
      imageUrl: bathroomImage,
    },
  ];

  return (
    <CategoryPage
      category="bathroom"
      title="Bathroom"
      description="Design a spa-like retreat with our premium bathroom furniture and fixtures collection"
      products={products}
      heroImage={bathroomImage}
    />
  );
}