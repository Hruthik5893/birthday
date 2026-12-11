import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { Heart, Sparkles } from 'lucide-react';
import { useAudioEngine } from './AudioController';
import { WISHES_AND_REASONS } from '../data/celebrationData';

gsap.registerPlugin(Flip, ScrollTrigger);

const FILTERS = [
  { id: 'all', label: 'All Tributes' },
  { id: 'wishes', label: 'Heartfelt Wishes' },
  { id: 'reasons', label: 'Why We Celebrate You' },
];

function BentoWishCard({ item, onHoverSound, cheered, onCheer }) {
  const cardRef = useRef(null);
  const tiltRef = useRef({ rotX: null, rotY: null });
  const rectRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;

    const updateRect = () => {
      rectRef.current = el.getBoundingClientRect();
    };
    updateRect();

    const ro = new ResizeObserver(updateRect);
    ro.observe(el);

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isCoarse && !prefersReduced) {
      tiltRef.current.rotX = gsap.quickTo(el, 'rotateX', { duration: 0.45, ease: 'power3.out' });
      tiltRef.current.rotY = gsap.quickTo(el, 'rotateY', { duration: 0.45, ease: 'power3.out' });
    }

    return () => ro.disconnect();
  }, []);

  const handlePointerEnter = () => {
    onHoverSound();
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = rectRef.current || el.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    el.style.setProperty('--mouse-x', `${xPct}%`);
    el.style.setProperty('--mouse-y', `${yPct}%`);

    if (tiltRef.current.rotX && tiltRef.current.rotY) {
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tiltRef.current.rotY(nx * 7);
      tiltRef.current.rotX(-ny * 7);
    }
  };

  const handlePointerLeave = () => {
    if (tiltRef.current.rotX && tiltRef.current.rotY) {
      tiltRef.current.rotX(0);
      tiltRef.current.rotY(0);
    }
  };

  const handleCheerClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    confetti({
      particleCount: 24,
      spread: 55,
      startVelocity: 24,
      origin: { x, y },
      colors: ['#C89B54', '#C97A63', '#FFFDF8', '#E8CF9F'],
      scalar: 0.85,
      ticks: 130,
    });
    onCheer(item.id);
  };

  return (
    <article
      ref={cardRef}
      data-flip-id={item.id}
      tabIndex={0}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={onHoverSound}
      data-cursor="TRIBUTE"
      className={`bento-card group relative flex flex-col justify-between overflow-hidden rounded-sm border border-[#C89B54]/28 bg-[#FFFDF8] p-7 shadow-[0_18px_45px_rgba(74,52,28,0.08)] transition-[border-color,box-shadow] duration-300 hover:border-[#B47A30] hover:shadow-[0_26px_65px_rgba(140,95,40,0.16)] focus-visible:border-[#8A5A1E] sm:p-8 ${item.span}`}
      style={{ transformPerspective: '950px' }}
    >
      {/* Pointer-tracked warm golden spotlight layer */}
      <div className="bento-spotlight-layer absolute inset-0 z-0" aria-hidden="true" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#9E6E2D] uppercase">
          {item.metric}
        </span>
        <button
          type="button"
          onClick={handleCheerClick}
          aria-label={`Celebrate ${item.title}`}
          aria-pressed={cheered}
          data-cursor="CHEER"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-[10px] font-medium tracking-[0.12em] uppercase transition-all duration-200 active:scale-90 ${
            cheered
              ? 'border-[#C97A63] bg-[#C97A63]/15 text-[#9C4838]'
              : 'border-[#C89B54]/30 bg-[#FAF5EC] text-[#66574A] hover:border-[#C97A63]/60 hover:text-[#9C4838]'
          }`}
        >
          {item.category === 'wishes' ? (
            <Heart
              className={`h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110 ${
                cheered ? 'fill-[#C97A63] text-[#C97A63]' : 'text-[#C97A63]'
              }`}
              aria-hidden="true"
            />
          ) : (
            <Sparkles
              className="h-3.5 w-3.5 text-[#B47A30] transition-transform duration-300 group-hover:rotate-12"
              aria-hidden="true"
            />
          )}
          <span>{cheered ? 'Adored' : 'Cheer'}</span>
        </button>
      </div>

      <div className="relative z-10 mt-7">
        <p className="font-sans text-[11px] font-medium tracking-[0.18em] text-[#66574A] uppercase">
          {item.tag}
        </p>
        <h3 className="mt-2 font-serif text-3xl font-normal text-[#231B15] sm:text-4xl">
          {item.title}
        </h3>
        <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-[#5C4E42]">
          {item.body}
        </p>
      </div>
    </article>
  );
}

export default function WishesBento() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const flipStateRef = useRef(null);
  const hasAnimatedEntranceRef = useRef(false);

  const [activeFilter, setActiveFilter] = useState('all');
  const [cheeredIds, setCheeredIds] = useState({});
  const { playTickSound } = useAudioEngine();

  const visibleItems =
    activeFilter === 'all'
      ? WISHES_AND_REASONS
      : WISHES_AND_REASONS.filter((item) => item.category === activeFilter);

  // Codrops-inspired scroll-triggered 3D perspective card entrance
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || hasAnimatedEntranceRef.current) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasAnimatedEntranceRef.current = true;
      return undefined;
    }

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll('[data-flip-id]');
      gsap.fromTo(
        cards,
        {
          y: 46,
          opacity: 0,
          rotateX: 12,
          scale: 0.96,
          transformOrigin: 'top center',
          transformPerspective: 950,
        },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true,
            onEnter: () => {
              hasAnimatedEntranceRef.current = true;
            },
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === activeFilter) return;
    playTickSound();
    if (gridRef.current) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('[data-flip-id]'));
    }
    setActiveFilter(nextFilter);
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      ScrollTrigger.refresh();
      return;
    }

    Flip.from(state, {
      duration: 0.55,
      ease: 'power3.inOut',
      stagger: 0.04,
      absolute: false,
      onEnter: (elements) =>
        gsap.fromTo(elements, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [activeFilter]);

  const handleCheer = (id) => {
    playTickSound();
    setCheeredIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="wishes"
      ref={sectionRef}
      aria-labelledby="wishes-heading"
      className="relative border-t border-[#231B15]/10 bg-[#FAF5EC] px-6 py-24 sm:px-12 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header & GSAP Flip Filter Controls */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-sans text-[10px] font-medium tracking-[0.3em] text-[#9E6E2D] uppercase">
              Chapter III — Letters &amp; Admiration
            </p>
            <h2
              id="wishes-heading"
              className="mt-2 font-serif text-5xl font-normal tracking-normal text-[#231B15] sm:text-7xl"
            >
              Notes From Your <span className="text-[#A96E24]">Inner Circle</span>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter tributes by category"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => handleFilterChange(filter.id)}
                  aria-pressed={selected}
                  data-cursor="FILTER"
                  className={`cursor-pointer rounded-full border px-4 py-2 font-sans text-[11px] tracking-[0.16em] uppercase transition-all duration-200 active:scale-95 ${
                    selected
                      ? 'border-[#8A5A1E] bg-[#231B15] font-medium text-[#FAF5EC] shadow-sm'
                      : 'border-[#C89B54]/40 bg-[#FFFDF8] text-[#5C4E42] hover:border-[#8A5A1E] hover:text-[#231B15]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6"
        >
          {visibleItems.map((item) => (
            <BentoWishCard
              key={item.id}
              item={item}
              onHoverSound={playTickSound}
              cheered={Boolean(cheeredIds[item.id])}
              onCheer={handleCheer}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
