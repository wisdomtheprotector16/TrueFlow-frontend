import SectionTitle from "../Common/SectionTitle";
import SingleTestimonial from "./SingleTestimonial";

const testimonialData = [
  {
    id: 1,
    name: "Sarah Johnson",
    designation: "Patient",
    content:
      "Iskin's AI recommendations helped me understand my skin condition better. The doctor consultation was thorough and the follow-up care via WhatsApp was incredibly convenient.",
    image: "/images/testimonials/auth-01.png",
    star: 5,
  },
  {
    id: 2,
    name: "Dr. Michael Chen",
    designation: "Dermatologist",
    content:
      "The AI pre-analysis saves me significant time during consultations. I can focus on providing quality care while the platform handles case management efficiently.",
    image: "/images/testimonials/auth-02.png",
    star: 5,
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    designation: "Patient",
    content:
      "Being able to track my skin health progress and receive personalized recommendations that update with every login has transformed my skincare routine completely.",
    image: "/images/testimonials/auth-03.png",
    star: 5,
  },
];

const Testimonials = () => {
  return (
    <section className="bg-gray-light py-16 dark:bg-bg-color-dark md:py-20 lg:py-28">
      <div className="container">
        <SectionTitle
          title="What Our Community Says"
          paragraph="Join thousands of patients and medical professionals who trust Iskin for comprehensive dermatology care and AI-powered skin health management."
          center
        />

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {testimonialData.map((testimonial) => (
            <SingleTestimonial key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;