import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MessageCircle, Phone } from "lucide-react";

const consultationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  budget: z.string().min(1, "Please select a budget range"),
  preferences: z.string().min(10, "Please tell us more about your preferences"),
});

type ConsultationFormData = z.infer<typeof consultationSchema>;

const budgetOptions = [
  { value: "1000-5000", label: "$1,000 - $5,000" },
  { value: "5000-15000", label: "$5,000 - $15,000" },
  { value: "15000-30000", label: "$15,000 - $30,000" },
  { value: "30000+", label: "$30,000+" },
  { value: "custom", label: "Custom Budget" },
];

export default function ConsultationForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      name: "",
      phone: "",
      budget: "",
      preferences: "",
    },
  });

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true);
    console.log("Consultation form submitted:", data);
    
    // Create WhatsApp message with proper formatting
    const message = `Hello! I'm interested in a furniture consultation.

*Name:* ${data.name}
*Phone:* ${data.phone}
*Budget:* ${data.budget}
*Preferences:* ${data.preferences}

Please contact me to schedule a consultation. Thank you!`;

    // Use wa.me format which works better across devices
    const whatsappUrl = `https://wa.me/96171294697?text=${encodeURIComponent(message)}`;
    
    console.log("Opening WhatsApp URL:", whatsappUrl);
    
    // Simulate form processing
    setTimeout(() => {
      try {
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        setIsSubmitting(false);
        form.reset();
      } catch (error) {
        console.error("Error opening WhatsApp:", error);
        // Fallback: try direct navigation
        window.location.href = whatsappUrl;
        setIsSubmitting(false);
        form.reset();
      }
    }, 1000);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-3xl text-foreground">
          Free Consultation
        </CardTitle>
        <p className="text-muted-foreground">
          Let our design experts help you create your perfect space
        </p>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your full name" 
                      {...field}
                      data-testid="input-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your phone number" 
                      {...field}
                      data-testid="input-phone"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="budget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Budget Range</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-1 gap-3"
                      data-testid="radio-budget"
                    >
                      {budgetOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <Label htmlFor={option.value} className="cursor-pointer">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="preferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Design Preferences & Requirements</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about your style preferences, room requirements, color preferences, and any specific needs..."
                      className="min-h-[120px]"
                      {...field}
                      data-testid="textarea-preferences"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              size="lg" 
              className="w-full"
              disabled={isSubmitting}
              data-testid="button-submit-consultation"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Send to WhatsApp
                </>
              )}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              <Phone className="inline h-4 w-4 mr-1" />
              You'll be redirected to WhatsApp to send your consultation request
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}