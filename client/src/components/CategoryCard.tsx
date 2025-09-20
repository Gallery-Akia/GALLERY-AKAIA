import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface CategoryCardProps {
  title: string;
  description: string;
  imageUrl: string;
  href: string;
  testId?: string;
}

export default function CategoryCard({ 
  title, 
  description, 
  imageUrl, 
  href, 
  testId 
}: CategoryCardProps) {
  return (
    <Card className="group overflow-hidden hover-elevate transition-all duration-300" data-testid={testId}>
      <div className="relative">
        <div 
          className="h-64 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
          style={{ backgroundImage: `url(${imageUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
        
        <CardContent className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h3 className="font-serif text-2xl font-bold mb-2">{title}</h3>
          <p className="text-white/90 mb-4 leading-relaxed">{description}</p>
          
          <Link href={href}>
            <Button 
              variant="outline" 
              className="bg-white/10 hover:bg-white/20 border-white/30 text-white backdrop-blur-sm group-hover:border-ring group-hover:text-ring transition-all duration-300"
              data-testid={`button-explore-${title.toLowerCase().replace(' ', '-')}`}
            >
              Explore {title}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </CardContent>
      </div>
    </Card>
  );
}