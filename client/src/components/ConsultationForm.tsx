import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, CheckCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ConsultationFormData {
  name: string;
  budget: string;
  preferences: string;
  phone: string;
  fabricType: string;
  fabricColor: string;
}

type FormStep = 'basic' | 'fabric' | 'details';

export default function ConsultationForm() {
  const [currentStep, setCurrentStep] = useState<FormStep>('basic');
  const [formData, setFormData] = useState<ConsultationFormData>({
    name: "",
    budget: "",
    preferences: "",
    phone: "",
    fabricType: "",
    fabricColor: "",
  });

  const { toast } = useToast();

  const fabricTypes = [
    { value: "cotton", label: "القطن" },
    { value: "linen", label: "الكتان" },
    { value: "silk", label: "الحرير" },
    { value: "wool", label: "الصوف" },
    { value: "polyester", label: "البوليستر" },
    { value: "velvet", label: "المخمل" },
    { value: "chiffon", label: "الشيفون" },
    { value: "lace", label: "الدانتيل" },
    { value: "crepe", label: "الكريب" },
    { value: "satin", label: "الساتان" },
    { value: "bamboo", label: "بامبو" },
    { value: "hemp", label: "القنب" },
    { value: "jute", label: "الجوت" },
    { value: "rayon", label: "الرايون" },
    { value: "jacquard", label: "الجاكار" },
    { value: "organza", label: "الاورجانزا" },
    { value: "jersey", label: "الجيرسي" },
    { value: "felt", label: "الجوخ" },
    { value: "fiber", label: "الفيبر" },
    { value: "spandex", label: "السِبانداكس (ليكرا)" },
  ];

  const fabricColors = [
    { value: "white", label: "أبيض" },
    { value: "black", label: "أسود" },
    { value: "red", label: "أحمر" },
    { value: "blue", label: "أزرق" },
    { value: "green", label: "أخضر" },
    { value: "yellow", label: "أصفر" },
    { value: "brown", label: "بني" },
    { value: "gray", label: "رمادي" },
    { value: "pink", label: "وردي" },
    { value: "purple", label: "بنفسجي" },
    { value: "orange", label: "برتقالي" },
    { value: "navy", label: "كحلي" },
    { value: "beige", label: "بيج" },
    { value: "cream", label: "كريمي" },
    { value: "gold", label: "ذهبي" },
    { value: "silver", label: "فضي" },
    { value: "burgundy", label: "خمري" },
    { value: "teal", label: "أزرق مخضر" },
    { value: "ivory", label: "عاجي" },
    { value: "charcoal", label: "فحمي" },
  ];

  const submitConsultation = useMutation({
    mutationFn: async (data: ConsultationFormData) => {
      // Instead of submitting to API, we'll open WhatsApp directly
      return Promise.resolve(data);
    },
    onSuccess: (data) => {
      // Find the labels for the selected options
      const budgetLabel = budgetOptions.find(b => b.value === data.budget)?.label || data.budget;
      const fabricTypeLabel = fabricTypes.find(f => f.value === data.fabricType)?.label || data.fabricType;
      const fabricColorLabel = fabricColors.find(c => c.value === data.fabricColor)?.label || data.fabricColor;

      // Create formatted WhatsApp message
      const message = `Hello! I would like to book a consultation for interior design.

*Contact Details:*
• Name: ${data.name}
• Phone: ${data.phone}

*Project Details:*
• Budget Range: ${budgetLabel}
• Fabric Type: ${fabricTypeLabel}
• Fabric Color: ${fabricColorLabel}

*Additional Preferences:*
${data.preferences || 'No additional preferences specified'}

Please confirm availability for a consultation. Thank you!`;

      // Generate WhatsApp URL - use the same number as cart
      const whatsappUrl = `https://wa.me/96176866135?text=${encodeURIComponent(message)}`;

      console.log("Opening WhatsApp URL for consultation:", whatsappUrl);

      // Open WhatsApp and reset form
      try {
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        
        // Reset form after opening WhatsApp
        setFormData({
          name: "",
          budget: "",
          preferences: "",
          phone: "",
          fabricType: "",
          fabricColor: "",
        });
        setCurrentStep('basic');
        
        toast({
          title: "Opening WhatsApp",
          description: "You'll be redirected to WhatsApp to complete your consultation request.",
        });
      } catch (error) {
        console.error("Error opening WhatsApp:", error);
        // Fallback: try direct navigation
        window.location.href = whatsappUrl;
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to open WhatsApp. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting consultation form:", formData);
    submitConsultation.mutate(formData);
  };

  const handleInputChange = (field: keyof ConsultationFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (currentStep === 'basic') {
      setCurrentStep('fabric');
    } else if (currentStep === 'fabric') {
      setCurrentStep('details');
    }
  };

  const handlePrevStep = () => {
    if (currentStep === 'fabric') {
      setCurrentStep('basic');
    } else if (currentStep === 'details') {
      setCurrentStep('fabric');
    }
  };

  const budgetOptions = [
    { value: "under-1000", label: "Under $1,000" },
    { value: "1000-5000", label: "$1,000 - $5,000" },
    { value: "5000-10000", label: "$5,000 - $10,000" },
    { value: "10000-20000", label: "$10,000 - $20,000" },
    { value: "over-20000", label: "Over $20,000" },
  ];

  const canProceedFromBasic = formData.name && formData.phone && formData.budget;
  const canProceedFromFabric = formData.fabricType && formData.fabricColor;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="font-serif text-2xl text-center">
          Book Your Consultation
        </CardTitle>
        <p className="text-muted-foreground text-center">
          Let our design experts help you create your perfect space
        </p>

        {/* Step Indicator */}
        <div className="flex justify-center mt-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${currentStep === 'basic' ? 'bg-ring' : 'bg-muted'}`} />
            <div className={`w-3 h-3 rounded-full ${currentStep === 'fabric' ? 'bg-ring' : 'bg-muted'}`} />
            <div className={`w-3 h-3 rounded-full ${currentStep === 'details' ? 'bg-ring' : 'bg-muted'}`} />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information Step */}
          {currentStep === 'basic' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter your full name"
                  required
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter your phone number"
                  required
                  data-testid="input-phone"
                />
              </div>

              <div className="space-y-4">
                <Label>Budget Range *</Label>
                <RadioGroup
                  value={formData.budget}
                  onValueChange={(value) => handleInputChange("budget", value)}
                  className="space-y-3"
                  data-testid="radio-budget"
                >
                  {budgetOptions.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        data-testid={`radio-budget-${option.value}`}
                      />
                      <Label htmlFor={option.value} className="cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <Button
                type="button"
                onClick={handleNextStep}
                disabled={!canProceedFromBasic}
                className="w-full"
                data-testid="button-next-basic"
              >
                Next: Choose قماش
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          )}

          {/* Fabric Selection Step */}
          {currentStep === 'fabric' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="fabricType">نوع القماش (Fabric Type) *</Label>
                <Select
                  value={formData.fabricType}
                  onValueChange={(value) => handleInputChange("fabricType", value)}
                >
                  <SelectTrigger data-testid="select-fabric-type">
                    <SelectValue placeholder="اختر نوع القماش" />
                  </SelectTrigger>
                  <SelectContent>
                    {fabricTypes.map((fabric) => (
                      <SelectItem key={fabric.value} value={fabric.value}>
                        {fabric.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fabricColor">لون القماش (Fabric Color) *</Label>
                <Select
                  value={formData.fabricColor}
                  onValueChange={(value) => handleInputChange("fabricColor", value)}
                >
                  <SelectTrigger data-testid="select-fabric-color">
                    <SelectValue placeholder="اختر لون القماش" />
                  </SelectTrigger>
                  <SelectContent>
                    {fabricColors.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        {color.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevStep}
                  className="flex-1"
                  data-testid="button-prev-fabric"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={handleNextStep}
                  disabled={!canProceedFromFabric}
                  className="flex-1"
                  data-testid="button-next-fabric"
                >
                  Next: Details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {/* Details Step */}
          {currentStep === 'details' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="preferences">Design Preferences & Requirements</Label>
                <Textarea
                  id="preferences"
                  value={formData.preferences}
                  onChange={(e) => handleInputChange("preferences", e.target.value)}
                  placeholder="Tell us about your style preferences, room dimensions, specific requirements, or any questions you have..."
                  rows={4}
                  data-testid="textarea-preferences"
                />
              </div>

              {/* Summary */}
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <h4 className="font-semibold">Summary:</h4>
                <p><strong>Name:</strong> {formData.name}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
                <p><strong>Budget:</strong> {budgetOptions.find(b => b.value === formData.budget)?.label}</p>
                <p><strong>قماش:</strong> {fabricTypes.find(f => f.value === formData.fabricType)?.label}</p>
                <p><strong>اللون:</strong> {fabricColors.find(c => c.value === formData.fabricColor)?.label}</p>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevStep}
                  className="flex-1"
                  data-testid="button-prev-details"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={submitConsultation.isPending}
                  data-testid="button-submit-consultation"
                >
                  {submitConsultation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Request Consultation
                    </>
                  )}
                </Button>
              </div>
            </>
          )}

          {currentStep === 'details' && (
            <div className="text-center text-sm text-muted-foreground">
              <CheckCircle className="inline h-4 w-4 mr-1 text-green-600" />
              Free consultation • No obligation • Expert design advice
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}