// components/home/AboutSection.tsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  CheckCircle, 
  Award, 
  Users, 
  Globe, 
  Target, 
  Heart,
  ArrowRight,
  Star,
  Shield,
  Truck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAboutData } from "@/lib/about";
import { AboutData } from "@/types/about";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

// Icon mapping
const iconMap: Record<string, React.ReactNode> = {
  Users: <Users className="h-5 w-5" />,
  Globe: <Globe className="h-5 w-5" />,
  Award: <Award className="h-5 w-5" />,
  Target: <Target className="h-5 w-5" />,
  Heart: <Heart className="h-5 w-5" />,
  Star: <Star className="h-5 w-5" />,
  Shield: <Shield className="h-5 w-5" />,
  Truck: <Truck className="h-5 w-5" />,
};

const AboutSection = () => {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const data = await getAboutData();
      setAboutData(data);
    } catch (error) {
      console.error("Error fetching about data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-12">
            {/* Loading skeleton */}
            <div className="text-center space-y-4">
              <div className="h-6 w-48 bg-secondary/20 rounded-lg mx-auto"></div>
              <div className="h-12 w-96 bg-secondary/20 rounded-lg mx-auto"></div>
              <div className="h-4 w-2/3 bg-secondary/10 rounded mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!aboutData || !aboutData.isActive) {
    return null; // Don't render if no data or inactive
  }

  return (
    <>  <Header />
    <section className="py-24 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background/90" />
      <div className="absolute -top-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-6 py-2 rounded-full mb-6">
            <Heart className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-primary tracking-wider uppercase">
              {aboutData.title || "Our Story"}
            </span>
          </div>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              {aboutData.subtitle?.split(' ')[0] || "Crafting"}
            </span>
            <span className="text-foreground"> {aboutData.subtitle?.split(' ').slice(1).join(' ') || "Excellence Since 2018"}</span>
          </h2>
          
          <p className="text-lg text-foreground/70 max-w-3xl mx-auto">
            {aboutData.description}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          {/* Left Column - Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={aboutData.mainImage || "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=800&fit=crop"} 
                alt="Our Team"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              
              {/* Floating Stats */}
              <div className="absolute top-8 left-8 bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg">
                <div className="text-3xl font-bold text-primary">5+</div>
                <div className="text-sm text-foreground/70">Years Experience</div>
              </div>
              
              <div className="absolute bottom-8 right-8 bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg">
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-foreground/70">Satisfaction Rate</div>
              </div>
            </div>
          </div>

          {/* Right Column - Content */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">{aboutData.missionTitle || "Our Mission"}</h3>
              <p className="text-foreground/70 mb-4">
                {aboutData.missionDescription}
              </p>
              <div className="space-y-3">
                {aboutData.missionPoints?.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-foreground/80">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-6">
              {aboutData.featuredStats?.map((stat, index) => (
                <div 
                  key={index}
                  className="p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-primary/10 hover:bg-white/80 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {iconMap[stat.icon] || <Users className="h-5 w-5 text-primary" />}
                    </div>
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                  </div>
                  <div className="text-sm text-foreground/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="mb-20">
          <h3 className="text-3xl font-bold text-center mb-12">Our Core Values</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {aboutData.coreValues?.map((value, index) => (
              <div 
                key={index}
                className={cn(
                  "p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-primary/10",
                  "hover:bg-white/80 hover:-translate-y-2 transition-all duration-300"
                )}
              >
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  {iconMap[value.icon] || <Heart className="h-8 w-8 text-primary" />}
                </div>
                <h4 className="text-xl font-bold mb-3">{value.title}</h4>
                <p className="text-foreground/70">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-16">
            
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {aboutData.teamMembers?.map((member, index) => (
              <div 
                key={index}
                className="group text-center"
              >
                <div className="relative mb-4 overflow-hidden rounded-2xl">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <h4 className="font-bold text-lg mb-1">{member.name}</h4>
                <p className="text-primary font-medium mb-2">{member.role}</p>
                <p className="text-sm text-foreground/70">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-primary/5 via-white/50 to-secondary/5 backdrop-blur-sm rounded-3xl border border-primary/10 p-12 text-center">
          <h3 className="text-3xl font-bold mb-4">{aboutData.ctaTitle || "Ready to Experience Excellence?"}</h3>
          <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
            {aboutData.ctaDescription}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/shop">
              <Button size="lg" className="px-8 py-6 text-base font-semibold">
                Start Shopping
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="px-8 py-6 text-base font-semibold">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
    <Footer/>
    </>
  );
};

export default AboutSection;