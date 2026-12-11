import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass } from 'lucide-react';
import EditorialArtwork from './EditorialArtwork';
import { useClothLightbox } from './ClothLightbox';
import { GALLERY_MEMORIES } from '../data/celebrationData';

gsap.registerPlugin(ScrollTrigger);

export default function HorizontalGallery() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const artworkRefs = useRef([]);
  const progressRef = useRef(null);
  const { activeId, openCloth } = useClothLightbox();
  const [activeIndex, setActiveIndex] = useState(0);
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

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || isReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const cards = cardRefs.current.filter(Boolean);
      const artworks = artworkRefs.current.filter(Boolean);

      const skewSetters = cards.map((card) =>
        gsap.quickTo(card, 'skewX', { duration: 0.45, ease: 'power3.out' })
      );
      const tiltSetters = cards.map((card) =>
        gsap.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3.out' })
      );

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 96);

      const horizontalTween = gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, 1200)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            const skew = gsap.utils.clamp(-7.5, 7.5, velocity / -260);
            const rotY = gsap.utils.clamp(-6, 6, velocity / 340);
            skewSetters.forEach((setSkew) => setSkew(skew));
            tiltSetters.forEach((setRot) => setRot(rotY));

            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }

            const idx = Math.min(
              GALLERY_MEMORIES.length - 1,
              Math.floor(self.progress * GALLERY_MEMORIES.length)
            );
            setActiveIndex(idx);
          },
          onScrubComplete: () => {
            skewSetters.forEach((setSkew) => setSkew(0));
            tiltSetters.forEach((setRot) => setRot(0));
          },
        },
      });

      // Codrops-inspired inner frame parallax & focus scale driven by containerAnimation
      artworks.forEach((art) => {
        gsap.fromTo(
          art,
          { xPercent: -6, scale: 1.08 },
          {
            xPercent: 6,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: art,
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      return () => {
        horizontalTween.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  return (
    <section
      id="memories"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="relative overflow-hidden border-t border-[#231B15]/10 bg-[#F4EBDD] py-20 sm:py-24"
      style={{ perspective: '1200px' }}
    >
      {/* Subtle sunlit ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 50%, rgba(255,253,248,0.65) 0%, transparent 72%)',
        }}
      />

      {/* Section Header */}
      <div className="relative z-10 mx-auto mb-10 flex max-w-7xl flex-col justify-between gap-6 px-6 sm:mb-14 sm:flex-row sm:items-end sm:px-12">
        <div>
          <p className="font-sans text-[10px] font-medium tracking-[0.3em] text-[#9E6E2D] uppercase">
            Chapter II — Curated Archive
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-serif text-5xl font-normal tracking-normal text-[#231B15] sm:text-7xl"
          >
            Moments Kept in <span className="text-[#A96E24]">Amber</span>
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-[#C89B54]/35 bg-[#FFFDF8]/80 px-4 py-1.5 font-sans text-xs tracking-[0.18em] text-[#66574A] uppercase shadow-sm">
            <Compass className="h-3.5 w-3.5 text-[#B47A30]" aria-hidden="true" />
            <span>
              Plate {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(GALLERY_MEMORIES.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Memory Track (falls back to native swipe scroller on reduced motion) */}
      <div
        className={
          isReducedMotion
            ? 'no-scrollbar relative z-10 overflow-x-auto snap-x snap-mandatory'
            : 'relative z-10 overflow-visible'
        }
        tabIndex={isReducedMotion ? 0 : undefined}
        role={isReducedMotion ? 'region' : undefined}
        aria-label={isReducedMotion ? 'Memory gallery cards' : undefined}
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-8 px-6 pb-8 sm:gap-12 sm:px-12"
        >
          {GALLERY_MEMORIES.map((memory, idx) => (
            <article
              key={memory.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              data-cursor="MEMORY"
              style={{ transformStyle: 'preserve-3d' }}
              className="group relative flex w-[82vw] max-w-[410px] shrink-0 snap-center flex-col justify-between rounded-sm border border-[#C89B54]/30 bg-[#FFFDF8] p-4 shadow-[0_24px_60px_rgba(74,52,28,0.12)] transition-[border-color,box-shadow] duration-300 hover:border-[#B47A30] hover:shadow-[0_32px_75px_rgba(140,95,40,0.2)] sm:w-[400px] sm:p-5"
            >
              {/* Polaroid / Editorial Matte Frame */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-sans text-[10px] font-medium tracking-[0.22em] text-[#9E6E2D] uppercase">
                    {memory.index} · {memory.date}
                  </span>
                  <span className="font-sans text-[10px] tracking-[0.14em] text-[#66574A]">
                    {memory.location}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) =>
                    openCloth({
                      id: `gallery-${memory.id}`,
                      imagePath: memory.image,
                      label: memory.index,
                      title: memory.title,
                      originEl: e.currentTarget,
                    })
                  }
                  aria-label={`Expand ${memory.title}`}
                  data-cursor="UNFURL"
                  className={`block w-full cursor-pointer overflow-hidden rounded-[2px] border border-[#231B15]/10 bg-[#FAF5EC] p-2 text-left transition-opacity duration-200 ${
                    activeId === `gallery-${memory.id}` ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div
                    ref={(el) => {
                      artworkRefs.current[idx] = el;
                    }}
                    className="h-full w-full"
                  >
                    <EditorialArtwork
                      image={memory.image}
                      alt={memory.title}
                      palette={memory.palette}
                      className="pointer-events-none aspect-[4/5] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
              </div>

              {/* Editorial Caption */}
              <div className="mt-5 border-t border-[#231B15]/10 pt-4">
                <h3 className="font-serif text-3xl font-normal text-[#231B15] sm:text-4xl">
                  {memory.title}
                </h3>
                <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C4E42] sm:text-sm">
                  {memory.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Minimalist Golden Progress Line */}
      <div className="relative z-10 mx-auto mt-4 max-w-7xl px-6 sm:px-12">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#231B15]/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#C97A63] via-[#C89B54] to-[#8A5A1E]"
          />
        </div>
      </div>
    </section>
  );
}
