"use client";

import { useState, useEffect } from "react";

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

export default function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const [loaded, setLoaded] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.95)" }}
      onClick={onClose}
    >
      {/* Top Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 px-4 py-2 rounded-full flex items-center gap-2 z-10 transition-colors"
        style={{ background: "rgba(255,255,255,0.15)", color: "white" }}
      >
        <span className="text-sm font-medium">Close</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Loading spinner */}
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full spinner" />
        </div>
      )}

      {/* Image container */}
      <div className="relative w-full max-w-4xl max-h-[80vh] flex flex-col items-center justify-center">
        <img
          src={src}
          alt={alt}
          className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
          style={{
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
          onLoad={() => setLoaded(true)}
          onClick={(e) => e.stopPropagation()}
        />
        
        {/* Bottom Close Button (Mobile friendly) */}
        {loaded && (
           <button
             onClick={onClose}
             className="mt-6 px-8 py-3 rounded-xl font-semibold text-white transition-colors"
             style={{ background: "rgba(255, 255, 255, 0.1)", border: "1px solid rgba(255,255,255,0.2)" }}
           >
             Close Image
           </button>
        )}
      </div>
    </div>
  );
}
