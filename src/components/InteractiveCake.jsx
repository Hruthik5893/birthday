import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { Flame, Gift, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { useAudioEngine } from './AudioController';

gsap.registerPlugin(ScrollTrigger);

const CANDLE_POSITIONS = [140, 170, 200, 230, 260];

export default function InteractiveCake({ celebrantName }) {
  const sectionRef = useRef(null);
  const cakeStageRef = useRef(null);
  const flameRefs = useRef([]);
  const smokeRefs = useRef([]);
  const auraRef = useRef(null);
  const letterRef = useRef(null);
  const holdTimerRef = useRef(null);
  const holdStartRef = useRef(0);
  const rafHoldRef = useRef(null);

  const [candlesLit, setCandlesLit] = useState(true);
  const [isHolding, setIsHolding] = useState(false);
  const [blowProgress, setBlowProgress] = useState(0);
  const [letterRevealed, setLetterRevealed] = useState(false);

  const { playBlowSound, swellCelebrationMusic, playTickSound } = useAudioEngine();

  useEffect(() => {
    const stage = cakeStageRef.current;
    if (!stage) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { y: 42, scale: 0.92, opacity: 0.3 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'top 25%',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (rafHoldRef.current) cancelAnimationFrame(rafHoldRef.current);
    };
  }, []);

  const launchGrandFinaleConfetti = () => {
    const palette = ['#C89B54', '#FFFDF8', '#C97A63', '#E8CF9F', '#B47A30'];
    confetti({
      particleCount: 120,
      spread: 105,
      origin: { y: 0.62 },
      colors: palette,
      ticks: 290,
      scalar: 1.1,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 65,
        spread: 64,
        origin: { x: 0.1, y: 0.68 },
        colors: palette,
      });
      confetti({
        particleCount: 65,
        angle: 115,
        spread: 64,
        origin: { x: 0.9, y: 0.68 },
        colors: palette,
      });
    }, 260);
  };

  const extinguishCandles = () => {
    if (!candlesLit) return;
    setCandlesLit(false);
    setIsHolding(false);
    setBlowProgress(100);

    playBlowSound();
    swellCelebrationMusic();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flames = flameRefs.current.filter(Boolean);
    const smokes = smokeRefs.current.filter(Boolean);

    if (prefersReduced) {
      gsap.set(flames, { opacity: 0, scale: 0 });
      gsap.set(auraRef.current, { opacity: 0.15 });
      setLetterRevealed(true);
      launchGrandFinaleConfetti();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setLetterRevealed(true);
        launchGrandFinaleConfetti();
      },
    });

    tl.to(flames, {
      scaleX: 1.35,
      scaleY: 0.25,
      skewX: 28,
      opacity: 0,
      duration: 0.36,
      stagger: 0.04,
      ease: 'power2.in',
      transformOrigin: 'bottom center',
    })
      .to(
        auraRef.current,
        {
          opacity: 0.15,
          scale: 0.85,
          duration: 0.6,
          ease: 'power2.out',
        },
        '<'
      )
      .fromTo(
        smokes,
        { opacity: 0, y: 0, scale: 0.6 },
        {
          opacity: 0.72,
          y: -48,
          x: (i) => (i % 2 === 0 ? -12 : 14),
          scale: 1.5,
          duration: 1.35,
          stagger: 0.06,
          ease: 'power1.out',
        },
        '-=0.18'
      )
      .to(
        smokes,
        {
          opacity: 0,
          y: -76,
          duration: 0.7,
          ease: 'power1.in',
        },
        '-=0.45'
      );
  };

  useEffect(() => {
    if (!letterRevealed || !letterRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      letterRef.current,
      { y: 28, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' }
    );
  }, [letterRevealed]);

  const startHold = () => {
    if (!candlesLit || isHolding) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();
    const holdDuration = 850;

    const tick = (now) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, (elapsed / holdDuration) * 100);
      setBlowProgress(pct);
      if (pct >= 100) {
        extinguishCandles();
      } else {
        rafHoldRef.current = requestAnimationFrame(tick);
      }
    };

    rafHoldRef.current = requestAnimationFrame(tick);
  };

  const cancelOrTapHold = () => {
    if (!candlesLit || !isHolding) return;
    if (rafHoldRef.current) cancelAnimationFrame(rafHoldRef.current);

    const elapsed = performance.now() - holdStartRef.current;
    if (elapsed < 320) {
      extinguishCandles();
    } else {
      setIsHolding(false);
      setBlowProgress(0);
    }
  };

  const handleRelight = () => {
    playTickSound();
    setLetterRevealed(false);
    setCandlesLit(true);
    setBlowProgress(0);
    const flames = flameRefs.current.filter(Boolean);
    const smokes = smokeRefs.current.filter(Boolean);
    gsap.set(smokes, { opacity: 0, y: 0, x: 0, scale: 0.6 });
    gsap.fromTo(
      flames,
      { opacity: 0, scale: 0, skewX: 0 },
      { opacity: 1, scale: 1, duration: 0.45, stagger: 0.05, ease: 'back.out(1.7)' }
    );
    gsap.to(auraRef.current, { opacity: 1, scale: 1, duration: 0.5 });
  };

  return (
    <section
      id="finale"
      ref={sectionRef}
      aria-labelledby="finale-heading"
      className="relative overflow-hidden border-t border-[#231B15]/10 bg-gradient-to-b from-[#F4EBDD] via-[#FAF3E6] to-[#EFE2CE] px-6 py-24 sm:px-12 sm:py-36"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <p className="font-sans text-[10px] font-medium tracking-[0.32em] text-[#9E6E2D] uppercase">
          Finale — The Birthday Wish
        </p>
        <h2
          id="finale-heading"
          className="mt-3 font-serif text-5xl font-normal tracking-normal text-[#231B15] sm:text-7xl"
        >
          Make a Wish, <span className="text-[#A96E24]">{celebrantName}</span>
        </h2>
        <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-[#5C4E42]">
          Close your eyes for a quiet second. Hold the button below—or tap once—to blow out the
          candles and unveil your keepsake.
        </p>

        {/* Porcelain-Ivory & Brushed Gold Birthday Cake SVG */}
        <div
          ref={cakeStageRef}
          className="relative mt-12 flex w-full max-w-[390px] items-center justify-center"
        >
          <div
            ref={auraRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 h-56 w-56 rounded-full blur-3xl transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 189, 98, 0.45) 0%, rgba(201, 122, 99, 0.16) 48%, transparent 75%)',
            }}
          />

          <svg
            viewBox="0 0 400 320"
            className="relative z-10 h-auto w-full drop-shadow-[0_24px_45px_rgba(88,60,30,0.16)]"
            role="img"
            aria-label={
              candlesLit
                ? 'Minimalist porcelain and gold tiered birthday cake with five lit candles'
                : 'Minimalist porcelain and gold tiered birthday cake with extinguished candles and rising smoke wisps'
            }
          >
            <defs>
              <linearGradient id="cakeGoldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E8CF9F" />
                <stop offset="50%" stopColor="#C89B54" />
                <stop offset="100%" stopColor="#8E642A" />
              </linearGradient>
              <linearGradient id="cakePorcelainTier" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#EFE1CA" />
              </linearGradient>
              <radialGradient id="flameGlow" cx="50%" cy="60%" r="55%">
                <stop offset="0%" stopColor="#FFFDF6" />
                <stop offset="45%" stopColor="#F4B956" />
                <stop offset="100%" stopColor="#D97A3B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Cake Pedestal Stand */}
            <path d="M84 268 H316" stroke="url(#cakeGoldGrad)" strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M174 268 L184 294 H216 L226 268 Z"
              fill="#F3E7D3"
              stroke="#B47A30"
              strokeOpacity="0.65"
            />
            <path d="M148 295 H252" stroke="url(#cakeGoldGrad)" strokeWidth="2.2" strokeLinecap="round" />

            {/* Bottom Porcelain Tier */}
            <rect
              x="98"
              y="196"
              width="204"
              height="70"
              rx="8"
              fill="url(#cakePorcelainTier)"
              stroke="#C89B54"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            {/* Rose-blush & gold frosting wave */}
            <path
              d="M98 208 Q125 221 152 208 T204 208 T256 208 T302 208"
              stroke="#C97A63"
              strokeOpacity="0.72"
              strokeWidth="2.2"
              fill="none"
            />

            {/* Top Porcelain Tier */}
            <rect
              x="128"
              y="138"
              width="144"
              height="58"
              rx="6"
              fill="url(#cakePorcelainTier)"
              stroke="#C89B54"
              strokeOpacity="0.6"
              strokeWidth="1.4"
            />
            <line x1="128" y1="166" x2="272" y2="166" stroke="#C89B54" strokeOpacity="0.35" />

            {/* Five Gold Candles + Flames + Smoke Wisps */}
            {CANDLE_POSITIONS.map((cx, idx) => (
              <g key={cx}>
                <rect
                  x={cx - 3.5}
                  y="94"
                  width="7"
                  height="44"
                  rx="2"
                  fill="url(#cakeGoldGrad)"
                />
                <line x1={cx} y1="88" x2={cx} y2="94" stroke="#5C4E42" strokeWidth="1.4" />

                {/* Smoke Wisp */}
                <path
                  ref={(el) => {
                    smokeRefs.current[idx] = el;
                  }}
                  d={`M${cx} 86 C${cx - 6} 76 ${cx + 7} 66 ${cx - 2} 54`}
                  stroke="#8C7866"
                  strokeOpacity="0"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Animated Flame */}
                <g
                  ref={(el) => {
                    flameRefs.current[idx] = el;
                  }}
                  className={candlesLit ? 'animate-candle-flame' : ''}
                  style={{
                    transformOrigin: `${cx}px 88px`,
                    animationDelay: `${idx * 0.25}s`,
                  }}
                >
                  <circle cx={cx} cy="76" r="14" fill="url(#flameGlow)" opacity={isHolding ? 0.5 : 0.85} />
                  <path
                    d={`M${cx} 60 C${cx + 6.5} 72 ${cx + 6} 84 ${cx} 88 C${cx - 6} 84 ${cx - 6.5} 72 ${cx} 60 Z`}
                    fill="#EFA94A"
                  />
                  <path
                    d={`M${cx} 68 C${cx + 3} 75 ${cx + 2.5} 83 ${cx} 86 C${cx - 2.5} 83 ${cx - 3} 75 ${cx} 68 Z`}
                    fill="#FFFDF6"
                  />
                </g>
              </g>
            ))}
          </svg>
        </div>

        {/* Interactive Blow Button or Relight Button */}
        <div className="mt-10 flex flex-col items-center gap-4">
          {candlesLit ? (
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={cancelOrTapHold}
              onPointerLeave={cancelOrTapHold}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                  e.preventDefault();
                  extinguishCandles();
                }
              }}
              data-cursor="BLOW"
              className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full border border-[#8A5A1E]/45 bg-[#231B15] px-8 py-4 font-sans text-xs font-medium tracking-[0.2em] text-[#FAF5EC] uppercase shadow-[0_18px_45px_rgba(35,27,21,0.22)] transition-all duration-200 hover:border-[#C89B54] hover:shadow-[0_22px_55px_rgba(180,122,48,0.32)] active:scale-95"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#C89B54]/40 transition-[width] duration-75"
                style={{ width: `${blowProgress}%` }}
              />
              <Wind className="relative z-10 h-4 w-4 text-[#E8CF9F]" aria-hidden="true" />
              <span className="relative z-10">Make a Wish &amp; Blow the Candles</span>
              <Flame className="relative z-10 h-4 w-4 text-[#F4B956]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRelight}
              data-cursor="RELIGHT"
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#C89B54]/50 bg-[#FFFDF8] px-6 py-2.5 font-sans text-[11px] font-medium tracking-[0.18em] text-[#5C4E42] uppercase shadow-sm transition-colors hover:border-[#8A5A1E] hover:text-[#231B15]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#B47A30]" aria-hidden="true" />
              <span>Relight Candles</span>
            </button>
          )}
        </div>

        {/* Secret Final Cream-Vellum Birthday Letter & Golden Keepsake Voucher */}
        {letterRevealed && (
          <div
            ref={letterRef}
            role="region"
            aria-label="Birthday Letter and Gift Voucher"
            className="mt-14 w-full max-w-2xl rounded-sm border border-[#C89B54]/50 bg-gradient-to-br from-[#FFFDF9] via-[#FAF3E6] to-[#F3E6D1] p-8 text-left shadow-[0_32px_85px_rgba(74,52,28,0.16)] sm:p-12"
          >
            <div className="flex items-center justify-between border-b border-[#C89B54]/25 pb-5">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#B47A30]" aria-hidden="true" />
                <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-[#9E6E2D] uppercase">
                  Sealed Keepsake Letter
                </span>
              </div>
              <span className="font-serif text-xl text-[#66574A]">For {celebrantName}</span>
            </div>

            <div className="mt-7 space-y-4 text-[#231B15]">
              <p className="font-serif text-3xl sm:text-4xl">Dearest {celebrantName},</p>
              <p className="font-sans text-sm leading-relaxed text-[#5C4E42] sm:text-base">
                Every year you gather more warmth, clarity, and effortless artistry. May the months
                ahead bring sunlit mornings, brave creative leaps, long candlelit dinners, and every
                quiet joy you have wished for tonight.
              </p>
            </div>

            {/* Golden Keepsake Gift Voucher */}
            <div className="mt-8 rounded-sm border border-dashed border-[#B47A30]/55 bg-[#FFFDF8]/90 p-5 shadow-inner sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C89B54]/60 bg-[#FAF3E6]">
                    <Gift className="h-4 w-4 text-[#9E6E2D]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#9E6E2D] uppercase">
                      Private Birthday Voucher
                    </p>
                    <h3 className="mt-1 font-serif text-3xl text-[#231B15]">
                      A Weekend Tasting Menu &amp; Spa Escape
                    </h3>
                    <p className="mt-1 font-sans text-xs text-[#66574A]">
                      Redeemable on any weekend of your choosing — curated entirely around you.
                    </p>
                  </div>
                </div>
                <div className="shrink-0 rounded border border-[#C89B54]/50 bg-[#FAF5EC] px-3.5 py-2 text-center">
                  <span className="block font-sans text-[9px] tracking-[0.22em] text-[#66574A] uppercase">
                    Code
                  </span>
                  <span className="font-sans text-xs font-semibold tracking-[0.16em] text-[#8A5A1E]">
                    BDAY-XXVIII
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
