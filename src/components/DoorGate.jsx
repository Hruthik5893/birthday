import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { useAudioEngine } from './AudioController';
import ClothCurtainsCanvas from './ClothCurtainsCanvas';

const SILK_FOLDS = [0, 1, 2, 3, 4, 5];

export default function DoorGate({ celebrantName, onUnwrapStart, onUnwrapComplete }) {
  const containerRef = useRef(null);
  const leftCurtainRef = useRef(null);
  const rightCurtainRef = useRef(null);
  const leftFoldRefs = useRef([]);
  const rightFoldRefs = useRef([]);
  const leftRibbonRef = useRef(null);
  const rightRibbonRef = useRef(null);
  const sealRef = useRef(null);
  const buttonRef = useRef(null);
  const ctxRef = useRef(null);

  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const { startAmbient, playUnwrapSound } = useAudioEngine();

  const handleWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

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

    const container = containerRef.current;
    const btn = buttonRef.current;
    if (!container || !btn || window.matchMedia('(pointer: coarse)').matches) {
      return () => ctx.revert();
    }

    const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

    const handleSilkSheen = (e) => {
      const rect = container.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      if (leftCurtainRef.current) {
        leftCurtainRef.current.style.setProperty('--silk-x', `${px * 2}%`);
        leftCurtainRef.current.style.setProperty('--silk-y', `${py}%`);
      }
      if (rightCurtainRef.current) {
        rightCurtainRef.current.style.setProperty('--silk-x', `${(px - 50) * 2}%`);
        rightCurtainRef.current.style.setProperty('--silk-y', `${py}%`);
      }
    };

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

    container.addEventListener('pointermove', handleSilkSheen, { passive: true });
    btn.addEventListener('pointermove', handleMove);
    btn.addEventListener('pointerleave', handleLeave);

    return () => {
      container.removeEventListener('pointermove', handleSilkSheen);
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
        rotate: 16,
        opacity: 0,
        duration: 0.52,
        ease: 'power3.inOut',
      })
        // Step 2: Champagne satin ribbon ends slide and slacken outward
        .to(
          leftRibbonRef.current,
          {
            xPercent: -115,
            skewX: -8,
            opacity: 0.2,
            duration: 0.65,
            ease: 'power3.in',
          },
          '-=0.28'
        )
        .to(
          rightRibbonRef.current,
          {
            xPercent: 115,
            skewX: 8,
            opacity: 0.2,
            duration: 0.65,
            ease: 'power3.in',
          },
          '<'
        )
        // Step 3: Reveal Hero scene & celebrate as 3D cloth curtains part
        .add(() => {
          onUnwrapStart?.();
          fireCelebrationConfetti();
        }, '-=0.18');

      // Fallback CSS curtain parting when WebGL isn't active
      if (!webglReady) {
        tl.set([leftCurtainRef.current, rightCurtainRef.current], {
          transformPerspective: 1200,
          transformStyle: 'preserve-3d',
        })
          .to(
            leftFoldRefs.current.filter(Boolean),
            {
              scaleX: 0.68,
              skewY: -2.2,
              stagger: { each: 0.035, from: 'end' },
              duration: 0.9,
              ease: 'power2.inOut',
            },
            '-=0.15'
          )
          .to(
            rightFoldRefs.current.filter(Boolean),
            {
              scaleX: 0.68,
              skewY: 2.2,
              stagger: { each: 0.035, from: 'start' },
              duration: 0.9,
              ease: 'power2.inOut',
            },
            '<'
          )
          .to(
            leftCurtainRef.current,
            {
              xPercent: -104,
              scaleX: 0.72,
              skewX: 5,
              rotateY: -18,
              opacity: 0,
              transformOrigin: 'left center',
              duration: 1.45,
              ease: 'power3.inOut',
            },
            '<'
          )
          .to(
            rightCurtainRef.current,
            {
              xPercent: 104,
              scaleX: 0.72,
              skewX: -5,
              rotateY: 18,
              opacity: 0,
              transformOrigin: 'right center',
              duration: 1.45,
              ease: 'power3.inOut',
            },
            '<'
          );
      } else {
        // Let the Three.js + cannon-es 3D cloth curtains gust and sweep open
        tl.to({}, { duration: 1.55 });
      }

      tl.to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.3'
      );
    });
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="door-gate-heading"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-transparent"
    >
      {/* Real-time Three.js + cannon-es 3D Physics Satin Silk Cloth Curtains */}
      <ClothCurtainsCanvas isUnwrapping={isUnwrapping} onReady={handleWebglReady} />

      {/* CSS Silk Drapery Fallback (hidden smoothly once WebGL 3D cloth is live) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex transition-opacity duration-300 ${
          webglReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          ref={leftCurtainRef}
          className="silk-curtain-panel relative flex h-full w-1/2 overflow-hidden border-r border-[#C89B54]/25 shadow-[inset_-22px_0_48px_rgba(120,86,44,0.16)]"
        >
          <div className="editorial-grain absolute inset-0 z-10" />
          {SILK_FOLDS.map((fold, idx) => (
            <div
              key={`left-${fold}`}
              ref={(el) => {
                leftFoldRefs.current[idx] = el;
              }}
              style={{ animationDelay: `${idx * 0.55}s` }}
              className="silk-fold-left animate-silk-fold h-full flex-1"
            />
          ))}
        </div>

        <div
          ref={rightCurtainRef}
          className="silk-curtain-panel relative flex h-full w-1/2 overflow-hidden border-l border-[#C89B54]/25 shadow-[inset_22px_0_48px_rgba(120,86,44,0.16)]"
        >
          <div className="editorial-grain absolute inset-0 z-10" />
          {SILK_FOLDS.map((fold, idx) => (
            <div
              key={`right-${fold}`}
              ref={(el) => {
                rightFoldRefs.current[idx] = el;
              }}
              style={{ animationDelay: `${idx * 0.55 + 0.3}s` }}
              className="silk-fold-right animate-silk-fold h-full flex-1"
            />
          ))}
        </div>
      </div>

      {/* Gleaming Champagne Satin Ribbon (Left & Right Halves) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center"
      >
        <div ref={leftRibbonRef} className="satin-ribbon h-11 w-1/2 origin-left sm:h-14">
          <div className="h-full w-full border-y border-[#FFF9EC]/75" />
        </div>
        <div ref={rightRibbonRef} className="satin-ribbon h-11 w-1/2 origin-right sm:h-14">
          <div className="h-full w-full border-y border-[#FFF9EC]/75" />
        </div>
      </div>

      {/* Central Wax Seal / Interactive Knot Button */}
      <div
        ref={sealRef}
        className="relative z-20 flex flex-col items-center justify-center px-6 text-center"
      >
        <p className="mb-5 rounded-full border border-[#C89B54]/45 bg-[#FFFDF8]/85 px-4 py-1 font-sans text-[10px] font-medium tracking-[0.3em] text-[#66574A] uppercase shadow-sm backdrop-blur-sm">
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
          className="group relative flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[#E8CF9F] bg-gradient-to-br from-[#B86350] via-[#9C4838] to-[#743124] shadow-[0_24px_60px_rgba(74,40,26,0.34),0_0_55px_rgba(223,190,132,0.5)] transition-[transform,box-shadow,border-color] duration-300 hover:scale-105 hover:border-[#FFF9EC] hover:shadow-[0_28px_72px_rgba(74,40,26,0.4),0_0_75px_rgba(223,190,132,0.7)] active:scale-95 sm:h-48 sm:w-48"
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

        <p className="mt-6 max-w-xs rounded-full bg-[#FAF5EC]/80 px-4 py-1.5 font-sans text-[11px] leading-relaxed text-[#66574A] shadow-sm backdrop-blur-sm">
          Turn your sound on — music &amp; sparkles await inside.
        </p>
      </div>
    </div>
  );
}
