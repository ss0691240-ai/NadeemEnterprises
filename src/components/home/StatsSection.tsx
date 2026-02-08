// components/home/StatsSection.jsx
const StatsSection = () => {
  const stats = [
    { label: "Happy Customers", value: "100000+" },
    { label: "Products Sold", value: "500000+" },
    // { label: "Cities Delivered", value: "200+" },
    { label: "Years Experience", value: "30+" },
  ];
  
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default StatsSection;