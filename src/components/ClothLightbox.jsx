import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import gsap from 'gsap';
import { X } from 'lucide-react';
import { useAudioEngine } from './AudioController';

const ClothLightboxContext = createContext(null);

export function useClothLightbox() {
  const ctx = useContext(ClothLightboxContext);
  if (!ctx) {
    throw new Error('useClothLightbox must be used inside ClothLightboxProvider');
  }
  return ctx;
}

export function ClothLightboxProvider({ children, onLockScroll }) {
  const [activeRequest, setActiveRequest] = useState(null);
  const { playTickSound } = useAudioEngine();
  const onLockScrollRef = useRef(onLockScroll);
  onLockScrollRef.current = onLockScroll;

  useEffect(() => {
    return () => {
      onLockScrollRef.current?.(false);
    };
  }, []);

  const openCloth = useCallback(
    ({ id, imagePath, label = '', title = '', originEl, onClose }) => {
      if (!imagePath || !originEl) return;
      playTickSound();
      onLockScrollRef.current?.(true);

      setActiveRequest({
        id,
        imagePath,
        label,
        title,
        getOriginRect: () => {
          const imgEl = originEl.querySelector('img');
          return (imgEl || originEl).getBoundingClientRect();
        },
        getOriginImageEl: () => originEl.querySelector('img') || null,
        returnFocusEl: originEl,
        onClose,
      });
    },
    [playTickSound]
  );

  const handleCloseComplete = useCallback(() => {
    setActiveRequest((prev) => {
      prev?.onClose?.();
      onLockScrollRef.current?.(false);
      if (prev?.returnFocusEl && typeof prev.returnFocusEl.focus === 'function') {
        window.requestAnimationFrame(() => {
          prev.returnFocusEl.focus({ preventScroll: true });
        });
      }
      return null;
    });
  }, []);

  const value = {
    activeId: activeRequest?.id || null,
    openCloth,
  };

  return (
    <ClothLightboxContext.Provider value={value}>
      {children}
      {activeRequest &&
        typeof document !== 'undefined' &&
        createPortal(
          <ClothLightbox
            key={activeRequest.id}
            item={{ label: activeRequest.label, title: activeRequest.title }}
            imagePath={activeRequest.imagePath}
            getOriginRect={activeRequest.getOriginRect}
            getOriginImageEl={activeRequest.getOriginImageEl}
            onCloseComplete={handleCloseComplete}
          />,
          document.body
        )}
    </ClothLightboxContext.Provider>
  );
}

export default function ClothLightbox({
  item,
  imagePath,
  getOriginRect,
  getOriginImageEl,
  onCloseComplete,
}) {
  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const canvasRef = useRef(null);
  const fallbackCardRef = useRef(null);
  const uiRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [isClosing, setIsClosing] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const closeFnRef = useRef(null);
  const getOriginRectRef = useRef(getOriginRect);
  const getOriginImageElRef = useRef(getOriginImageEl);
  const onCloseCompleteRef = useRef(onCloseComplete);
  getOriginRectRef.current = getOriginRect;
  getOriginImageElRef.current = getOriginImageEl;
  onCloseCompleteRef.current = onCloseComplete;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const base = import.meta.env.BASE_URL || '/';
    const resolvedUrl = `${base}${imagePath.replace(/^\/+/, '')}`;
    const startRect = getOriginRectRef.current?.();

    if (!startRect || startRect.width === 0 || startRect.height === 0) {
      onCloseCompleteRef.current?.();
      return undefined;
    }

    const computeTargetRect = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxH = vh * 0.72;
      const maxW = vw * 0.84;
      let targetW = Math.min(maxW, 480);
      let targetH = targetW * 1.25;
      if (targetH > maxH) {
        targetH = maxH;
        targetW = targetH / 1.25;
      }
      return {
        left: (vw - targetW) / 2,
        top: (vh - targetH) / 2 - vh * 0.02,
        width: targetW,
        height: targetH,
      };
    };

    const targetRect = computeTargetRect();

    const runFallbackAnimation = () => {
      setUseFallback(true);
      const card = fallbackCardRef.current;
      const backdrop = backdropRef.current;
      const ui = uiRef.current;
      if (!card || !backdrop) return undefined;

      const dx = startRect.left + startRect.width / 2 - (targetRect.left + targetRect.width / 2);
      const dy = startRect.top + startRect.height / 2 - (targetRect.top + targetRect.height / 2);
      const sx = startRect.width / targetRect.width;
      const sy = startRect.height / targetRect.height;

      gsap.set(card, {
        width: targetRect.width,
        height: targetRect.height,
        left: targetRect.left,
        top: targetRect.top,
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
      });

      gsap.to(backdrop, { opacity: 1, duration: prefersReduced ? 0.2 : 0.45, ease: 'power2.out' });
      gsap.to(card, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: prefersReduced ? 0.25 : 0.7,
        ease: 'power3.out',
      });
      if (ui) {
        gsap.fromTo(ui, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, delay: 0.25 });
      }

      closeFnRef.current = () => {
        const endRect = getOriginRectRef.current?.() || startRect;
        const endDx =
          endRect.left + endRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const endDy =
          endRect.top + endRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const endSx = endRect.width / targetRect.width;
        const endSy = endRect.height / targetRect.height;

        if (ui) gsap.to(ui, { opacity: 0, duration: 0.18 });
        gsap.to(backdrop, { opacity: 0, duration: prefersReduced ? 0.2 : 0.48, ease: 'power2.in' });
        gsap.to(card, {
          x: endDx,
          y: endDy,
          scaleX: endSx,
          scaleY: endSy,
          duration: prefersReduced ? 0.22 : 0.65,
          ease: 'power3.inOut',
          onComplete: () => onCloseCompleteRef.current?.(),
        });
      };
      return undefined;
    };

    if (prefersReduced) {
      return runFallbackAnimation();
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return runFallbackAnimation();
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return runFallbackAnimation();
    }

    const W = window.innerWidth;
    const H = window.innerHeight;
    const perspective = 900;
    const fov = 2 * Math.atan(H / 2 / perspective) * (180 / Math.PI);

    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, W / H, 1, 4000);
    camera.position.set(0, 0, perspective);

    const ambient = new THREE.AmbientLight(0xfff6e8, 1.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.15);
    keyLight.position.set(-280, 360, 620);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe5c189, 0.65);
    rimLight.position.set(320, -240, 420);
    scene.add(rimLight);

    const cols = 26;
    const rows = 32;
    const geo = new THREE.PlaneGeometry(1, 1, cols, rows);
    const posAttr = geo.attributes.position;
    const basePos = new Float32Array(posAttr.array.length);
    basePos.set(posAttr.array);

    const uvAttr = geo.attributes.uv;
    const baseUv = new Float32Array(uvAttr.array.length);
    baseUv.set(uvAttr.array);

    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FAF5EC'),
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.85,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color('#FFFBF0'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });

    const mesh = new THREE.Mesh(geo, material);
    scene.add(mesh);

    let disposed = false;
    let textureRef = null;
    const applyCoverUVs = (imgW, imgH, meshW, meshH) => {
      const screenRatio = meshW / meshH;
      const imageRatio = imgW / imgH;
      const rx = screenRatio < imageRatio ? (meshW / meshH) / (imgW / imgH) : 1;
      const ry = screenRatio < imageRatio ? 1 : (meshH / meshW) / (imgH / imgW);
      const offsetX = (1 - rx) * 0.5;
      const offsetY = (1 - ry) * 0.78;

      for (let i = 0; i < uvAttr.count; i += 1) {
        const u = baseUv[i * 2];
        const v = baseUv[i * 2 + 1];
        uvAttr.setXY(i, u * rx + offsetX, v * ry + offsetY);
      }
      uvAttr.needsUpdate = true;
    };

    const existingImg = getOriginImageElRef.current?.();
    if (existingImg && existingImg.complete && existingImg.naturalWidth > 0) {
      const tex = new THREE.Texture(existingImg);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      textureRef = tex;
      material.map = tex;
      material.color.set('#FFFFFF');
      material.needsUpdate = true;
      applyCoverUVs(
        existingImg.naturalWidth,
        existingImg.naturalHeight,
        targetRect.width,
        targetRect.height
      );
    } else {
      const loader = new THREE.TextureLoader();
      loader.load(
        resolvedUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          textureRef = tex;
          material.map = tex;
          material.color.set('#FFFFFF');
          material.needsUpdate = true;
          if (tex.image) {
            applyCoverUVs(tex.image.width, tex.image.height, targetRect.width, targetRect.height);
          }
        },
        undefined,
        () => {}
      );
    }

    const animState = {
      left: startRect.left,
      top: startRect.top,
      width: startRect.width,
      height: startRect.height,
      wave: 0,
    };

    gsap.to(backdropRef.current, { opacity: 1, duration: 0.55, ease: 'power2.out' });

    const expandTl = gsap.timeline();
    expandTl
      .to(animState, {
        left: targetRect.left,
        top: targetRect.top,
        width: targetRect.width,
        height: targetRect.height,
        duration: 0.92,
        ease: 'power3.inOut',
      })
      .to(
        animState,
        {
          wave: 1,
          duration: 0.36,
          ease: 'power2.out',
        },
        0
      )
      .to(
        animState,
        {
          wave: 0.14,
          duration: 0.7,
          ease: 'power2.out',
        },
        0.36
      );

    if (uiRef.current) {
      gsap.fromTo(
        uiRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, delay: 0.55, ease: 'power2.out' }
      );
    }

    const pointerWave = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      gsap.to(pointerWave, { x: nx, y: ny, duration: 0.5, ease: 'power2.out' });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const nW = window.innerWidth;
      const nH = window.innerHeight;
      camera.aspect = nW / nH;
      camera.fov = 2 * Math.atan(nH / 2 / perspective) * (180 / Math.PI);
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    };
    window.addEventListener('resize', handleResize);

    closeFnRef.current = () => {
      const endRect = getOriginRectRef.current?.() || startRect;
      expandTl.kill();

      if (uiRef.current) {
        gsap.to(uiRef.current, { opacity: 0, y: 10, duration: 0.2, ease: 'power2.in' });
      }
      gsap.to(backdropRef.current, { opacity: 0, duration: 0.65, ease: 'power2.in' });

      const closeTl = gsap.timeline({
        onComplete: () => onCloseCompleteRef.current?.(),
      });
      closeTl
        .to(animState, {
          wave: 0.95,
          duration: 0.28,
          ease: 'power2.out',
        })
        .to(
          animState,
          {
            left: endRect.left,
            top: endRect.top,
            width: endRect.width,
            height: endRect.height,
            duration: 0.85,
            ease: 'power3.inOut',
          },
          0.04
        )
        .to(
          animState,
          {
            wave: 0,
            duration: 0.42,
            ease: 'power2.inOut',
          },
          0.48
        );
    };

    const clock = new THREE.Clock();
    let rafId = 0;

    const renderLoop = () => {
      const t = clock.getElapsedTime() * 2.4;
      const nW = window.innerWidth;
      const nH = window.innerHeight;

      const cx = animState.left + animState.width * 0.5 - nW * 0.5;
      const cy = nH * 0.5 - (animState.top + animState.height * 0.5);

      const waveAmp = animState.wave;

      for (let i = 0; i < posAttr.count; i += 1) {
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1];

        const distFromCenter = Math.hypot(bx, by);
        const ripple =
          Math.sin(bx * 6.5 - t * 1.6) * Math.cos(by * 5.2 + t * 1.15) * 44 * waveAmp;
        const cornerLagZ =
          (bx * bx + by * by) * 68 * waveAmp +
          Math.sin((bx + by) * 4.5 + t * 1.4) * 18 * waveAmp;
        const gentleSway =
          Math.sin(bx * 3.8 + t * 0.9 + pointerWave.x * 2.5) * 9 * Math.min(1, waveAmp * 4);

        const vx = bx * animState.width + Math.sin(by * 4.0 + t) * 8 * waveAmp * distFromCenter;
        const vy = by * animState.height + Math.cos(bx * 4.0 - t) * 8 * waveAmp * distFromCenter;
        const vz = ripple + cornerLagZ + gentleSway;

        posAttr.setXYZ(i, vx, vy, vz);
      }

      posAttr.needsUpdate = true;
      geo.computeVertexNormals();

      mesh.position.set(cx, cy, 0);
      mesh.rotation.y = pointerWave.x * 0.14 * (1 - Math.max(0, waveAmp - 0.25));
      mesh.rotation.x = pointerWave.y * 0.1 * (1 - Math.max(0, waveAmp - 0.25));

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    closeBtnRef.current?.focus({ preventScroll: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      expandTl.kill();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      geo.dispose();
      material.dispose();
      if (textureRef) textureRef.dispose();
      renderer.dispose();
    };
  }, [imagePath]);

  const triggerClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    closeFnRef.current?.();
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const base = import.meta.env.BASE_URL || '/';
  const resolvedUrl = `${base}${imagePath.replace(/^\/+/, '')}`;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title || `Memory Plate ${item.label}`}
      className="fixed inset-0 z-[55] flex items-center justify-center"
    >
      <div
        ref={backdropRef}
        onClick={triggerClose}
        className="absolute inset-0 bg-[#231B15]/55 opacity-0 backdrop-blur-md"
      />

      {!useFallback && (
        <canvas
          ref={canvasRef}
          onClick={triggerClose}
          className="relative z-10 h-full w-full cursor-pointer"
        />
      )}

      {useFallback && (
        <div
          ref={fallbackCardRef}
          onClick={triggerClose}
          className="fixed z-10 cursor-pointer overflow-hidden rounded-sm border border-[#C89B54]/50 bg-[#FFFDF8] p-2 shadow-2xl"
        >
          <img
            src={resolvedUrl}
            alt={item.title || `Memory plate ${item.label}`}
            className="h-full w-full rounded-[2px] object-cover object-[50%_22%]"
          />
        </div>
      )}

      <div
        ref={uiRef}
        className="pointer-events-none fixed inset-x-0 bottom-7 z-20 flex flex-col items-center gap-3 px-6 opacity-0 sm:bottom-10"
      >
        <div className="pointer-events-auto flex max-w-[90vw] items-center gap-4 rounded-full border border-[#C89B54]/55 bg-[#FFFDF8]/92 px-5 py-2.5 shadow-[0_18px_45px_rgba(35,27,21,0.28)] backdrop-blur-md">
          {(item.label || item.title) && (
            <>
              <span className="truncate font-sans text-[10px] font-semibold tracking-[0.22em] text-[#8A5A1E] uppercase">
                {item.title || `Plate ${item.label}`}
              </span>
              <span className="h-3 w-px shrink-0 bg-[#231B15]/15" aria-hidden="true" />
            </>
          )}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={triggerClose}
            aria-label="Close expanded memory"
            data-cursor="CLOSE"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-sans text-[10px] font-semibold tracking-[0.22em] text-[#231B15] uppercase transition-colors hover:text-[#9C4838]"
          >
            <span>Fold Back</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
