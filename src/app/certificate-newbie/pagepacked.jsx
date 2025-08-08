"use client"


import Head from 'next/head';
import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';

export default function CertificateDemo() {
  const [demoName, setDemoName] = useState('Alexandra O. Smith');
  const certificateRef = useRef(null);

  const handleDownload = async () => {
    if (!certificateRef.current) return;
    
    // Create a fixed-size clone for consistent rendering
    const clone = certificateRef.current.cloneNode(true) ;
    clone.style.width = '800px'; // Fixed width matching original certificate
    clone.style.height = 'auto'; // Maintain aspect ratio
    clone.style.position = 'fixed';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      logging: false,
      width: 800, // Fixed dimensions
      height: 600, // 4:3 ratio (800x600)
      windowWidth: 800,
      windowHeight: 600
    });

    document.body.removeChild(clone);

    const link = document.createElement('a');
    link.download = `Certificate-${demoName.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  return (
    <>
      <Head>
        <title>Certificate Preview</title>
      </Head>

      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4 gap-8">
        {/* Name input */}
        <input
          type="text"
          value={demoName}
          onChange={(e) => setDemoName(e.target.value)}
          className="w-full max-w-md p-3 border rounded-lg text-center text-lg"
        />

        {/* Certificate container - fixed aspect ratio */}
        <div 
          ref={certificateRef} 
          className="relative w-full max-w-4xl aspect-[4/3]"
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
              font-serif text-3xl font-semibold text-gray-800
              inline-block max-w-[80%] mx-auto
            ">
              {demoName}
            </span>
          </div>
        </div>

        <button
          onClick={handleDownload}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Download Certificate
        </button>
      </main>
    </>
  );
}