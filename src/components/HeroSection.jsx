import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Sparkles } from 'lucide-react';
import EditorialArtwork from './EditorialArtwork';
import {
  CELEBRATION_META,
  GALLERY_MEDIA_IMAGES,
  HERO_FEATURE_VIDEO,
  HERO_ONLY_IMAGE,
} from '../data/celebrationData';

gsap.registerPlugin(ScrollTrigger);

const HERO_CHAPTERS = [
  {
    id: 'chapter-radiance',
    titleTop: 'RADIANT',
    titleAccent: 'GRACE',
    titleEnd: 'IN YOU',
    accentColor: '#A96E24',
    bgColor: '#F5ECDD',
    backdropPalette: { bg: '#EFE3CE' },
    backdropImage: GALLERY_MEDIA_IMAGES[0],
    subtitles: ['Sunlit Morning', 'Warm Laughter', 'Quiet Poise', 'Gentle Light', 'Pure Grace'],
    cards: [
      { label: '01 · Dawn', image: GALLERY_MEDIA_IMAGES[1], palette: { bg: '#F4E9D8' } },
      { label: '02 · Bloom', image: GALLERY_MEDIA_IMAGES[2], palette: { bg: '#F7ECE3' } },
      { label: '03 · Halo', image: GALLERY_MEDIA_IMAGES[3], palette: { bg: '#F8EFE0' } },
    ],
  },
  {
    id: 'chapter-touch',
    titleTop: 'WARMTH',
    titleAccent: 'CHANGES',
    titleEnd: 'EVERYTHING',
    accentColor: '#9C4838',
    bgColor: '#F2E7D8',
    backdropPalette: { bg: '#EFE0CE' },
    backdropImage: GALLERY_MEDIA_IMAGES[4],
    subtitles: ['Touch & Heal', 'Kind & True', 'Hand & Heart', 'Care & Light', 'Joy & Peace'],
    cards: [
      { label: '04 · Glow', image: GALLERY_MEDIA_IMAGES[5], palette: { bg: '#ECEFE8' } },
      { label: '05 · Motion', video: HERO_FEATURE_VIDEO, palette: { bg: '#F6EADF' } },
      { label: '06 · Dusk', image: GALLERY_MEDIA_IMAGES[6], palette: { bg: '#F2E7DC' } },
    ],
  },
  {
    id: 'chapter-inspire',
    titleTop: 'STORIES',
    titleAccent: 'INSPIRE',
    titleEnd: 'THE YEAR',
    accentColor: '#5B7C73',
    bgColor: '#F6EDE0',
    backdropPalette: { bg: '#EDE7DB' },
    backdropImage: GALLERY_MEDIA_IMAGES[7],
    subtitles: ['Book & Life', 'Ink & Page', 'Dream & Rise', 'Verse & Voice', 'Heart & Mind'],
    cards: [
      { label: '07 · Star', image: GALLERY_MEDIA_IMAGES[8], palette: { bg: '#EAECEF' } },
      { label: '08 · Crown', image: GALLERY_MEDIA_IMAGES[9], palette: { bg: '#F8EFE0' } },
      { label: '09 · Keepsake', image: GALLERY_MEDIA_IMAGES[0], palette: { bg: '#F4E9D8' } },
    ],
  },
];

export default function HeroSection({ celebrantName, isRevealed, onScrollToMemories }) {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const heroBgRef = useRef(null);
  const heroImgRef = useRef(null);
  const lineRefs = useRef([]);
  const badgeRefs = useRef([]);

  const workSectionRef = useRef(null);
  const workItemRefs = useRef([]);
  const ghostItemRefs = useRef([]);

  const [isReducedMotion, setIsReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Door-open Hero full-bleed image & typography reveal
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!isRevealed) {
        if (!isReducedMotion) {
          gsap.set(heroBgRef.current, { scale: 1.08, opacity: 0.55 });
          gsap.set(lineRefs.current, { yPercent: 112, opacity: 0 });
          gsap.set(badgeRefs.current, { y: 18, opacity: 0 });
        }
        return;
      }

      if (isReducedMotion) {
        gsap.set(heroBgRef.current, { scale: 1, opacity: 1 });
        gsap.set(lineRefs.current, { yPercent: 0, opacity: 1 });
        gsap.set(badgeRefs.current, { y: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to(heroBgRef.current, {
        scale: 1,
        opacity: 1,
        duration: 1.5,
        ease: 'power3.out',
      })
        .to(
          lineRefs.current,
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.15,
            stagger: 0.12,
          },
          '-=1.05'
        )
        .to(
          badgeRefs.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
          },
          '-=0.75'
        );
    }, heroRef);

    return () => ctx.revert();
  }, [isRevealed, isReducedMotion]);

  // Subtle pointer depth on full-bleed Hero photograph
  useEffect(() => {
    const hero = heroRef.current;
    const img = heroImgRef.current;
    if (!hero || !img) return undefined;
    if (window.matchMedia('(pointer: coarse)').matches || isReducedMotion) {
      return undefined;
    }

    const imgX = gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3.out' });
    const imgY = gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power3.out' });

    const handlePointerMove = (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      imgX(-nx * 18);
      imgY(-ny * 14);
    };

    const handlePointerLeave = () => {
      imgX(0);
      imgY(0);
    };

    hero.addEventListener('pointermove', handlePointerMove, { passive: true });
    hero.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      hero.removeEventListener('pointermove', handlePointerMove);
      hero.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isReducedMotion]);

  // Second Section: CodePen WbNepNG ScrollTrigger reveal choreography
  useEffect(() => {
    if (isReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const items = workItemRefs.current.filter(Boolean);
      const ghosts = ghostItemRefs.current.filter(Boolean);
      if (!items.length || !ghosts.length) return;

      gsap.set(items, {
        clipPath: 'inset(100% 0 0% 0)',
      });

      items.forEach((element, index) => {
        const ghost = ghosts[index];
        if (!ghost) return;

        const lines = element.querySelectorAll('[data-line]');
        const workImage = element.querySelector('[data-work="image"]');
        const videoContainers = element.querySelectorAll('[data-work="video"]');
        const overlay = element.querySelector('[data-work="item-overlay"]');

        if (workImage) {
          gsap.set(workImage, {
            scale: 1.4,
            yPercent: 10,
          });
        }

        const stStarting = {
          trigger: ghost,
          scrub: true,
          start: 'top bottom',
          end: 'top top',
        };

        gsap.to(element, {
          clipPath: 'inset(0% 0 0 0)',
          scrollTrigger: stStarting,
        });

        if (workImage) {
          gsap.to(workImage, {
            yPercent: 0,
            scale: 1.2,
            scrollTrigger: stStarting,
          });

          gsap.to(workImage, {
            filter: 'blur(10px)',
            opacity: 0.28,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: ghost,
              scrub: true,
              start: 'top top',
              end: '35% top',
            },
          });
        }

        if (lines.length) {
          gsap.from(lines, {
            yPercent: 125,
            rotate: 2.5,
            ease: 'power2.inOut',
            duration: 1.1,
            stagger: 0.03,
            scrollTrigger: {
              trigger: ghost,
              start: 'top 65%',
              toggleActions: 'play reverse restart reverse',
            },
          });
        }

        if (videoContainers.length) {
          gsap.from(videoContainers, {
            x: index % 2 === 0 ? '100vw' : '-100vw',
            stagger: 0.06,
            scrollTrigger: {
              trigger: ghost,
              scrub: true,
              start: 'top top',
              end: '50% top',
            },
          });
        }

        const stFinal = {
          trigger: ghost,
          scrub: true,
          start: '58% top',
          end: '88% top',
        };

        if (overlay) {
          gsap.fromTo(
            overlay,
            { opacity: 0 },
            {
              opacity: 1,
              scrollTrigger: stFinal,
            }
          );
        }

        if (videoContainers.length) {
          gsap.to(videoContainers, {
            yPercent: 15,
            scrollTrigger: stFinal,
          });
        }

        gsap.to(element, {
          filter: 'blur(1px)',
          scrollTrigger: stFinal,
        });
      });
    }, workSectionRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  const heroImageUrl = `${import.meta.env.BASE_URL}${HERO_ONLY_IMAGE}`;

  return (
    <div ref={rootRef} className="relative w-full">
      {/* =====================================================================
          1. Full-Image Sticky Hero (hero.jpg kept strictly in Hero section only)
          ===================================================================== */}
      <section
        ref={heroRef}
        aria-labelledby="hero-heading"
        className="sticky top-0 z-10 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#F5ECDD] px-6 pt-24 pb-8 sm:px-12 sm:pt-28 sm:pb-12"
      >
        {/* Full-Bleed Hero Photograph */}
        <div
          ref={heroBgRef}
          className="pointer-events-none absolute inset-0 origin-center overflow-hidden"
          aria-hidden="true"
        >
          <img
            ref={heroImgRef}
            src={heroImageUrl}
            alt=""
            className="h-full w-full scale-[1.04] object-cover object-[50%_22%]"
            fetchPriority="high"
          />
          {/* Warm cream readability scrim */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(250,245,236,0.82) 0%, rgba(250,245,236,0.44) 48%, rgba(250,245,236,0.12) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(250,245,236,0.42) 0%, transparent 28%, transparent 58%, rgba(244,235,221,0.78) 100%)',
            }}
          />
        </div>

        {/* Top Editorial Bar */}
        <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between border-b border-[#231B15]/15 pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C89B54]/65 bg-[#FFFDF8]/90 font-serif text-xl text-[#9E6E2D] shadow-sm backdrop-blur-sm">
              {celebrantName.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-sans text-[10px] font-semibold tracking-[0.26em] text-[#8A5A1E] uppercase">
                {CELEBRATION_META.edition}
              </p>
              <p className="font-sans text-[11px] font-medium text-[#4B3E33]">
                {CELEBRATION_META.location}
              </p>
            </div>
          </div>

          <div
            ref={(el) => {
              badgeRefs.current[0] = el;
            }}
            className="hidden items-center gap-2 rounded-full border border-[#C89B54]/45 bg-[#FFFDF8]/85 px-4 py-1.5 shadow-sm backdrop-blur-md sm:flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B47A30]" aria-hidden="true" />
            <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-[#231B15] uppercase">
              {CELEBRATION_META.dateLabel}
            </span>
          </div>
        </header>

        {/* Happy Birthday & Name Overlay on the Full Image */}
        <div className="relative z-20 mx-auto my-auto flex w-full max-w-7xl flex-col items-start justify-end py-6 text-left">
          <div
            ref={(el) => {
              badgeRefs.current[1] = el;
            }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#C89B54]/55 bg-[#FFFDF8]/85 px-4 py-1.5 shadow-[0_8px_24px_rgba(74,52,28,0.1)] backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C97A63]" aria-hidden="true" />
            <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-[#8A5A1E] uppercase">
              A Private Celebration
            </span>
          </div>

          <h1
            id="hero-heading"
            tabIndex={-1}
            className="font-serif text-[clamp(3.6rem,9.5vw,9rem)] leading-[1.08] font-normal tracking-normal text-[#231B15] drop-shadow-[0_2px_20px_rgba(255,253,248,0.85)] outline-none"
          >
            <span className="block overflow-hidden py-1">
              <span
                ref={(el) => {
                  lineRefs.current[0] = el;
                }}
                className="block"
              >
                Happy Birthday,
              </span>
            </span>
            <span className="block overflow-hidden pt-1 pb-3">
              <span
                ref={(el) => {
                  lineRefs.current[1] = el;
                }}
                className="block text-[#9A5E18]"
              >
                {celebrantName}.
              </span>
            </span>
          </h1>

          <div
            ref={(el) => {
              badgeRefs.current[2] = el;
            }}
            className="mt-4 max-w-md"
          >
            <p className="font-sans text-sm leading-relaxed font-medium text-[#3D3127] sm:text-base">
              Wishing you a year wrapped in golden light, quiet magic, and effortless joy.
            </p>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between pt-2">
          <span className="hidden font-sans text-[10px] font-semibold tracking-[0.24em] text-[#5C4E42] uppercase sm:inline">
            Chapter I — The Opening
          </span>

          <button
            type="button"
            onClick={onScrollToMemories}
            data-cursor="SCROLL"
            className="group mx-auto flex cursor-pointer flex-col items-center gap-2.5 sm:mx-0"
          >
            <span className="font-sans text-[10px] font-semibold tracking-[0.26em] text-[#7D5016] uppercase transition-colors group-hover:text-[#231B15]">
              Just Scroll It
            </span>
            <span className="relative flex h-9 w-px overflow-hidden bg-[#231B15]/20" aria-hidden="true">
              <span className="animate-scroll-line h-full w-full bg-[#9E6E2D]" />
            </span>
            <ArrowDown
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[#9E6E2D] transition-transform duration-300 group-hover:translate-y-1"
            />
          </button>

          <span className="hidden font-sans text-[10px] font-semibold tracking-[0.24em] text-[#5C4E42] uppercase sm:inline">
            Vol. 2026
          </span>
        </div>
      </section>

      {/* =====================================================================
          2. Second Section: CodePen WbNepNG Work Reveal Animation (with Real Photos/Video)
          ===================================================================== */}
      <section
        ref={workSectionRef}
        data-work="section"
        aria-label="Interactive hero celebration chapters"
        className="relative z-20 w-full"
      >
        {isReducedMotion ? (
          <div className="divide-y divide-[#231B15]/10">
            {HERO_CHAPTERS.map((chapter) => (
              <div
                key={chapter.id}
                style={{ backgroundColor: chapter.bgColor }}
                className="px-6 py-20 sm:px-12"
              >
                <div className="mx-auto max-w-7xl">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {chapter.cards.map((card) => (
                      <div
                        key={card.label}
                        className="aspect-[3/4] max-h-[46vh] overflow-hidden rounded-sm border border-[#C89B54]/35 bg-[#FFFDF8] p-2 shadow-md"
                      >
                        <EditorialArtwork
                          image={card.image}
                          video={card.video}
                          alt={card.label}
                          palette={card.palette}
                          className="h-full w-full rounded-[2px]"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <h2 className="font-serif text-5xl leading-none text-[#231B15] sm:text-7xl">
                      {chapter.titleTop}{' '}
                      <span style={{ color: chapter.accentColor }}>{chapter.titleAccent}</span>{' '}
                      {chapter.titleEnd}
                    </h2>
                    <div className="flex flex-col gap-1 font-sans text-xs tracking-[0.2em] text-[#66574A] uppercase">
                      {chapter.subtitles.map((sub) => (
                        <span key={sub}>{sub}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="hero-work-stage pointer-events-none">
              {HERO_CHAPTERS.map((chapter, idx) => (
                <div
                  key={chapter.id}
                  ref={(el) => {
                    workItemRefs.current[idx] = el;
                  }}
                  data-work="item"
                  style={{ backgroundColor: chapter.bgColor }}
                  className="hero-work-item"
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <div data-work="image" className="h-full w-full opacity-55">
                      <EditorialArtwork
                        image={chapter.backdropImage}
                        palette={chapter.backdropPalette}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="absolute inset-0 bg-[#FAF5EC]/45" />
                  </div>

                  <div className="relative z-10 flex w-full flex-col justify-around px-6 py-8 sm:px-12 sm:py-10">
                    <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-center gap-[2.5vw]">
                      {chapter.cards.map((card) => (
                        <div
                          key={card.label}
                          data-work="video"
                          className="aspect-[3/4] max-h-[46vh] flex-1 overflow-hidden rounded-sm border border-[#C89B54]/55 bg-[#FFFDF8] p-1.5 shadow-[0_24px_60px_rgba(74,52,28,0.18)] sm:p-2"
                        >
                          <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                            <EditorialArtwork
                              image={card.image}
                              video={card.video}
                              alt={card.label}
                              palette={card.palette}
                              className="animate-ambient-plate h-full w-full"
                            />
                            <span className="absolute bottom-2 left-3 rounded-full bg-[#FFFDF8]/90 px-2.5 py-0.5 font-sans text-[9px] font-medium tracking-[0.22em] text-[#5C4E42] uppercase shadow-sm backdrop-blur-sm">
                              {card.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="relative flex flex-col items-start justify-between gap-6 pt-4 sm:flex-row sm:items-end">
                      <div className="flex flex-col font-serif text-[clamp(3rem,8vw,7.4rem)] leading-[0.98] font-normal text-[#231B15] drop-shadow-[0_2px_18px_rgba(255,253,248,0.85)]">
                        <div className="hero-work-line-wrapper">
                          <div className="hero-work-line" data-line>
                            {chapter.titleTop}
                          </div>
                        </div>
                        <div className="hero-work-line-wrapper">
                          <div className="hero-work-line" data-line>
                            <span style={{ color: chapter.accentColor }}>
                              {chapter.titleAccent}{' '}
                            </span>
                            {chapter.titleEnd}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 pr-2 pb-1 font-sans text-[11px] font-semibold tracking-[0.22em] text-[#3D3127] uppercase drop-shadow-[0_1px_12px_rgba(255,253,248,0.85)] sm:text-right sm:text-xs">
                        {chapter.subtitles.map((sub) => (
                          <div key={sub} className="hero-work-line-wrapper">
                            <div className="hero-work-line" data-line>
                              {sub}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    data-work="item-overlay"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-[#F3E8D7] opacity-0"
                  />
                </div>
              ))}
            </div>

            <div className="pointer-events-none relative z-10" style={{ marginTop: '-100vh' }}>
              {HERO_CHAPTERS.map((chapter, idx) => (
                <div
                  key={`${chapter.id}-ghost`}
                  ref={(el) => {
                    ghostItemRefs.current[idx] = el;
                  }}
                  className="h-[300vh] w-full"
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
