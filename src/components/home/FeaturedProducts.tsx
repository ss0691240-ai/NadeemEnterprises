import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Star, Zap, Shield, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/products/ProductCard";
import { Product } from "@/types/product";
import { getProducts } from "@/lib/firestore";
import { cn } from "@/lib/utils";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const prods = await getProducts();
      setProducts(prods);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);

  if (loading) {
    return (
      <section className="py-24 bg-gradient-to-b from-background via-background/95 to-background/90">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-12">
            <div className="space-y-4">
              <div className="h-6 w-48 bg-secondary/20 rounded-lg"></div>
              <div className="h-12 w-96 bg-secondary/20 rounded-lg"></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="h-64 bg-secondary/10 rounded-2xl"></div>
                  <div className="h-4 bg-secondary/10 rounded-lg w-3/4"></div>
                  <div className="h-4 bg-secondary/10 rounded-lg w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background/90" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-64 bg-primary/5 blur-3xl rounded-full" />
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-6 py-2 rounded-full mb-6 animate-fade-in">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-primary tracking-wider uppercase">
              Premium Selection
            </span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="text-left">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                  Featured
                </span>
                <span className="text-foreground"> Collection</span>
              </h2>
              <p className="text-lg text-foreground/70 max-w-2xl">
                Handpicked selections of our finest products, curated for exceptional quality and timeless design
              </p>
            </div>
            
            <Link to="/shop">
              <Button 
                size="lg" 
                className="group px-8 py-6 rounded-full font-semibold bg-primary hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                View All Products
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {featuredProducts.map((product, index) => (
            <div
              key={product.id}
              className={cn(
                "transform transition-all duration-500 hover:-translate-y-2",
                "animate-slide-up opacity-0"
              )}
              style={{ 
                animationDelay: `${index * 0.1}s`,
                animationFillMode: 'forwards'
              }}
            >
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <ProductCard product={product} />
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-20 pt-12 border-t border-primary/10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-primary/5">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Star className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">Premium Quality</p>
                <p className="text-sm text-foreground/60">Handpicked Products</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-primary/5">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">Secure Shopping</p>
                <p className="text-sm text-foreground/60">100% Safe & Secure</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-primary/5">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">Fast Delivery</p>
                <p className="text-sm text-foreground/60">Same Day Shipping</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-primary/5">
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">Best Sellers</p>
                <p className="text-sm text-foreground/60">Top Rated Products</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;