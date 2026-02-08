// components/home/BrandsSection.jsx
const BrandsSection = () => {
  const brands = [
    { id: 1, name: "Brand 1", logo: "/brand1.svg" },
    { id: 2, name: "Brand 2", logo: "/brand2.svg" },
    { id: 3, name: "Brand 3", logo: "/brand3.svg" },
    { id: 4, name: "Brand 4", logo: "/brand4.svg" },
    { id: 5, name: "Brand 5", logo: "/brand5.svg" },
  ];
  
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">Trusted by Top Brands</h2>
        <div className="flex flex-wrap justify-center items-center gap-12">
          {brands.map((brand) => (
            <div key={brand.id} className="w-32 h-16 bg-gray-100 flex items-center justify-center rounded-lg">
              {/* Replace with actual brand logos */}
              <span className="text-gray-700 font-semibold">{brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandsSection;