import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EditorialArtwork from './EditorialArtwork';
import ClothLightbox from './ClothLightbox';
import { useAudioEngine } from './AudioController';
import { GALLERY_MEDIA_IMAGES } from '../data/celebrationData';

gsap.registerPlugin(ScrollTrigger);

const FLOOR_PALETTES = [
  { bg: '#F4E9D8', accent: '#B67D35', secondary: '#C97A63' },
  { bg: '#EFE7DC', accent: '#9E6E2D', secondary: '#7B8B7C' },
  { bg: '#F7ECE3', accent: '#B67647', secondary: '#B25849' },
  { bg: '#EDE8DF', accent: '#A87D36', secondary: '#6B778D' },
  { bg: '#F6EADF', accent: '#B67B34', secondary: '#BD6B52' },
  { bg: '#F8EFE0', accent: '#B48032', secondary: '#C97A63' },
];

// Sparse 8-column grid coordinates adapted directly from Codrops ScrollAnimationsGrid Demo 11
const FLOOR_GRID_ITEMS = [
  { r: 1, c: 4, imgIdx: 0, label: '01' },
  { r: 1, c: 1, imgIdx: 1, label: '02' },
  { r: 2, c: 8, imgIdx: 2, label: '03' },
  { r: 2, c: 5, imgIdx: 3, label: '04' },
  { r: 3, c: 3, imgIdx: 4, label: '05' },
  { r: 3, c: 1, imgIdx: 5, label: '06' },
  { r: 4, c: 2, imgIdx: 6, label: '07' },
  { r: 4, c: 5, imgIdx: 7, label: '08' },
  { r: 5, c: 6, imgIdx: 8, label: '09' },
  { r: 5, c: 8, imgIdx: 9, label: '10' },
  { r: 6, c: 2, imgIdx: 0, label: '11' },
  { r: 7, c: 3, imgIdx: 1, label: '12' },
  { r: 8, c: 7, imgIdx: 2, label: '13' },
  { r: 8, c: 2, imgIdx: 3, label: '14' },
  { r: 9, c: 1, imgIdx: 4, label: '15' },
  { r: 9, c: 6, imgIdx: 5, label: '16' },
  { r: 10, c: 4, imgIdx: 6, label: '17' },
  { r: 11, c: 2, imgIdx: 7, label: '18' },
  { r: 11, c: 5, imgIdx: 8, label: '19' },
  { r: 12, c: 6, imgIdx: 9, label: '20' },
  { r: 13, c: 3, imgIdx: 0, label: '21' },
  { r: 14, c: 5, imgIdx: 2, label: '22' },
  { r: 15, c: 1, imgIdx: 4, label: '23' },
  { r: 16, c: 2, imgIdx: 6, label: '24' },
  { r: 16, c: 7, imgIdx: 8, label: '25' },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function FloorGridSection({ celebrantName, onLockScroll }) {
  const sectionRef = useRef(null);
  const slotRefs = useRef([]);
  const cardRefs = useRef([]);
  const activeIdxRef = useRef(null);
  const forceUpdateRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(null);
  const { playTickSound } = useAudioEngine();

  useEffect(() => {
    activeIdxRef.current = activeIdx;
    if (forceUpdateRef.current) {
      forceUpdateRef.current();
    }
  }, [activeIdx]);

  useEffect(() => {
    return () => {
      onLockScroll?.(false);
    };
  }, [onLockScroll]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slots = slotRefs.current.filter(Boolean);
    const cards = cardRefs.current.filter(Boolean);

    if (prefersReduced) {
      const ctx = gsap.context(() => {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.2 },
            {
              opacity: 1,
              duration: 0.5,
              scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });
      }, sectionRef);
      return () => ctx.revert();
    }

    const BEND = 0.25;
    let lastScroll = -1;
    let needsUpdate = true;

    const updateFloorGrid = () => {
      const scrollY = window.scrollY;
      if (!needsUpdate && scrollY === lastScroll) return;
      lastScroll = scrollY;
      needsUpdate = false;

      const vh = window.innerHeight;
      const midY = vh * 0.5;
      const radius = vh * BEND;
      const quarterArc = radius * (Math.PI / 2);

      for (let i = 0; i < slots.length; i += 1) {
        const slot = slots[i];
        const card = cards[i];
        if (!slot || !card) continue;

        if (activeIdxRef.current === i) {
          card.style.opacity = '0';
          continue;
        }

        const rect = slot.getBoundingClientRect();
        if (rect.bottom < -vh * 0.6 || rect.top > vh * 1.8) {
          continue;
        }

        const itemCenterY = rect.top + rect.height * 0.5;
        const flatY = midY - itemCenterY;

        if (flatY >= 0) {
          card.style.transform = 'translate3d(0px, 0px, 0px) rotateX(0deg)';
          card.style.opacity = '1';
          card.style.filter = 'brightness(1)';
        } else {
          const below = -flatY;
          const turn = Math.min(below / radius, Math.PI / 2);
          const along = Math.max(0, below - quarterArc);

          const rotateXDeg = ((turn * 180) / Math.PI) * 0.86;
          const zShift = (1 - Math.cos(turn)) * radius * 0.65 + along * 0.45;
          const yShift = -(below - Math.sin(turn) * radius) * 0.42;

          const shade = 0.82 + 0.18 * Math.cos(turn);
          const fadeOut = 1 - smoothstep(vh * 0.42, vh * 0.72, below);

          card.style.transform = `translate3d(0px, ${yShift.toFixed(1)}px, ${zShift.toFixed(
            1
          )}px) rotateX(${rotateXDeg.toFixed(2)}deg)`;
          card.style.opacity = fadeOut.toFixed(3);
          card.style.filter = `brightness(${shade.toFixed(3)})`;
        }
      }
    };

    forceUpdateRef.current = () => {
      needsUpdate = true;
      updateFloorGrid();
    };

    const onResize = () => {
      needsUpdate = true;
    };

    window.addEventListener('resize', onResize);
    gsap.ticker.add(updateFloorGrid);
    updateFloorGrid();

    return () => {
      forceUpdateRef.current = null;
      gsap.ticker.remove(updateFloorGrid);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleOpenItem = (idx) => {
    playTickSound();
    // Set synchronously BEFORE child ClothLightbox mounts & reads getOriginRect()
    activeIdxRef.current = idx;
    onLockScroll?.(true);
    setActiveIdx(idx);
  };

  const getOriginRect = useCallback(() => {
    const idx = activeIdxRef.current;
    if (idx === null) return null;
    const card = cardRefs.current[idx];
    if (!card) return null;
    const imgEl = card.querySelector('img');
    return (imgEl || card).getBoundingClientRect();
  }, []);

  const getOriginImageEl = useCallback(() => {
    const idx = activeIdxRef.current;
    if (idx === null) return null;
    return cardRefs.current[idx]?.querySelector('img') || null;
  }, []);

  const handleCloseComplete = useCallback(() => {
    const closingIdx = activeIdxRef.current;
    activeIdxRef.current = null;
    setActiveIdx(null);
    onLockScroll?.(false);
    if (forceUpdateRef.current) {
      forceUpdateRef.current();
    }
    if (closingIdx !== null) {
      window.requestAnimationFrame(() => {
        cardRefs.current[closingIdx]?.focus({ preventScroll: true });
      });
    }
  }, [onLockScroll]);

  const activeItem = activeIdx !== null ? FLOOR_GRID_ITEMS[activeIdx] : null;
  const activeImage = activeItem
    ? GALLERY_MEDIA_IMAGES[activeItem.imgIdx % GALLERY_MEDIA_IMAGES.length]
    : '';

  return (
    <section
      id="floor-constellation"
      ref={sectionRef}
      aria-labelledby="floor-grid-heading"
      className="floor-grid-stage relative border-t border-[#231B15]/10 bg-gradient-to-b from-[#FAF5EC] via-[#F4EBDD] to-[#EFE2CE] px-4 py-24 sm:px-10 sm:py-32"
    >
      {/* Soft top horizon glow matching Demo 11's luminous backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 8%, rgba(223, 190, 132, 0.28) 0%, rgba(201, 122, 99, 0.08) 42%, transparent 72%)',
        }}
      />

      {/* Editorial Heading */}
      <div className="relative z-10 mx-auto mb-16 max-w-7xl px-2 sm:mb-24 sm:px-4">
        <p className="font-sans text-[10px] font-medium tracking-[0.32em] text-[#9E6E2D] uppercase">
          Chapter IV — Rising Horizon
        </p>
        <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2
            id="floor-grid-heading"
            className="font-serif text-5xl font-normal tracking-normal text-[#231B15] sm:text-7xl"
          >
            Rising Through <span className="text-[#A96E24]">Every Season</span>
          </h2>
          <p className="max-w-md font-sans text-xs leading-relaxed text-[#5C4E42] sm:text-sm">
            Every small memory unfolds from beneath your feet and stands luminous in place—tap any
            frame to unfurl {celebrantName}’s brightest days.
          </p>
        </div>
      </div>

      {/* Codrops Demo 11 8-Column Sparse Floor Grid */}
      <div className="floor-grid relative z-10 mx-auto w-full">
        {FLOOR_GRID_ITEMS.map((item, idx) => {
          const palette = FLOOR_PALETTES[idx % FLOOR_PALETTES.length];
          const image = GALLERY_MEDIA_IMAGES[item.imgIdx % GALLERY_MEDIA_IMAGES.length];

          return (
            <div
              key={`${item.r}-${item.c}`}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              style={{ '--r': item.r, '--c': item.c }}
              className="floor-grid__item"
            >
              <button
                type="button"
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => handleOpenItem(idx)}
                aria-label={`Expand memory plate ${item.label}`}
                data-cursor="UNFURL"
                className="floor-grid__card relative z-20 block cursor-pointer rounded-sm border border-[#C89B54]/35 bg-[#FFFDF8] p-1 text-left shadow-[0_18px_40px_rgba(74,52,28,0.12)] transition-[border-color,box-shadow] duration-300 hover:border-[#9E6E2D] hover:shadow-[0_24px_55px_rgba(140,95,40,0.24)] sm:p-1.5"
              >
                <EditorialArtwork
                  image={image}
                  palette={palette}
                  className="pointer-events-none h-full w-full rounded-[2px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 bottom-1.5 rounded-full bg-[#FFFDF8]/85 px-1.5 py-0.5 font-sans text-[8px] font-semibold tracking-[0.18em] text-[#8A5A1E] backdrop-blur-sm"
                >
                  {item.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Demo 11 Poetic Interlude Closing */}
      <div className="relative z-10 mx-auto mt-24 max-w-4xl px-2 text-center sm:mt-32">
        <p className="font-serif text-3xl leading-snug text-[#231B15] sm:text-5xl">
          To the creators of warmth, wonder, and unforgettable evenings—every year with you feels
          timeless.
        </p>
      </div>

      {/* Portal to document.body escapes .floor-grid-stage perspective containing block */}
      {activeItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <ClothLightbox
            item={activeItem}
            imagePath={activeImage}
            getOriginRect={getOriginRect}
            getOriginImageEl={getOriginImageEl}
            onCloseComplete={handleCloseComplete}
          />,
          document.body
        )}
    </section>
  );
}
