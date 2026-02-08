import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles, ChevronRight, Tag, ShoppingBag, Watch, Home, Phone, Gamepad2 } from "lucide-react";
import { Category } from "@/types/product";
import { getCategories } from "@/lib/firestore";
import { cn } from "@/lib/utils";

const CategoriesSection = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      const cats = await getCategories();
      setCategories(cats);
      setLoading(false);
    };
    fetchCategories();
  }, []);

  // Category icons mapping
  const categoryIcons: Record<string, React.ReactNode> = {
    electronics: <Phone className="h-8 w-8" />,
    clothing: <ShoppingBag className="h-8 w-8" />,
    home: <Home className="h-8 w-8" />,
    accessories: <Watch className="h-8 w-8" />,
    gaming: <Gamepad2 className="h-8 w-8" />,
    // Add more as needed
  };

  if (loading) {
    return (
      <section className="py-24 bg-gradient-to-b from-background to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-12">
            <div className="text-center space-y-4">
              <div className="h-6 w-48 bg-secondary/20 rounded-lg mx-auto"></div>
              <div className="h-12 w-96 bg-secondary/20 rounded-lg mx-auto"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-secondary/10 rounded-2xl"></div>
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
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-6 py-2 rounded-full mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-primary tracking-wider uppercase">
              Browse Collections
            </span>
          </div>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              Shop by
            </span>
            <span className="text-foreground"> Category</span>
          </h2>
          
          <p className="text-lg text-foreground/70 max-w-2xl mx-auto mb-8">
            Discover our curated collections, each designed to bring you the finest products in their category
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {categories.map((category, index) => {
            const icon = categoryIcons[category.id] || <Tag className="h-8 w-8" />;
            
            return (
              <Link
                key={category.id}
                to={`/shop?category=${category.id}`}
                className={cn(
                  "group relative overflow-hidden rounded-2xl transition-all duration-500",
                  "hover:-translate-y-2 hover:shadow-2xl",
                  "animate-slide-up opacity-0"
                )}
                style={{ 
                  animationDelay: `${index * 0.1}s`,
                  animationFillMode: 'forwards'
                }}
                onMouseEnter={() => setHoveredCategory(category.id)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                {/* Card Container */}
                <div className="relative h-full min-h-[280px] bg-gradient-to-br from-white to-gray-50 border border-gray-100 overflow-hidden">
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  
                  {/* Content */}
                  <div className="relative h-full p-6 flex flex-col justify-between z-10">
                    {/* Top Section */}
                    <div className="flex items-start justify-between">
                      <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                        <div className="text-white">
                          {icon}
                        </div>
                      </div>
                      
                      {/* Product Count Badge */}
                      <div className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                        {category.productCount || 0}+ Products
                      </div>
                    </div>
                    
                    {/* Bottom Section */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-2xl font-bold text-white">
                          {category.name}
                        </h3>
                        <ArrowUpRight className="h-5 w-5 text-white opacity-0 transform translate-x-2 -translate-y-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
                      </div>
                      
                      <p className="text-white/80 text-sm mb-4 line-clamp-2">
                        {category.description}
                      </p>
                      
                      <div className="flex items-center text-white/90 text-sm font-medium">
                        <span className="flex-1">Explore Now</span>
                        <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Hover Glow Effect */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 blur transition duration-500 group-hover:duration-200" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Stats Bar */}
       
        {/* CTA */}
        <div className="mt-12 text-center">
          <Link 
            to="/categories" 
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            View All Categories
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;