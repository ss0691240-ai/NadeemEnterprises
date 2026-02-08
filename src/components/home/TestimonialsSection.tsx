// components/home/TestimonialsSection.jsx
const TestimonialsSection = () => {
  const testimonials = [
    { id: 1, name: "Rahul Sharma", review: "Best products and excellent service!", rating: 5 },
    { id: 2, name: "Priya Singh", review: "Quality is amazing. Will shop again!", rating: 4 },
    { id: 3, name: "Amit Patel", review: "Fast delivery and good packaging.", rating: 5 },
  ];
  
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">Customer Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-white p-6 rounded-lg shadow-lg">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`text-yellow-400 ${i < testimonial.rating ? 'opacity-100' : 'opacity-30'}`}>★</span>
                ))}
              </div>
              <p className="text-gray-600 mb-4">"{testimonial.review}"</p>
              <p className="font-semibold">- {testimonial.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;