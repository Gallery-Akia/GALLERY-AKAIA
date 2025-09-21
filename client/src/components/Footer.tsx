import { Button } from "@/components/ui/button";
import { Instagram, Facebook } from "lucide-react";
import { SiSnapchat, SiTiktok } from "react-icons/si";

export default function Footer() {
  const socialLinks = [
    {
      name: "Instagram",
      icon: Instagram,
      href: "https://www.instagram.com/gallery_asia_lebanon?utm_source=qr&igsh=b3h4azgycHBxcWk=",
      testId: "link-instagram"
    },
    {
      name: "Facebook", 
      icon: Facebook,
      href: "https://www.facebook.com/share/1Apekne1MX/",
      testId: "link-facebook"
    },
    {
      name: "Snapchat",
      icon: SiSnapchat,
      href: "https://snapchat.com/add/gallery_asia",
      testId: "link-snapchat"
    },
    {
      name: "TikTok",
      icon: SiTiktok,
      href: "https://www.tiktok.com/@gallery_asia_lebanon?_t=ZS-8zuXkOFnY4V&_r=1",
      testId: "link-tiktok"
    }
  ];

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold">Gallery Asia</h3>
            <p className="text-primary-foreground/80 leading-relaxed">
              Premium furniture and interior design solutions for your home. 
              Creating beautiful spaces that reflect your unique style.
            </p>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Get In Touch</h4>
            <div className="space-y-2 text-primary-foreground/80">
              <p>WhatsApp: +961 76 866 135</p>
              <p>Professional consultation available</p>
              <p>Custom design services</p>
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Follow Us</h4>
            <div className="flex space-x-3">
              {socialLinks.map((social) => {
                const IconComponent = social.icon;
                return (
                  <Button
                    key={social.name}
                    variant="ghost"
                    size="icon"
                    asChild
                    className="text-primary-foreground/80 hover:text-ring hover:bg-primary-foreground/10"
                    data-testid={social.testId}
                  >
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow us on ${social.name}`}
                    >
                      <IconComponent className="h-5 w-5" />
                    </a>
                  </Button>
                );
              })}
            </div>
            <p className="text-sm text-primary-foreground/60">
              Stay updated with our latest furniture collections and design inspiration.
            </p>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center">
          <p className="text-primary-foreground/60 text-sm">
            © 2024 Gallery Asia. All rights reserved. | Premium Furniture & Interior Design
          </p>
        </div>
      </div>
    </footer>
  );
}