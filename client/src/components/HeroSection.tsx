import { Button } from "@/components/ui/button";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/Gallery_Asia_hero_image_77c977ee.png";

export default function HeroSection() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 lg:px-8 text-center text-white">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
            Transform Your Space with
            <span className="text-ring block mt-2">Gallery Asia</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 leading-relaxed max-w-2xl mx-auto">
            Premium furniture and interior design solutions for bedroom, living room, 
            hallway, and bathroom spaces. Create the home of your dreams.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link href="/consultation">
              <Button 
                size="lg" 
                className="bg-ring/90 hover:bg-ring text-black font-semibold px-8 py-6 text-lg backdrop-blur-sm border border-ring/20"
                data-testid="button-consultation"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Free Consultation
              </Button>
            </Link>
            
            <Link href="/bedroom">
              <Button 
                variant="outline" 
                size="lg"
                className="px-8 py-6 text-lg bg-white/10 hover:bg-white/20 border-white/30 text-white backdrop-blur-sm"
                data-testid="button-explore"
              >
                Explore Collections
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/60">
        <div className="animate-bounce">
          <ArrowRight className="h-6 w-6 transform rotate-90" />
        </div>
      </div>
    </section>
  );
}