import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Logo from '@/assets/96615d9d-fbc8-4af1-9693-442a1a9c79de-removebg-preview.png'
const Footer = () => {
  const footerLinks = {
    shop: [
      { name: "All Products", href: "/shop" },
      { name: "New Arrivals", href: "/shop?filter=new" },
      { name: "Sale", href: "/shop?filter=sale" },
      { name: "Gift Cards", href: "/" },
    ],
    support: [
      { name: "Contact Us", href: "/contact" },
      { name: "FAQs", href: "/" },
      { name: "Shipping", href: "/" },
      { name: "Returns", href: "/" },
    ],
    company: [
      { name: "About Us", href: "/about" },
      { name: "Blog", href: "/" },
      { name: "Careers", href: "/" },
      { name: "Press", href: "/" },
    ],
  };

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            {/* <Link to="/" className="inline-block mb-4">
              <span className="text-3xl font-display font-bold text-gradient-gold">
                ONYX
              </span>
            </Link> */}
             <Link to="/" className="flex items-center gap-2">
  <img
    src={Logo}
    alt="Logo"
    className="w-20 sm:w-24 md:w-28 lg:w-32 xl:w-36 h-24 object-contain"
  />
</Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Crafting timeless luxury accessories for the modern connoisseur. 
              Each piece tells a story of exceptional craftsmanship.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" size="icon">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Facebook className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-16 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h4 className="font-display font-semibold mb-2">Join our newsletter</h4>
              <p className="text-sm text-muted-foreground">
                Get exclusive offers and early access to new collections.
              </p>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-secondary border-border w-full md:w-64"
              />
              <Button variant="gold">
                <Mail className="h-4 w-4 mr-2" />
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Onyx Products. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
