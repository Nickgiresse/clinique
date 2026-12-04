"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface SlideItem {
  id: number;
  title: string;
  image: string;
}
const SLIDES: SlideItem[] = [
  {
    id: 0,
    title: "Minimalist Olive Headphones",
    image:
      "hero1.jpg",
  },
  {
    id: 1,
    title: "Neon Audio Silhouette",
    image:
      "hero2.jpg",
  },
  {
    id: 2,
    title: "Sand Textured USB-C Cable",
    image:
      "hero3.jpg",
  },
  {
    id: 3,
    title: "Studio Monitor Acoustic",
    image:
      "hero4.jpg",
  },
  {
    id: 4,
    title: "Modern Sound Architecture",
    image:
      "hero1.jpg",
  },
  {
    id: 5,
    title: "Warm Analog Synthesizer",
    image:
      "hero2.jpg",
  },
];

interface HeroShowcaseProps {
  /** Durée entre chaque défilement en millisecondes (par défaut : 3500ms) */
  autoPlayInterval?: number;
}

export default function HeroShowcase({
  autoPlayInterval = 3500,
}: HeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const prevIndex = (activeIndex - 1 + SLIDES.length) % SLIDES.length;
  const nextIndex = (activeIndex + 1) % SLIDES.length;

  // Défilement automatique du carrousel
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % SLIDES.length);
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [isPaused, autoPlayInterval, activeIndex]);

  return (
    <section className="w-full bg-white text-neutral-950 py-10 md:py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Bandeau supérieur des logos partenaires avec effet de fondu latéral */}
        {/* <div className="relative flex items-center justify-center mb-14 md:mb-20"> */}
          {/* <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10" /> */}
          {/* <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10" /> */}

          {/* <div className="flex items-center justify-between gap-10 md:gap-16 opacity-60 overflow-x-auto no-scrollbar py-2"> */}
            {/* Logo Watershed */}
            {/* <div className="flex items-center gap-2 text-neutral-400 font-medium text-lg shrink-0 select-none">
              <span>Watershed</span>
            </div> */}

            {/* Logo Perplexity */}
            {/* <div className="flex items-center gap-2 text-neutral-600 font-semibold text-lg shrink-0 select-none">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
              </svg>
              <span>perplexity</span>
            </div> */}

            {/* Logo Astro */}
            {/* <div className="flex items-center gap-2 text-neutral-700 font-bold text-lg shrink-0 select-none">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
              </svg>
              <span>astro</span>
            </div> */}

            {/* Logo ARC */}
            {/* <div className="flex items-center gap-2 text-neutral-600 font-medium tracking-widest text-base shrink-0 select-none">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 3L4 21h4l4-9 4 9h4L12 3z" />
              </svg>
              <span>ARC</span>
            </div> */}

            {/* Logo Descript */}
            {/* <div className="flex items-center gap-2 text-neutral-400 font-medium text-lg shrink-0 select-none">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 6h10M4 12h16M4 18h12" />
              </svg>
              <span>descript</span>
            </div> */}
          {/* </div> */}
        {/* </div> */}

        {/* Contenu principal en 2 colonnes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Colonne de gauche : Texte et CTA */}
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            {/* Badge Pilule */}
            {/* <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-neutral-100 border border-neutral-200/70 mb-7">
              <span className="w-2 h-2 rounded-full bg-neutral-900" />
              <span className="text-xs font-medium text-neutral-800 tracking-tight">
                Flexible Plan customized for you
              </span>
            </div> */}

            {/* Titre principal */}
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-tight text-neutral-950 leading-[1.08] mb-6">
              Welcome to <span className="text-neutral-900 font-semibold">Hopital</span> - Your Health, Our Priority
            </h1>

            {/* Paragraphe descriptif */}
            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-md mb-12 lg:mb-16">
              Discover a new era of healthcare with Hopital. Our platform is designed to provide you with the best medical services, ensuring your well-being and peace of mind. Join us today and experience healthcare like never before.
            </p>

            {/* Boutons d'action */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/#services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-900 text-xs sm:text-sm font-medium transition-colors"
              >
                <span>Reservation</span>
                {/* <ArrowUpRight className="w-3.5 h-3.5 text-neutral-600" /> */}
              </Link>

              <Link
                href="/#apropos"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-medium transition-colors shadow-sm"
              >
                <span>More Info</span>
                {/* <ArrowUpRight className="w-3.5 h-3.5 text-neutral-300" /> */}
              </Link>
            </div>
          </div>

          {/* Colonne de droite : Galerie à 3 cartes asymétriques + Pagination */}
          <div
            className="lg:col-span-7 flex flex-col items-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="w-full flex items-center justify-center gap-3 sm:gap-4">
              {/* Carte de gauche (cliquable pour reculer) */}
              <button
                type="button"
                onClick={() => setActiveIndex(prevIndex)}
                aria-label="Image précédente"
                className="relative w-1/4 sm:w-[27%] h-[280px] sm:h-[360px] rounded-2xl overflow-hidden bg-neutral-100 transition-all duration-500 ease-out hover:opacity-95 focus:outline-none group"
              >
                <img
                  key={`prev-${SLIDES[prevIndex].id}`}
                  src={SLIDES[prevIndex].image}
                  alt={SLIDES[prevIndex].title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 animate-fadeIn"
                />
              </button>

              {/* Carte centrale mise en avant */}
              <div className="relative w-2/4 sm:w-[38%] h-[340px] sm:h-[430px] rounded-2xl overflow-hidden bg-neutral-900 shadow-xl transition-all duration-500 ease-out">
                <img
                  key={`active-${SLIDES[activeIndex].id}`}
                  src={SLIDES[activeIndex].image}
                  alt={SLIDES[activeIndex].title}
                  className="w-full h-full object-cover transition-all duration-500 animate-fadeIn"
                />
              </div>

              {/* Carte de droite (cliquable pour avancer) */}
              <button
                type="button"
                onClick={() => setActiveIndex(nextIndex)}
                aria-label="Image suivante"
                className="relative w-1/4 sm:w-[27%] h-[280px] sm:h-[360px] rounded-2xl overflow-hidden bg-neutral-100 transition-all duration-500 ease-out hover:opacity-95 focus:outline-none group"
              >
                <img
                  key={`next-${SLIDES[nextIndex].id}`}
                  src={SLIDES[nextIndex].image}
                  alt={SLIDES[nextIndex].title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 animate-fadeIn"
                />
              </button>
            </div>

            {/* Indicateurs de pagination (points en bas à droite) */}
            <div className="w-full flex justify-center sm:justify-end sm:pr-10 mt-6">
              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Navigation du carrousel"
              >
                {SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Aller à la diapositive ${idx + 1}`}
                      aria-selected={isActive}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-2.5 bg-neutral-900"
                          : "w-1.5 bg-neutral-300 hover:bg-neutral-400"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}