'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Laptop, Smartphone } from 'lucide-react';

const SLIDES = [
  {
    src: '/desktop_preview.png',
    alt: 'Desktop App Interface',
    title: 'Windows desktop App',
    description: 'FaceID unlock and system-wide autofill.',
    icon: Smartphone,
    iconColor: 'text-blue-500',
  },
  {
    src: '/extension.png',
    alt: 'Browser Extension Interface',
    title: 'Browser Extension',
    description: 'Instant access in Chrome, Firefox, and Edge.',
    icon: Laptop,
    iconColor: 'text-purple-500',
  },
  {
    src: '/extention2.png',
    alt: 'Browser Extension — Vault View',
    title: 'Browser Extension',
    description: 'Quick access to your vault from any tab.',
    icon: Laptop,
    iconColor: 'text-purple-500',
  },
];

const AUTOPLAY_MS = 5000;

export default function PreviewSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, []);

  const go = (delta: number) => {
    setIndex((i) => (i + delta + SLIDES.length) % SLIDES.length);
  };

  const slide = SLIDES[index];
  const Icon = slide.icon;

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto">
      <div className="relative w-full min-h-[320px] md:min-h-[400px] rounded-[2.5rem] border border-gray-200 shadow-xl shadow-slate-200 overflow-hidden bg-slate-100">
        {/* Slides - each image fits within the container */}
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            className={`absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-500 ${
              i === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <div className="relative w-full h-full min-h-[280px] md:min-h-[360px]">
              <Image
                src={s.src}
                alt={s.alt}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 896px"
              />
            </div>
          </div>
        ))}

        {/* Prev / Next */}
        <button
          type="button"
          onClick={() => go(-1)}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-gray-200 shadow-lg flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all"
          aria-label="Previous slide"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-gray-200 shadow-lg flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all"
          aria-label="Next slide"
        >
          <ChevronRight size={22} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === index
                  ? 'bg-slate-700 scale-125'
                  : 'bg-slate-400 hover:bg-slate-500'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Caption for current slide */}
      <div className="text-center mt-8">
        <h3 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Icon size={24} className={slide.iconColor} /> {slide.title}
        </h3>
        <p className="text-slate-600 mt-2 font-medium">{slide.description}</p>
      </div>
    </div>
  );
}
