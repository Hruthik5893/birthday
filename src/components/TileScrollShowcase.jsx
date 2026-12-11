import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EditorialArtwork from './EditorialArtwork';
import { useClothLightbox } from './ClothLightbox';
import { GALLERY_MEDIA_IMAGES } from '../data/celebrationData';

gsap.registerPlugin(ScrollTrigger);

const TILE_PALETTES = [
  { bg: '#F4E9D8', accent: '#B67D35', secondary: '#C97A63' },
  { bg: '#EFE7DC', accent: '#9E6E2D', secondary: '#7B8B7C' },
  { bg: '#F7ECE3', accent: '#B67647', secondary: '#B25849' },
  { bg: '#EDE8DF', accent: '#A87D36', secondary: '#6B778D' },
  { bg: '#F6EADF', accent: '#B67B34', secondary: '#BD6B52' },
  { bg: '#F8EFE0', accent: '#B48032', secondary: '#C97A63' },
];

// Exact Demo 1 staggered 5x6 mask (null = intentional negative space cell)
const ROTATED_ROWS = [
  { speed: 1, cells: [null, null, null, 0, 1, 2] },
  { speed: -1, cells: [null, 3, 4, 5, 6, 7] },
  { speed: 1, cells: [8, 9, 0, 2, 4, 6] },
  { speed: -1, cells: [1, 3, 5, 7, 9, null] },
  { speed: 1, cells: [null, 2, 4, 8, null, null] },
];

const STRAIGHT_ROWS = [
  { speed: 1, cells: [0, 1, 2, 3, 4, 5] },
  { speed: 2, cells: [6, 7, 8, 9, 0, 3] },
  { speed: 1, cells: [5, 1, 7, 6, 2, 9] },
];

const COLUMN_GROUPS = [
  { speed: 1, cells: [0, 3, 6] },
  { speed: -1, cells: [1, 4, 7] },
  { speed: 1, cells: [2, 5, 8] },
  { speed: -1, cells: [9, 3, 5] },
];

function TileCard({ tileId, tileKey }) {
  const { activeId, openCloth } = useClothLightbox();

  if (tileId === null || tileId === undefined) {
    return <div className="tiles__line-img" aria-hidden="true" />;
  }
  const palette = TILE_PALETTES[tileId % TILE_PALETTES.length];
  const image = GALLERY_MEDIA_IMAGES[tileId % GALLERY_MEDIA_IMAGES.length];
  const label = String((tileId % GALLERY_MEDIA_IMAGES.length) + 1).padStart(2, '0');
  const isHidden = activeId === tileKey;

  return (
    <button
      type="button"
      onClick={(e) =>
        openCloth({
          id: tileKey,
          imagePath: image,
          label,
          originEl: e.currentTarget,
        })
      }
      aria-label={`Expand memory tile ${label}`}
      data-cursor="UNFURL"
      className={`tiles__line-img block cursor-pointer border border-[#C89B54]/30 bg-[#FFFDF8] p-1.5 text-left shadow-[0_14px_34px_rgba(74,52,28,0.1)] transition-[border-color,opacity] duration-200 hover:border-[#9E6E2D] sm:p-2 ${
        isHidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <EditorialArtwork
        image={image}
        palette={palette}
        className="pointer-events-none h-full w-full rounded-[2px]"
      />
    </button>
  );
}

export function TileRotatedSection({ celebrantName }) {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      lineRefs.current.filter(Boolean).forEach((lineEl, idx) => {
        const speed = ROTATED_ROWS[idx]?.speed ?? 1;
        const fromX = speed > 0 ? -10 : 10;
        const toX = speed > 0 ? 10 : -10;

        gsap.fromTo(
          lineEl,
          { xPercent: fromX },
          {
            xPercent: toX,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label={`Diagonal staggered memory mosaic for ${celebrantName}`}
      className="tiles tiles--rotated border-t border-[#231B15]/10 bg-[#EFE4D2]"
    >
      <div className="tiles__wrap">
        {ROTATED_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            ref={(el) => {
              lineRefs.current[rowIdx] = el;
            }}
            className="tiles__line"
          >
            {row.cells.map((cell, cellIdx) => (
              <TileCard key={`${rowIdx}-${cellIdx}`} tileId={cell} tileKey={`rot-${rowIdx}-${cellIdx}`} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function TileProseInterlude({ number = '01', pretitle, children }) {
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        textRef.current,
        { y: 44, opacity: 0.75 },
        {
          y: -36,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[62vh] flex-col justify-center border-t border-[#231B15]/10 bg-[#FAF5EC] px-6 py-24 sm:px-12 sm:py-32"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-10">
        <div ref={textRef} className="max-w-3xl">
          {pretitle && (
            <p className="mb-5 font-sans text-[10px] font-medium tracking-[0.3em] text-[#9E6E2D] uppercase">
              {pretitle}
            </p>
          )}
          <div className="font-sans text-[clamp(1.25rem,3vw,2.15rem)] leading-[1.45] font-light text-[#231B15]">
            {children}
          </div>
        </div>

        {/* Codrops Demo 1 Circular Section Counter */}
        <div
          aria-hidden="true"
          className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#C89B54]/60 bg-[#FFFDF8] font-sans text-xs font-medium tracking-[0.2em] text-[#8A5A1E] shadow-sm md:flex"
        >
          {number}
        </div>
      </div>
    </section>
  );
}

export function TileHorizontalWallAndBreakout({ celebrantName }) {
  const wallRef = useRef(null);
  const rowRefs = useRef([]);
  const breakoutRef = useRef(null);
  const lineBigRef = useRef(null);
  const lineMedRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      rowRefs.current.filter(Boolean).forEach((rowEl, idx) => {
        const speed = STRAIGHT_ROWS[idx]?.speed ?? 1;
        const shift = speed === 2 ? 16 : 9;
        gsap.fromTo(
          rowEl,
          { xPercent: -shift },
          {
            xPercent: shift,
            ease: 'none',
            scrollTrigger: {
              trigger: wallRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.fromTo(
        lineBigRef.current,
        { xPercent: -14 },
        {
          xPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: breakoutRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        lineMedRef.current,
        { xPercent: 10 },
        {
          xPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: breakoutRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, wallRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wallRef} className="overflow-hidden border-t border-[#231B15]/10 bg-[#F4EBDD]">
      {/* 3-Row Straight Horizontal Tile Wall (Demo 1 #grid) */}
      <section aria-label="Horizontal scrolling memory tiles" className="tiles">
        <div className="tiles__wrap">
          {STRAIGHT_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              ref={(el) => {
                rowRefs.current[rowIdx] = el;
              }}
              className="tiles__line"
            >
              {row.cells.map((cell, cellIdx) => (
                <TileCard key={`${rowIdx}-${cellIdx}`} tileId={cell} tileKey={`wall-${rowIdx}-${cellIdx}`} />
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Dual Opposing Breakout Typography (Demo 1 .content--feature) */}
      <section
        ref={breakoutRef}
        aria-hidden="true"
        className="overflow-hidden bg-[#FAF5EC] py-14 select-none sm:py-20"
      >
        <p
          ref={lineBigRef}
          className="content__breakout font-serif text-[clamp(3.6rem,12vw,10.5rem)] leading-[0.95] text-[#DFCEB2]"
        >
          Endless radiance &amp; joy for {celebrantName}
        </p>
        <p
          ref={lineMedRef}
          className="content__breakout mt-3 font-sans text-[clamp(1.2rem,3.8vw,3.4rem)] font-light tracking-[0.22em] text-[#C89B54]/75"
        >
          Every season brighter · Every memory golden
        </p>
      </section>
    </div>
  );
}

export function TileColumnsSection() {
  const sectionRef = useRef(null);
  const colRefs = useRef([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      colRefs.current.filter(Boolean).forEach((colEl, idx) => {
        const speed = COLUMN_GROUPS[idx]?.speed ?? 1;
        const fromY = speed > 0 ? -12 : 12;
        const toY = speed > 0 ? 12 : -12;

        gsap.fromTo(
          colEl,
          { yPercent: fromY },
          {
            yPercent: toY,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Vertical alternating parallax gallery columns"
      className="tiles tiles--columns border-t border-[#231B15]/10 bg-[#EFE4D2]"
    >
      <div className="tiles__wrap">
        {COLUMN_GROUPS.map((col, colIdx) => (
          <div
            key={colIdx}
            ref={(el) => {
              colRefs.current[colIdx] = el;
            }}
            className="tiles__line"
          >
            {col.cells.map((cell, cellIdx) => (
              <TileCard key={`${colIdx}-${cellIdx}`} tileId={cell} tileKey={`col-${colIdx}-${cellIdx}`} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
