"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const banners = [
  { id: 1, src: '/banner1.png', alt: 'Patient Benefits' },
  { id: 2, src: '/banner2.png', alt: 'Doctor Benefits' },
  { id: 3, src: '/banner3.png', alt: 'Labs & Radiologies' },
];

export default function MobileHeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full aspect-[2/1] rounded-3xl overflow-hidden mt-4 bg-slate-50">
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={banners[currentIndex].src}
          alt={banners[currentIndex].alt}
          initial={{ opacity: 0.5, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0.5, x: -50 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-contain"
        />
      </AnimatePresence>

      {/* Dots Indicator */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-10">
        {banners.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            onClick={() => setCurrentIndex(idx)}
            className="p-2 flex items-center justify-center"
          >
            <span
              className={`h-2 rounded-full transition-all duration-300 ${
                currentIndex === idx ? 'w-6 bg-teal-600' : 'w-2 bg-slate-300/80'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
