import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Pause,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBanners, Banner } from "@/lib/firestore";
import { cn } from "@/lib/utils";

const HeroSection = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const data = await getBanners();
        setBanners(data.sort((a, b) => a.order - b.order));
      } catch (err) {
        console.error("Error fetching banners:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying && banners.length > 1) {
      autoPlayRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
      }, 5000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlaying, banners.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    setIsAutoPlaying(false);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
    setIsAutoPlaying(false);
  };

  if (loading) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/10">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-64 bg-secondary/20 rounded-lg"></div>
          <div className="h-4 w-32 bg-secondary/10 rounded"></div>
        </div>
      </section>
    );
  }

  if (banners.length === 0) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="text-center">
          <Sparkles className="h-12 w-12 mx-auto text-primary/30 mb-4" />
          <h2 className="text-2xl font-semibold text-foreground/60">No banners available</h2>
        </div>
      </section>
    );
  }

  const banner = banners[currentIndex];

  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* Background Image with Parallax Effect */}
      <div className="absolute inset-0">
        <img
          src={banner.imageUrl}
          alt={banner.title}
          className="w-full h-full object-cover scale-105 transition-transform duration-700 ease-out"
          loading="eager"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-background/47 via-background/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/55 via-transparent to-background/30" />
      </div>

      {/* Floating Particles Effect */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>

      {/* Navigation Controls */}
      {banners.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-background/20 backdrop-blur-sm border border-primary/20 hover:bg-background/30 transition-all group"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-background/20 backdrop-blur-sm border border-primary/20 hover:bg-background/30 transition-all group"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
          </button>
        </>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 relative z-10 h-screen flex items-center">
        <div className="max-w-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 mb-6 animate-fade-in">
            <Sparkles className="h-3 w-3 text-primary animate-pulse" />
            <span className="text-xs font-semibold text-primary tracking-widest uppercase">
              {banner.title}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight mb-6">
            <span className="">
              {banner.description.split(' ').slice(0, 2).join(' ')}
            </span>
            <br />
            <span className="text-foreground animate-slide-up">
              {banner.description.split(' ').slice(2).join(' ')}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-foreground/70 mb-8 max-w-xl animate-slide-up" style={{ animationDelay: "0.1s" }}>
            Discover premium quality products that elevate your lifestyle. Limited time offer available.
          </p>

          {/* CTA Buttons */}
          {banner.link && (
            <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to={banner.link}>
                <Button size="lg" className="group px-8 py-6 text-base font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300">
                  Explore Collection
                  <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg"
                className="px-8 py-6 text-base font-semibold rounded-full border-2 hover:border-primary/50 transition-all"
              >
                Learn More
              </Button>
            </div>
          )}

          {/* Features List */}
        
        </div>
      </div>

      {/* Slide Indicators */}
      {banners.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
          {/* Slide Dots */}
          <div className="flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  index === currentIndex 
                    ? "w-8 bg-primary" 
                    : "w-2 bg-primary/30 hover:bg-primary/50"
                )}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Auto-play Toggle */}
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="p-2 rounded-full bg-background/20 backdrop-blur-sm border border-primary/20 hover:bg-background/30 transition-all"
            aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
          >
            {isAutoPlaying ? (
              <Pause className="h-4 w-4 text-primary" />
            ) : (
              <Play className="h-4 w-4 text-primary" />
            )}
          </button>
        </div>
      )}

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 z-20 hidden lg:flex flex-col items-center gap-2 animate-bounce-slow">
        <span className="text-xs text-primary/60 tracking-widest rotate-90">SCROLL</span>
        <div className="w-px h-12 bg-gradient-to-b from-primary to-transparent" />
      </div>

      {/* Add these animations to your global CSS */}
      <style>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% auto;
          animation: gradient 3s ease infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;