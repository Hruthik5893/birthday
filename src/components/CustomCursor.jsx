import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const SPARKLE_COLORS = [
  '200, 155, 84',   // honey gold
  '223, 190, 132',  // champagne
  '201, 122, 99',   // warm rose blush
  '255, 244, 214',  // starlight cream
  '180, 125, 48',   // burnished amber
];

function drawFourPointStar(ctx, x, y, outerR, innerR, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function CustomCursor() {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [cursorLabel, setCursorLabel] = useState('');
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!canvas || !dot || !ring) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });

    const particles = [];
    const pointer = { x: -200, y: -200, glowX: -200, glowY: -200, active: false };
    let lastSpawnX = -200;
    let lastSpawnY = -200;
    let visible = false;
    let rafId = 0;

    const spawnSparkle = (x, y, speedScale = 1, burst = false) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = (burst ? 1.2 + Math.random() * 2.6 : 0.25 + Math.random() * 0.9) * speedScale;
      const isStar = Math.random() > 0.32;
      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 6 : 14),
        y: y + (Math.random() - 0.5) * (burst ? 6 : 14),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.45 : 0.28),
        size: isStar ? 3.5 + Math.random() * 5.2 : 1.5 + Math.random() * 2.4,
        alpha: 0.95,
        decay: burst ? 0.02 + Math.random() * 0.018 : 0.018 + Math.random() * 0.016,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.09,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        isStar,
        twinklePhase: Math.random() * Math.PI * 2,
      });
      if (particles.length > 160) {
        particles.splice(0, particles.length - 160);
      }
    };

    const emitTrailAt = (x, y) => {
      const dist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (dist > 8) {
        const count = dist > 45 ? 3 : 2;
        for (let k = 0; k < count; k += 1) {
          spawnSparkle(x, y, 1, false);
        }
        lastSpawnX = x;
        lastSpawnY = y;
      }
    };

    const renderLoop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (pointer.active) {
        pointer.glowX += (pointer.x - pointer.glowX) * 0.18;
        pointer.glowY += (pointer.y - pointer.glowY) * 0.18;

        // Warm golden cursor & touch lighting aura
        const grad = ctx.createRadialGradient(
          pointer.glowX,
          pointer.glowY,
          2,
          pointer.glowX,
          pointer.glowY,
          155
        );
        grad.addColorStop(0, 'rgba(255, 245, 214, 0.44)');
        grad.addColorStop(0.32, 'rgba(223, 190, 132, 0.22)');
        grad.addColorStop(0.68, 'rgba(201, 122, 99, 0.08)');
        grad.addColorStop(1, 'rgba(250, 245, 236, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.glowX, pointer.glowY, 155, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.012;
        p.rotation += p.rotSpeed;
        p.twinklePhase += 0.22;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(p.twinklePhase);
        const alpha = Math.max(0, p.alpha * twinkle);

        ctx.shadowColor = `rgba(${p.color}, ${alpha * 0.9})`;
        ctx.shadowBlur = p.isStar ? 10 : 6;
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;

        if (p.isStar) {
          drawFourPointStar(ctx, p.x, p.y, p.size, p.size * 0.3, p.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    const handleMove = (e) => {
      const isTouch = e.pointerType === 'touch';
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      emitTrailAt(e.clientX, e.clientY);

      if (isTouch || isCoarse) return;

      if (!visible) {
        visible = true;
        pointer.glowX = e.clientX;
        pointer.glowY = e.clientY;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
      }

      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const target = e.target instanceof Element ? e.target.closest('[data-cursor], button, a') : null;
      if (target) {
        const label = target.getAttribute('data-cursor') || '';
        setCursorLabel(label);
        setIsActive(true);
      } else {
        setCursorLabel('');
        setIsActive(false);
      }
    };

    const handleDown = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.glowX = e.clientX;
      pointer.glowY = e.clientY;
      pointer.active = true;
      lastSpawnX = e.clientX;
      lastSpawnY = e.clientY;

      for (let i = 0; i < 12; i += 1) {
        spawnSparkle(e.clientX, e.clientY, 1.25, true);
      }
    };

    const handlePointerUpOrCancel = (e) => {
      if (e.pointerType === 'touch' || isCoarse) {
        pointer.active = false;
      }
    };

    // Native touch listeners guarantee smooth continuous sparkles while dragging during scroll on mobile
    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.glowX = touch.clientX;
      pointer.glowY = touch.clientY;
      pointer.active = true;
      lastSpawnX = touch.clientX;
      lastSpawnY = touch.clientY;

      for (let i = 0; i < 10; i += 1) {
        spawnSparkle(touch.clientX, touch.clientY, 1.2, true);
      }
    };

    const handleTouchMove = (e) => {
      for (let i = 0; i < e.touches.length; i += 1) {
        const touch = e.touches[i];
        if (i === 0) {
          pointer.x = touch.clientX;
          pointer.y = touch.clientY;
          pointer.active = true;
        }
        emitTrailAt(touch.clientX, touch.clientY);
      }
    };

    const handleTouchEnd = (e) => {
      if (e.touches.length === 0) {
        pointer.active = false;
      }
    };

    const handleLeave = () => {
      visible = false;
      pointer.active = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUpOrCancel, { passive: true });
    window.addEventListener('pointercancel', handlePointerUpOrCancel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handlePointerUpOrCancel);
      window.removeEventListener('pointercancel', handlePointerUpOrCancel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 h-full w-full" />
      <div className="custom-cursor-reticle">
        <div
          ref={ringRef}
          className={`fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,box-shadow] duration-200 ${
            isActive
              ? 'h-16 w-16 border-[#9D6B29]/75 bg-[#FFF9EE]/75 shadow-[0_0_24px_rgba(200,155,84,0.38)] backdrop-blur-[3px]'
              : 'h-8 w-8 border-[#8A5A1E]/40 bg-[#FFFDF8]/15 shadow-[0_0_16px_rgba(223,190,132,0.28)]'
          }`}
        >
          {cursorLabel && (
            <span className="font-sans text-[8px] font-semibold tracking-[0.22em] text-[#5B3B13] uppercase">
              {cursorLabel}
            </span>
          )}
        </div>
        <div
          ref={dotRef}
          className={`fixed top-0 left-0 rounded-full bg-[#B47A30] shadow-[0_0_10px_rgba(200,155,84,0.85)] transition-transform duration-150 ${
            isActive ? 'h-1.5 w-1.5 scale-0' : 'h-2 w-2 scale-100'
          }`}
        />
      </div>
    </div>
  );
}
