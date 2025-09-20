import CategoryCard from '../CategoryCard';
import bedroomImage from "@assets/generated_images/Luxury_bedroom_furniture_set_0e220724.png";

export default function CategoryCardExample() {
  return (
    <div className="max-w-sm">
      <CategoryCard 
        title="Bedroom"
        description="Create your perfect sanctuary with our luxury bedroom furniture collection"
        imageUrl={bedroomImage}
        href="/bedroom"
        testId="card-bedroom"
      />
    </div>
  );
}