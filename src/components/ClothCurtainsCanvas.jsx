import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import gsap from 'gsap';

function createSilkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm cream & champagne silk base
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#FBF5EA');
  grad.addColorStop(0.28, '#EFE0CA');
  grad.addColorStop(0.54, '#FAF2E3');
  grad.addColorStop(0.8, '#E9D6BA');
  grad.addColorStop(1, '#F7ECDA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle silk weave striations
  for (let x = 0; x < 512; x += 4) {
    const alpha = 0.025 + Math.sin(x * 0.14) * 0.018;
    ctx.fillStyle = x % 8 === 0 ? `rgba(255,253,248,${alpha + 0.02})` : `rgba(170,132,86,${alpha})`;
    ctx.fillRect(x, 0, 2, 512);
  }
  for (let y = 0; y < 512; y += 6) {
    ctx.fillStyle = 'rgba(255,250,240,0.03)';
    ctx.fillRect(0, y, 512, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Smooth organic 3D wind noise matching Codrops 3DClothSlideshow Wind.js flowfield feel
function sampleWindNoise(x, y, t) {
  return (
    Math.sin(x * 0.48 + t * 1.4) * 0.5 +
    Math.cos(y * 0.42 - t * 1.15) * 0.35 +
    Math.sin((x + y) * 0.32 + t * 1.85) * 0.25
  );
}

function buildClothCurtain({
  world,
  material,
  cols,
  rows,
  width,
  height,
  offsetX,
  offsetY,
  anchorSide,
}) {
  const geo = new THREE.PlaneGeometry(width, height, cols, rows);
  const mesh = new THREE.Mesh(geo, material);

  const posAttr = geo.attributes.position;
  const totalParticles = posAttr.count;
  const totalMass = 2.4;
  const mass = totalMass / Math.max(1, cols * rows);
  const particleShape = new CANNON.Particle();

  const stitches = [];
  const topAnchors = [];

  for (let i = 0; i < totalParticles; i += 1) {
    const x = posAttr.getX(i) + offsetX;
    const y = posAttr.getY(i) + offsetY;
    const z = Math.sin((i % (cols + 1)) * 0.7) * 6;

    const body = new CANNON.Body({
      mass,
      linearDamping: 0.76,
      position: new CANNON.Vec3(x, y, z),
      shape: particleShape,
    });
    stitches.push(body);
    world.addBody(body);
  }

  const connect = (i, j) => {
    const constraint = new CANNON.DistanceConstraint(stitches[i], stitches[j]);
    world.addConstraint(constraint);
  };

  // Connect grid springs and pin top row (row === 0) just like Codrops Cloth.js
  for (let i = 0; i < totalParticles; i += 1) {
    const col = i % (cols + 1);
    const row = Math.floor(i / (cols + 1));

    if (col < cols) connect(i, i + 1);
    if (row < rows) connect(i, i + cols + 1);

    if (row === 0) {
      const anchorPos = stitches[i].position.clone();
      const anchor = new CANNON.Body({
        mass: 0,
        position: anchorPos,
        shape: particleShape,
      });
      world.addBody(anchor);
      world.addConstraint(new CANNON.DistanceConstraint(stitches[i], anchor));
      topAnchors.push({ anchor, initialX: anchorPos.x, col });
    }
  }

  return {
    geo,
    mesh,
    stitches,
    topAnchors,
    cols,
    rows,
    anchorSide,
    width,
  };
}

export default function ClothCurtainsCanvas({ isUnwrapping, onReady }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    parting: false,
    gustStrength: 0,
    leftPartOffset: 0,
    rightPartOffset: 0,
    opacity: 1,
  });

  useEffect(() => {
    if (!isUnwrapping) return;
    const state = stateRef.current;
    state.parting = true;

    const tl = gsap.timeline();
    tl.to(state, {
      gustStrength: 1,
      duration: 0.45,
      ease: 'power2.out',
    })
      .to(
        state,
        {
          leftPartOffset: -window.innerWidth * 0.94,
          rightPartOffset: window.innerWidth * 0.94,
          duration: 1.55,
          ease: 'power3.inOut',
        },
        0.05
      )
      .to(
        state,
        {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        1.1
      );

    return () => tl.kill();
  }, [isUnwrapping]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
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
      return undefined;
    }

    const W = window.innerWidth;
    const H = window.innerHeight;
    const perspective = 800;
    const fov = 2 * Math.atan(H / 2 / perspective) * (180 / Math.PI);

    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, W / H, 1, 3000);
    camera.position.set(0, 0, perspective);

    // Warm sunlit lighting for cream satin cloth highlights
    const ambientLight = new THREE.AmbientLight(0xfff5e4, 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.9);
    keyLight.position.set(-340, 380, 620);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6c38d, 0.95);
    fillLight.position.set(420, -220, 480);
    scene.add(fillLight);

    const silkTexture = createSilkTexture();
    const clothMaterial = new THREE.MeshPhysicalMaterial({
      map: silkTexture,
      color: new THREE.Color('#F5E8D4'),
      roughness: 0.35,
      metalness: 0.05,
      sheen: 1.0,
      sheenRoughness: 0.36,
      sheenColor: new THREE.Color('#FFFBF2'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });

    // Cannon-es Physics World matching Codrops Scene.js + Cloth.js
    const world = new CANNON.World();
    world.gravity.set(0, -680, 0);

    const isMobile = W < 640;
    const cols = isMobile ? 10 : 14;
    const rows = isMobile ? 12 : 16;
    // Oversized dimensions so the curtains always cover 100% full screen edge-to-edge
    const curtainW = W * 0.78;
    const curtainH = H * 1.45;
    const offsetY = H * 0.14;

    const leftCurtain = buildClothCurtain({
      world,
      material: clothMaterial,
      cols,
      rows,
      width: curtainW,
      height: curtainH,
      offsetX: -W * 0.36,
      offsetY,
      anchorSide: 'left',
    });

    const rightCurtain = buildClothCurtain({
      world,
      material: clothMaterial,
      cols,
      rows,
      width: curtainW,
      height: curtainH,
      offsetX: W * 0.36,
      offsetY,
      anchorSide: 'right',
    });

    scene.add(leftCurtain.mesh);
    scene.add(rightCurtain.mesh);

    const windDir = { x: 0.25, y: 0.04, z: -0.38 };
    const handlePointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = -(e.clientY / window.innerHeight) + 0.5;
      gsap.to(windDir, {
        duration: 0.35,
        x: nx * 1.2,
        y: ny * 0.6,
        overwrite: 'auto',
      });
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

    onReady?.();

    const clock = new THREE.Clock();
    const forceVec = new CANNON.Vec3();
    let rafId = 0;

    const applyClothWindAndSync = (curtain, time, partOffset, sideSign) => {
      const { geo, stitches, topAnchors, cols: cCount } = curtain;
      const posAttr = geo.attributes.position;
      const { parting, gustStrength } = stateRef.current;

      // Sweep top curtain rod anchors outward while gathering folds
      for (let k = 0; k < topAnchors.length; k += 1) {
        const { anchor, initialX, col } = topAnchors[k];
        const gatherCompression = parting ? 0.55 : 1;
        const normalizedCol = col / cCount - 0.5;
        const gatheredX =
          initialX * gatherCompression +
          (sideSign < 0 ? -curtain.width * 0.22 * (1 - gatherCompression) : curtain.width * 0.22 * (1 - gatherCompression)) +
          normalizedCol * 22 * (1 - gatherCompression) +
          partOffset;
        anchor.position.x = gatheredX;
      }

      const baseWindForce = 18 + gustStrength * 115;

      for (let i = 0; i < posAttr.count; i += 1) {
        const col = i % (cCount + 1);
        const row = Math.floor(i / (cCount + 1));
        const stitch = stitches[i];

        const n = sampleWindNoise(row * 0.35, col * 0.35, time);
        const gustX = parting ? sideSign * gustStrength * 95 : 0;
        const gustZ = parting ? -gustStrength * 65 * (row / curtain.rows) : 0;

        forceVec.set(
          windDir.x * baseWindForce * n + gustX,
          windDir.y * baseWindForce * 0.35 * n,
          windDir.z * baseWindForce * (0.65 + n * 0.5) + gustZ
        );
        stitch.applyForce(forceVec, CANNON.Vec3.ZERO);

        posAttr.setXYZ(i, stitch.position.x, stitch.position.y, stitch.position.z);
      }

      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    };

    const animate = () => {
      const time = clock.getElapsedTime() * 1.4;
      world.step(1 / 60);

      applyClothWindAndSync(leftCurtain, time, stateRef.current.leftPartOffset, -1);
      applyClothWindAndSync(rightCurtain, time + 1.3, stateRef.current.rightPartOffset, 1);

      clothMaterial.opacity = stateRef.current.opacity;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      leftCurtain.geo.dispose();
      rightCurtain.geo.dispose();
      clothMaterial.dispose();
      silkTexture.dispose();
      renderer.dispose();
    };
  }, [onReady]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}
