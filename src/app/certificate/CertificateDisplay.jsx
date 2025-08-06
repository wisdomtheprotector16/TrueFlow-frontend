export function CertificateDisplay({ name, className = "", ref }) {
  return (
    <div 
      ref={ref} 
      className={`relative w-full max-w-4xl aspect-[4/3] ${className}`}
    >
      <img
        src="/certificate.jpg"
        alt="Certificate"
        className="absolute w-full h-full object-cover rounded shadow-lg"
      />

      {/* Name positioned at exactly 45% from top */}
      <div 
        className="absolute top-[45%] left-0 w-full text-center"
        style={{
          transform: 'translateY(-50%)'
        }}
      >
        <span className="
          font-serif font-semibold text-gray-800
          text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl
          inline-block max-w-[80%] mx-auto
        ">
          {name}
        </span>
      </div>
    </div>
  );
}