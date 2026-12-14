// import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import Lenis from '@studio-freight/lenis';
// import gsap from 'gsap';
// import { ScrollTrigger } from 'gsap/ScrollTrigger';
// import { Flip } from 'gsap/Flip';
// import { ArrowUpRight } from 'lucide-react';
// import AudioController, { AudioProvider } from './components/AudioController';
// import { ClothLightboxProvider } from './components/ClothLightbox';
// import CustomCursor from './components/CustomCursor';
// import DoorGate from './components/DoorGate';
// import HeroSection from './components/HeroSection';
// import HorizontalGallery from './components/HorizontalGallery';
// import WishesBento from './components/WishesBento';
// import FloorGridSection from './components/FloorGridSection';
// import InteractiveCake from './components/InteractiveCake';
// import {
//   TileHorizontalWallAndBreakout,
//   TileProseInterlude,
//   TileRotatedSection,
// } from './components/TileScrollShowcase';
// import { CELEBRATION_META, getCelebrantName } from './data/celebrationData';
//
// gsap.registerPlugin(ScrollTrigger, Flip);
//
// function CelebrationExperience() {
//   const celebrantName = useMemo(() => getCelebrantName(), []);
//   const lenisRef = useRef(null);
//   const mainRef = useRef(null);
//   const pageProgressRef = useRef(null);
//
//   const [gateMounted, setGateMounted] = useState(true);
//   const [heroRevealed, setHeroRevealed] = useState(false);
//
//   // Initialize Lenis smooth scroll synced to GSAP ticker + StrictMode-safe cleanup
//   useEffect(() => {
//     const lenis = new Lenis({
//       duration: 1.25,
//       easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
//       smoothWheel: true,
//       wheelMultiplier: 0.95,
//       touchMultiplier: 1.4,
//     });
//
//     lenisRef.current = lenis;
//
//     if (gateMounted) {
//       lenis.stop();
//     }
//
//     lenis.on('scroll', ScrollTrigger.update);
//
//     const tick = (time) => {
//       lenis.raf(time * 1000);
//     };
//     gsap.ticker.add(tick);
//     gsap.ticker.lagSmoothing(0);
//
//     const ctx = gsap.context(() => {
//       if (pageProgressRef.current) {
//         gsap.to(pageProgressRef.current, {
//           scaleX: 1,
//           ease: 'none',
//           scrollTrigger: {
//             trigger: document.documentElement,
//             start: 'top top',
//             end: 'bottom bottom',
//             scrub: 0.25,
//           },
//         });
//       }
//     }, mainRef);
//
//     return () => {
//       ctx.revert();
//       gsap.ticker.remove(tick);
//       lenis.off('scroll', ScrollTrigger.update);
//       lenis.destroy();
//       lenisRef.current = null;
//     };
//   }, []);
//
//   // Keep underlying <main> inert while DoorGate covers the screen
//   useEffect(() => {
//     const mainEl = mainRef.current;
//     if (!mainEl) return;
//     if (gateMounted) {
//       mainEl.setAttribute('inert', '');
//     } else {
//       mainEl.removeAttribute('inert');
//     }
//   }, [gateMounted]);
//
//   const handleUnwrapStart = useCallback(() => {
//     setHeroRevealed(true);
//   }, []);
//
//   const handleUnwrapComplete = useCallback(() => {
//     setGateMounted(false);
//     if (lenisRef.current) {
//       lenisRef.current.start();
//     }
//     window.requestAnimationFrame(() => {
//       ScrollTrigger.refresh();
//       const heading = document.getElementById('hero-heading');
//       heading?.focus({ preventScroll: true });
//     });
//   }, []);
//
//   const handleScrollToMemories = useCallback(() => {
//     const nextY = window.innerHeight;
//     if (lenisRef.current) {
//       lenisRef.current.scrollTo(nextY, { duration: 1.25 });
//     } else {
//       window.scrollTo({ top: nextY, behavior: 'smooth' });
//     }
//   }, []);
//
//   const handleLockScroll = useCallback((locked) => {
//     if (!lenisRef.current) return;
//     if (locked) {
//       lenisRef.current.stop();
//     } else {
//       lenisRef.current.start();
//     }
//   }, []);
//
//   const handleBackToTop = useCallback(() => {
//     if (lenisRef.current) {
//       lenisRef.current.scrollTo(0, { duration: 1.6 });
//     } else {
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     }
//   }, []);
//
//   return (
//     <ClothLightboxProvider onLockScroll={handleLockScroll}>
//       <div className="relative min-h-screen bg-[#FAF5EC] text-[#231B15]">
//       <a
//         href="#hero-heading"
//         className="visually-hidden fixed top-4 left-4 z-[70] rounded-full bg-[#231B15] px-4 py-2 font-sans text-xs font-medium tracking-widest text-[#FAF5EC] uppercase"
//       >
//         Skip to content
//       </a>
//
//       {/* Top Golden Reading Progress Thread */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-[#231B15]/5"
//       >
//         <div
//           ref={pageProgressRef}
//           className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#C97A63] via-[#C89B54] to-[#8A5A1E]"
//         />
//       </div>
//
//       {/* Warm Cotton-Paper Grain */}
//       <div className="editorial-grain fixed inset-0 z-30" aria-hidden="true" />
//
//       {/* Custom Pointer Lighting & Sparkle Trail */}
//       <CustomCursor />
//
//       {/* Minimalist Vinyl / Equalizer Audio Toggle */}
//       <AudioController />
//
//       {/* Phase A: Interactive Ribbon Door Entry Gate */}
//       {gateMounted && (
//         <DoorGate
//           celebrantName={celebrantName}
//           onUnwrapStart={handleUnwrapStart}
//           onUnwrapComplete={handleUnwrapComplete}
//         />
//       )}
//
//       {/* Phase B: Codrops TileScroll Demo 1 + Editorial Celebration */}
//       <main ref={mainRef}>
//         <HeroSection
//           celebrantName={celebrantName}
//           isRevealed={heroRevealed}
//           onScrollToMemories={handleScrollToMemories}
//         />
//
//         {/* Codrops Demo 1: Diagonal Rotated 5-Row Tile Mosaic */}
//         <TileRotatedSection celebrantName={celebrantName} />
//
//         {/* Codrops Demo 1: Numbered Editorial Prose Interlude */}
//         <TileProseInterlude number="01" pretitle="A Celebration of Presence">
//           Some people move through the calendar quietly, and others turn every room they enter
//           into <em className="font-serif text-[1.35em] text-[#A96E24] not-italic">warmth</em>.
//           For {celebrantName}, this anthology gathers the seasons, cities, and small radiant
//           details that make knowing you an ongoing{' '}
//           <em className="font-serif text-[1.35em] text-[#A96E24] not-italic">privilege</em>.
//         </TileProseInterlude>
//
//         <HorizontalGallery />
//
//         {/* Codrops Demo 1: 3-Row Straight Tile Wall + Opposing Breakout Typography */}
//         <TileHorizontalWallAndBreakout celebrantName={celebrantName} />
//
//         <WishesBento />
//
//         {/* Codrops ScrollAnimationsGrid Demo 11: 3D Floor-to-Wall Constellation */}
//         <FloorGridSection celebrantName={celebrantName} />
//
//         <InteractiveCake celebrantName={celebrantName} />
//       </main>
//
//       <footer className="border-t border-[#231B15]/10 bg-[#EFE2CE] px-6 py-16 text-center sm:px-12">
//         <button
//           type="button"
//           onClick={handleBackToTop}
//           data-cursor="TOP"
//           className="group inline-flex cursor-pointer items-center gap-3 font-serif text-4xl text-[#231B15] transition-colors hover:text-[#A96E24] sm:text-6xl"
//         >
//           <span>Back to the top</span>
//           <ArrowUpRight
//             aria-hidden="true"
//             className="h-7 w-7 text-[#B47A30] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 sm:h-9 sm:w-9"
//           />
//         </button>
//         <p className="mt-8 font-sans text-[10px] font-medium tracking-[0.28em] text-[#66574A] uppercase">
//           Crafted with devotion for {celebrantName} · {CELEBRATION_META.dateLabel}
//         </p>
//       </footer>
//       </div>
//     </ClothLightboxProvider>
//   );
// }

export default function App() {
  return null;
  // return (
  //   <AudioProvider>
  //     <CelebrationExperience />
  //   </AudioProvider>
  // );
}
