import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

const PromoBanner = () => {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "promoBanner"), (snap) => {
      if (snap.exists()) setBanner(snap.data());
    });

    return () => unsub();
  }, []);

  if (!banner || banner.active !== true) return null;

  return (
    <section className="py-24 bg-gradient-hero relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-primary blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">

          <p className="text-primary font-medium tracking-widest text-sm mb-4">
            {banner.subtitle}
          </p>

          <h2 className="text-4xl md:text-6xl font-display font-bold mb-6">
            {banner.title.split(" ").slice(0, 2).join(" ")}{" "}
            <span className="text-gradient-gold">
              {banner.title.split(" ").slice(2).join(" ")}
            </span>
          </h2>

          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            {banner.description}
          </p>

          <Link to={banner.buttonLink}>
            <Button variant="hero">
              {banner.buttonText}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>

        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
