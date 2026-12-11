import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { useAudioEngine } from './AudioController';
import { CELEBRATION_META } from '../data/celebrationData';

export default function DoorGate({ celebrantName, onUnwrapStart, onUnwrapComplete }) {
  const containerRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const leftRibbonRef = useRef(null);
  const rightRibbonRef = useRef(null);
  const sealRef = useRef(null);
  const buttonRef = useRef(null);
  const ctxRef = useRef(null);

  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const { startAmbient, playUnwrapSound } = useAudioEngine();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        gsap.fromTo(
          sealRef.current,
          { scale: 0.92, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.1 }
        );
      }
    }, containerRef);

    ctxRef.current = ctx;

    const btn = buttonRef.current;
    if (!btn || window.matchMedia('(pointer: coarse)').matches) {
      return () => ctx.revert();
    }

    const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

    const handleMove = (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const relY = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      xTo(relX);
      yTo(relY);
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
    };

    btn.addEventListener('pointermove', handleMove);
    btn.addEventListener('pointerleave', handleLeave);

    return () => {
      btn.removeEventListener('pointermove', handleMove);
      btn.removeEventListener('pointerleave', handleLeave);
      ctx.revert();
    };
  }, []);

  const fireCelebrationConfetti = () => {
    const palette = ['#C89B54', '#FFFDF8', '#C97A63', '#E8CF9F', '#B47A30'];
    confetti({
      particleCount: 95,
      spread: 92,
      origin: { y: 0.52 },
      colors: palette,
      ticks: 240,
      gravity: 0.85,
      scalar: 1.05,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0.14, y: 0.6 },
        colors: palette,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 0.86, y: 0.6 },
        colors: palette,
      });
    }, 220);
  };

  const handleUnwrap = () => {
    if (isUnwrapping) return;
    setIsUnwrapping(true);

    playUnwrapSound();
    startAmbient();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    ctxRef.current?.add(() => {
      if (prefersReduced) {
        onUnwrapStart?.();
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          onComplete: () => {
            fireCelebrationConfetti();
            onUnwrapComplete?.();
          },
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          onUnwrapComplete?.();
        },
      });

      // Step 1: Central wax seal unties and lifts
      tl.to(sealRef.current, {
        scale: 1.18,
        rotate: 18,
        opacity: 0,
        duration: 0.55,
        ease: 'power3.inOut',
      })
        // Step 2: Satin ribbons pull outward off-screen
        .to(
          leftRibbonRef.current,
          {
            xPercent: -115,
            opacity: 0.35,
            duration: 0.72,
            ease: 'power3.in',
          },
          '-=0.3'
        )
        .to(
          rightRibbonRef.current,
          {
            xPercent: 115,
            opacity: 0.35,
            duration: 0.72,
            ease: 'power3.in',
          },
          '<'
        )
        // Step 3: Trigger Hero reveal & confetti
        .add(() => {
          onUnwrapStart?.();
          fireCelebrationConfetti();
        }, '-=0.18')
        // Step 4: 3D perspective split of cream linen doors
        .set([leftDoorRef.current, rightDoorRef.current], {
          transformPerspective: 1200,
          transformStyle: 'preserve-3d',
        })
        .to(
          leftDoorRef.current,
          {
            rotateY: -104,
            xPercent: -14,
            opacity: 0,
            transformOrigin: 'left center',
            duration: 1.35,
            ease: 'power3.inOut',
          },
          '-=0.12'
        )
        .to(
          rightDoorRef.current,
          {
            rotateY: 104,
            xPercent: 14,
            opacity: 0,
            transformOrigin: 'right center',
            duration: 1.35,
            ease: 'power3.inOut',
          },
          '<'
        )
        .to(
          containerRef.current,
          {
            opacity: 0,
            duration: 0.35,
            ease: 'power2.out',
          },
          '-=0.35'
        );
    });
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="door-gate-heading"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#EFE4D1]"
    >
      {/* Left Heavy Cream-Linen Door */}
      <div
        ref={leftDoorRef}
        className="door-matte-texture relative h-full w-1/2 border-r border-[#C89B54]/35 shadow-[inset_-24px_0_55px_rgba(92,70,44,0.14)]"
      >
        <div className="editorial-grain absolute inset-0" />
        <div className="pointer-events-none absolute inset-6 border border-[#C89B54]/28 sm:inset-12">
          <div className="absolute inset-3 border border-[#231B15]/[0.06]" />
        </div>
        <div className="pointer-events-none absolute top-10 left-10 hidden font-sans text-[10px] tracking-[0.32em] text-[#66574A] uppercase sm:block sm:top-16 sm:left-16">
          {CELEBRATION_META.edition}
        </div>
        <div
          aria-hidden="true"
          className="absolute top-1/2 right-5 h-24 w-[2px] -translate-y-1/2 bg-gradient-to-b from-transparent via-[#B47A30]/70 to-transparent sm:right-8"
        />
      </div>

      {/* Right Heavy Cream-Linen Door */}
      <div
        ref={rightDoorRef}
        className="door-matte-texture relative h-full w-1/2 border-l border-[#C89B54]/35 shadow-[inset_24px_0_55px_rgba(92,70,44,0.14)]"
      >
        <div className="editorial-grain absolute inset-0" />
        <div className="pointer-events-none absolute inset-6 border border-[#C89B54]/28 sm:inset-12">
          <div className="absolute inset-3 border border-[#231B15]/[0.06]" />
        </div>
        <div className="pointer-events-none absolute right-10 bottom-10 hidden font-sans text-[10px] tracking-[0.32em] text-[#66574A] uppercase sm:block sm:right-16 sm:bottom-16">
          {CELEBRATION_META.dateLabel}
        </div>
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-5 h-24 w-[2px] -translate-y-1/2 bg-gradient-to-b from-transparent via-[#B47A30]/70 to-transparent sm:left-8"
        />
      </div>

      {/* Gleaming Champagne Satin Ribbon (Left & Right Halves) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center"
      >
        <div ref={leftRibbonRef} className="satin-ribbon h-11 w-1/2 origin-left sm:h-14">
          <div className="h-full w-full border-y border-[#FFF9EC]/65" />
        </div>
        <div ref={rightRibbonRef} className="satin-ribbon h-11 w-1/2 origin-right sm:h-14">
          <div className="h-full w-full border-y border-[#FFF9EC]/65" />
        </div>
      </div>

      {/* Central Wax Seal / Interactive Knot Button */}
      <div
        ref={sealRef}
        className="relative z-20 flex flex-col items-center justify-center px-6 text-center"
      >
        <p className="mb-5 rounded-full border border-[#C89B54]/35 bg-[#FFFDF8]/80 px-4 py-1 font-sans text-[10px] font-medium tracking-[0.3em] text-[#66574A] uppercase backdrop-blur-sm">
          A Private Celebration For {celebrantName}
        </p>

        <h1 id="door-gate-heading" className="visually-hidden">
          Birthday Invitation Gate for {celebrantName}
        </h1>

        <button
          ref={buttonRef}
          type="button"
          onClick={handleUnwrap}
          disabled={isUnwrapping}
          data-cursor="UNWRAP"
          className="group relative flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#E8CF9F] bg-gradient-to-br from-[#B86350] via-[#9C4838] to-[#743124] shadow-[0_24px_60px_rgba(74,40,26,0.34),0_0_55px_rgba(223,190,132,0.45)] transition-[transform,box-shadow,border-color] duration-300 hover:scale-105 hover:border-[#FFF9EC] hover:shadow-[0_28px_72px_rgba(74,40,26,0.4),0_0_75px_rgba(223,190,132,0.65)] active:scale-95 sm:h-48 sm:w-48"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full border border-[#F5E1B9]/55 transition-transform duration-500 group-hover:scale-95"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-[#F5E1B9]/40"
          />

          <Sparkles
            aria-hidden="true"
            className="mb-1.5 h-4 w-4 text-[#FFF4DC] transition-transform duration-300 group-hover:rotate-12"
          />
          <span className="font-serif text-3xl tracking-wide text-[#FFFDF8] sm:text-4xl">
            Tap to Unwrap
          </span>
          <span className="mt-1 font-sans text-[9px] font-medium tracking-[0.26em] text-[#F5E1B9] uppercase">
            Open Keepsake
          </span>
        </button>

        <p className="mt-6 max-w-xs rounded-full bg-[#FAF5EC]/75 px-4 py-1.5 font-sans text-[11px] leading-relaxed text-[#66574A] backdrop-blur-sm">
          Turn your sound on — music &amp; sparkles await inside.
        </p>
      </div>
    </div>
  );
}
