import ConsultationForm from "@/components/ConsultationForm";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageCircle, Clock, Users, Palette } from "lucide-react";
import { Link } from "wouter";

export default function Consultation() {
  const steps = [
    {
      icon: MessageCircle,
      title: "Share Your Vision",
      description: "Tell us about your style preferences, budget, and specific requirements for your space"
    },
    {
      icon: Users,
      title: "Expert Consultation",
      description: "Our design professionals will contact you via WhatsApp to discuss your project in detail"
    },
    {
      icon: Palette,
      title: "Custom Design",
      description: "Receive personalized furniture recommendations and design solutions tailored to your needs"
    },
    {
      icon: Clock,
      title: "Quick Response",
      description: "Get a response within 24 hours with detailed recommendations and next steps"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-6 bg-muted/30 border-b">
        <div className="container mx-auto px-4 lg:px-8">
          <Link href="/">
            <Button variant="ghost" data-testid="button-back-home">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </section>

      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-b from-muted/20 to-background">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Professional Design Consultation
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Transform your space with expert guidance from our experienced interior design team. 
            Get personalized recommendations that perfectly match your style and budget.
          </p>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">
              Our simple 4-step process to create your dream space
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div key={index} className="text-center" data-testid={`step-${index + 1}`}>
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-ring/10 rounded-full mb-4">
                    <IconComponent className="h-8 w-8 text-ring" />
                  </div>
                  <div className="mb-2">
                    <span className="text-sm font-semibold text-ring">STEP {index + 1}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Consultation Form */}
          <div className="max-w-4xl mx-auto">
            <ConsultationForm />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="font-serif text-3xl font-bold mb-4">Why Choose Our Consultation?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <h3 className="font-semibold text-lg mb-2">Expert Designers</h3>
              <p className="text-muted-foreground">
                Work with experienced interior designers who understand Lebanese homes and international trends
              </p>
            </div>
            <div className="text-center p-6">
              <h3 className="font-semibold text-lg mb-2">Personalized Solutions</h3>
              <p className="text-muted-foreground">
                Get custom recommendations based on your specific space, style, and budget requirements
              </p>
            </div>
            <div className="text-center p-6">
              <h3 className="font-semibold text-lg mb-2">No Obligation</h3>
              <p className="text-muted-foreground">
                Our consultation is completely free with no pressure to purchase. Get expert advice first
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}