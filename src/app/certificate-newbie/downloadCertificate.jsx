"use client"

import html2canvas from 'html2canvas';

export function CertificateDownload({ targetRef, fileName }) {
  const handleDownload = async () => {
    if (!targetRef.current) return;
    
    // Create a fixed-size clone for consistent rendering
    const clone = targetRef.current.cloneNode(true);
    clone.style.width = '800px';
    clone.style.height = 'auto';
    clone.style.position = 'fixed';
    clone.style.top = '-9999px';
    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      logging: false,
      width: 800,
      height: 600,
      windowWidth: 800,
      windowHeight: 600
    });

    document.body.removeChild(clone);

    const link = document.createElement('a');
    link.download = `Certificate-${fileName.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  return (
    <button
      onClick={handleDownload}
      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
    >
      Download Certificate
    </button>
  );
}
