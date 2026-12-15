import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useMedia';
import { useTheme, type Theme } from '../lib/theme';
import { detectSoftwareGl, scheduleAfterDraw } from '../lib/webgl';

export type FieldVariant = 'net' | 'dots' | 'contours' | 'constellation' | 'horizon';

interface SectionFieldProps {
  variant: FieldVariant;
}

/* =========================================================
   Variant 1: 3D Interactive NET (Real Three.js WebGL)
   Dark:  Charcoal (#101114) · Moonlit Silver (#C8D0DF) · Signal Red (#E12D39)
   Light: Warm Biscuit (#EFE6D8) · Espresso (#3A2E24) · Lacquer Red (#C9222E)
   ========================================================= */
function mountThreeNet(
  container: HTMLDivElement,
  isVisibleRef: { current: boolean },
  theme: Theme
): () => void {
  const isLight = theme === 'light';
  const isSoftwareGl = detectSoftwareGl();
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(isLight ? 0xefe6d8 : 0x101114, isLight ? 0.018 : 0.022);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 160);
  camera.position.set(0, 0, 34);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width, height);
  renderer.setClearColor(isLight ? 0xefe6d8 : 0x101114, 0);
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  /* Generate 3D floating network nodes */
  const NODE_COUNT = 64;
  const SPREAD_X = 44;
  const SPREAD_Y = 24;
  const SPREAD_Z = 22;
  const MAX_DIST = 11.2;
  const MAX_DIST_SQ = MAX_DIST * MAX_DIST;

  const basePositions = new Float32Array(NODE_COUNT * 3);
  const nodePositions = new Float32Array(NODE_COUNT * 3);
  const nodePhases = new Float32Array(NODE_COUNT * 3);
  const nodeColors = new Float32Array(NODE_COUNT * 3);
  const nodeIsSignal = new Uint8Array(NODE_COUNT);

  const primaryColor = new THREE.Color(isLight ? 0x3a2e24 : 0xc4ccd9);
  const secondaryColor = new THREE.Color(isLight ? 0x8c7a69 : 0x6e7687);
  const signalRed = new THREE.Color(isLight ? 0xc9222e : 0xe12d39);

  for (let i = 0; i < NODE_COUNT; i++) {
    const i3 = i * 3;
    const x = (Math.random() - 0.5) * SPREAD_X;
    const y = (Math.random() - 0.5) * SPREAD_Y;
    const z = (Math.random() - 0.5) * SPREAD_Z;
    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;
    nodePositions[i3] = x;
    nodePositions[i3 + 1] = y;
    nodePositions[i3 + 2] = z;

    nodePhases[i3] = Math.random() * Math.PI * 2;
    nodePhases[i3 + 1] = Math.random() * Math.PI * 2;
    nodePhases[i3 + 2] = 0.4 + Math.random() * 0.6;

    /* Selective Signal Red nodes (~20%) amplifying the architectural silver/charcoal field */
    const isRed = i % 5 === 0;
    nodeIsSignal[i] = isRed ? 1 : 0;
    const c = isRed ? signalRed : i % 2 === 0 ? primaryColor : secondaryColor;
    nodeColors[i3] = c.r;
    nodeColors[i3 + 1] = c.g;
    nodeColors[i3 + 2] = c.b;
  }

  /* Procedural circular soft dot sprite texture */
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sCtx = spriteCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.38, 'rgba(255,255,255,0.84)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 64, 64);
  }
  const dotTexture = new THREE.CanvasTexture(spriteCanvas);
  dotTexture.colorSpace = THREE.SRGBColorSpace;

  const pointsGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(nodePositions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  pointsGeo.setAttribute('position', posAttr);
  pointsGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

  const pointsMat = new THREE.PointsMaterial({
    size: isLight ? 0.68 : 0.72,
    map: dotTexture,
    vertexColors: true,
    transparent: true,
    opacity: isLight ? 0.66 : 0.86,
    depthWrite: false,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
  group.add(pointsMesh);

  /* Pre-allocated dynamic line segments buffer */
  const MAX_SEGMENTS = (NODE_COUNT * (NODE_COUNT - 1)) / 2;
  const linePositions = new Float32Array(MAX_SEGMENTS * 6);
  const lineColors = new Float32Array(MAX_SEGMENTS * 6);
  const linesGeo = new THREE.BufferGeometry();
  const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
  const lineColAttr = new THREE.BufferAttribute(lineColors, 3);
  linePosAttr.setUsage(THREE.DynamicDrawUsage);
  lineColAttr.setUsage(THREE.DynamicDrawUsage);
  linesGeo.setAttribute('position', linePosAttr);
  linesGeo.setAttribute('color', lineColAttr);

  const linesMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: isLight ? 0.24 : 0.34,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    depthWrite: false,
  });
  const linesMesh = new THREE.LineSegments(linesGeo, linesMat);
  group.add(linesMesh);

  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 320);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  const clock = new THREE.Clock();
  let disposed = false;
  let rafId = 0;
  let timerId = 0;

  const lightFadeBase = new THREE.Color(0xd8cab6);

  const tick = () => {
    if (disposed) return;

    if (!isVisibleRef.current) {
      timerId = window.setTimeout(tick, 180);
      return;
    }

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    currentMouseX = THREE.MathUtils.damp(currentMouseX, targetMouseX, 3.2, delta);
    currentMouseY = THREE.MathUtils.damp(currentMouseY, targetMouseY, 3.2, delta);

    group.rotation.y = currentMouseX * 0.24 + Math.sin(elapsed * 0.14) * 0.1;
    group.rotation.x = currentMouseY * 0.14 + Math.cos(elapsed * 0.11) * 0.06;

    for (let i = 0; i < NODE_COUNT; i++) {
      const i3 = i * 3;
      const p1 = nodePhases[i3];
      const p2 = nodePhases[i3 + 1];
      const spd = nodePhases[i3 + 2];
      nodePositions[i3] = basePositions[i3] + Math.sin(elapsed * 0.45 * spd + p1) * 1.6;
      nodePositions[i3 + 1] = basePositions[i3 + 1] + Math.cos(elapsed * 0.38 * spd + p2) * 1.3;
      nodePositions[i3 + 2] = basePositions[i3 + 2] + Math.sin(elapsed * 0.32 * spd + p1 + p2) * 1.4;
    }
    posAttr.needsUpdate = true;

    let ptr = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      const i3 = i * 3;
      const ax = nodePositions[i3];
      const ay = nodePositions[i3 + 1];
      const az = nodePositions[i3 + 2];

      for (let j = i + 1; j < NODE_COUNT; j++) {
        const j3 = j * 3;
        const dx = ax - nodePositions[j3];
        const dy = ay - nodePositions[j3 + 1];
        const dz = az - nodePositions[j3 + 2];
        const dSq = dx * dx + dy * dy + dz * dz;

        if (dSq < MAX_DIST_SQ) {
          const alpha = 1 - Math.sqrt(dSq) / MAX_DIST;
          const hasSignal = nodeIsSignal[i] === 1 || nodeIsSignal[j] === 1;
          const targetCol = hasSignal ? signalRed : primaryColor;

          let r: number;
          let g: number;
          let b: number;
          if (isLight) {
            r = THREE.MathUtils.lerp(lightFadeBase.r, targetCol.r, alpha);
            g = THREE.MathUtils.lerp(lightFadeBase.g, targetCol.g, alpha);
            b = THREE.MathUtils.lerp(lightFadeBase.b, targetCol.b, alpha);
          } else {
            r = THREE.MathUtils.lerp(secondaryColor.r, targetCol.r, alpha) * alpha;
            g = THREE.MathUtils.lerp(secondaryColor.g, targetCol.g, alpha) * alpha;
            b = THREE.MathUtils.lerp(secondaryColor.b, targetCol.b, alpha) * alpha;
          }

          linePositions[ptr] = ax;
          linePositions[ptr + 1] = ay;
          linePositions[ptr + 2] = az;
          linePositions[ptr + 3] = nodePositions[j3];
          linePositions[ptr + 4] = nodePositions[j3 + 1];
          linePositions[ptr + 5] = nodePositions[j3 + 2];

          lineColors[ptr] = r;
          lineColors[ptr + 1] = g;
          lineColors[ptr + 2] = b;
          lineColors[ptr + 3] = r;
          lineColors[ptr + 4] = g;
          lineColors[ptr + 5] = b;

          ptr += 6;
        }
      }
    }

    linesGeo.setDrawRange(0, ptr / 3);
    linePosAttr.needsUpdate = true;
    lineColAttr.needsUpdate = true;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      scheduleAfterDraw(renderer, tick, (id) => {
        timerId = id;
      });
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  tick();

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    window.clearTimeout(timerId);
    window.removeEventListener('pointermove', onPointerMove);
    resizeObserver.disconnect();
    pointsGeo.dispose();
    pointsMat.dispose();
    linesGeo.dispose();
    linesMat.dispose();
    dotTexture.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}

/* =========================================================
   Variants 2–5: Distinct Bespoke 2D Canvas Generative Fields
   Dynamically synchronized with Dark & Light themes via themeRef
   ========================================================= */
function mountCanvasField(
  container: HTMLDivElement,
  variant: Exclude<FieldVariant, 'net'>,
  isVisibleRef: { current: boolean },
  themeRef: { current: Theme }
): () => void {
  const canvas = document.createElement('canvas');
  canvas.className = 'section-field__canvas';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }

  let width = Math.max(container.clientWidth, 320);
  let height = Math.max(container.clientHeight, 320);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    width = Math.max(container.clientWidth, 320);
    height = Math.max(container.clientHeight, 320);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  let pointerX = 0.5;
  let pointerY = 0.5;
  let smoothX = 0.5;
  let smoothY = 0.5;

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  /* Deterministic beacons for 'constellation' variant */
  const beacons = Array.from({ length: 42 }, (_, idx) => {
    const seed = Math.sin(idx * 12.9898) * 43758.5453;
    const fx = seed - Math.floor(seed);
    const seed2 = Math.sin(idx * 78.233 + 1.4) * 24634.6345;
    const fy = seed2 - Math.floor(seed2);
    return {
      x: fx,
      y: fy,
      r: 1.1 + (idx % 3) * 0.65,
      speed: 0.25 + (idx % 5) * 0.14,
      phase: idx * 0.9,
      signal: idx % 4 === 0,
    };
  });

  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const start = performance.now();

  const drawDots = (t: number, isLight: boolean) => {
    const cols = width < 640 ? 22 : 34;
    const rows = width < 640 ? 14 : 20;
    const focal = 460;
    const tiltX = (smoothY - 0.5) * 0.28 + 0.52;
    const tiltY = (smoothX - 0.5) * 0.24;
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const cosY = Math.cos(tiltY);
    const sinY = Math.sin(tiltY);

    for (let r = 0; r < rows; r++) {
      const rz = (r / (rows - 1) - 0.5) * 620;
      for (let c = 0; c < cols; c++) {
        const rx = (c / (cols - 1) - 0.5) * (width * 1.28);
        const wave =
          Math.sin(c * 0.38 + t * 0.9) * 20 +
          Math.cos(r * 0.45 - t * 0.72) * 18 +
          Math.sin((c + r) * 0.22 + t * 0.5) * 12;

        const x1 = rx * cosY - rz * sinY;
        const z1 = rx * sinY + rz * cosY;
        const y2 = wave * cosX - z1 * sinX;
        const z2 = wave * sinX + z1 * cosX + 540;

        if (z2 <= 60) continue;
        const scale = focal / z2;
        const sx = width * 0.5 + x1 * scale;
        const sy = height * 0.56 + y2 * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const dx = sx - smoothX * width;
        const dy = sy - smoothY * height;
        const dist = Math.hypot(dx, dy);
        const boost = Math.max(0, 1 - dist / 240);

        const radius = Math.max(0.85, (1.8 + boost * 1.45) * scale);
        const depthAlpha = Math.max(0.08, Math.min(0.62, (scale - 0.35) * 0.92));
        const isSignal = (c + r) % 7 === 0 || boost > 0.32;

        if (isLight) {
          ctx.fillStyle = isSignal
            ? `rgba(201, 34, 46, ${(depthAlpha * (0.64 + boost * 0.55)).toFixed(3)})`
            : `rgba(58, 46, 36, ${(depthAlpha * 0.44).toFixed(3)})`;
        } else {
          ctx.fillStyle = isSignal
            ? `rgba(225, 45, 57, ${(depthAlpha * (0.68 + boost * 0.62)).toFixed(3)})`
            : `rgba(196, 204, 218, ${(depthAlpha * 0.62).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const drawContours = (t: number, isLight: boolean) => {
    const lines = width < 640 ? 11 : 16;
    const stepX = width < 640 ? 28 : 22;
    const mx = smoothX * width;
    const my = smoothY * height;

    for (let i = 0; i < lines; i++) {
      const ratio = i / (lines - 1);
      const baseY = height * (0.14 + ratio * 0.74);
      const isAccent = i % 5 === 2;

      ctx.beginPath();
      for (let x = -20; x <= width + 20; x += stepX) {
        const nx = x / width;
        let y =
          baseY +
          Math.sin(nx * 5.2 + t * 0.55 + i * 0.45) * 26 +
          Math.cos(nx * 2.8 - t * 0.38 + i * 0.8) * 16;

        const dist = Math.hypot(x - mx, y - my);
        if (dist < 220) {
          const pull = (1 - dist / 220) ** 2;
          y += (y > my ? 1 : -1) * pull * 28;
        }

        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.lineWidth = isAccent ? 1.3 : 1;
      ctx.strokeStyle = isAccent
        ? isLight
          ? 'rgba(201, 34, 46, 0.28)'
          : 'rgba(225, 45, 57, 0.28)'
        : isLight
        ? 'rgba(58, 46, 36, 0.14)'
        : 'rgba(186, 194, 210, 0.16)';
      ctx.stroke();
    }
  };

  const drawConstellation = (t: number, isLight: boolean) => {
    const cx = width * (0.76 + (smoothX - 0.5) * 0.06);
    const cy = height * (0.34 + (smoothY - 0.5) * 0.05);
    const maxR = Math.min(width, height) * 0.62;

    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
      const rad = (maxR * r) / 4;
      ctx.strokeStyle =
        r === 2
          ? isLight
            ? 'rgba(201, 34, 46, 0.18)'
            : 'rgba(225, 45, 57, 0.16)'
          : isLight
          ? 'rgba(58, 46, 36, 0.12)'
          : 'rgba(186, 194, 210, 0.11)';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sweep = t * 0.22;
    ctx.strokeStyle = isLight ? 'rgba(201, 34, 46, 0.34)' : 'rgba(225, 45, 57, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.5, sweep, sweep + 0.65);
    ctx.stroke();

    ctx.strokeStyle = isLight ? 'rgba(58, 46, 36, 0.22)' : 'rgba(196, 204, 218, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.75, -sweep * 0.7, -sweep * 0.7 + 0.9);
    ctx.stroke();

    for (const b of beacons) {
      const bx =
        (((b.x * width + Math.sin(t * b.speed + b.phase) * 18) % width) + width) % width;
      const by =
        (((b.y * height + Math.cos(t * b.speed * 0.8 + b.phase) * 14) % height) + height) %
        height;
      const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + b.phase));

      ctx.fillStyle = b.signal
        ? `rgba(${isLight ? '201, 34, 46' : '225, 45, 57'}, ${(pulse * 0.62).toFixed(3)})`
        : isLight
        ? `rgba(58, 46, 36, ${(pulse * 0.38).toFixed(3)})`
        : `rgba(196, 204, 218, ${(pulse * 0.48).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawHorizon = (t: number, isLight: boolean) => {
    /* Refracted Crimson & Moonlit-Silver Liquid Caustics — echoing architectural water-light reference */
    const mx = smoothX * width;
    const my = smoothY * height;

    /* 1. Atmospheric crimson-silver caustic wash concentrated in lower-right & cursor */
    const wash = ctx.createRadialGradient(
      width * 0.78 + (smoothX - 0.5) * 90,
      height * 0.76 + (smoothY - 0.5) * 60,
      20,
      width * 0.72,
      height * 0.72,
      width * 0.72
    );
    if (isLight) {
      wash.addColorStop(0, 'rgba(201, 34, 46, 0.15)');
      wash.addColorStop(0.42, 'rgba(196, 124, 72, 0.065)');
      wash.addColorStop(0.75, 'rgba(255, 250, 240, 0.28)');
      wash.addColorStop(1, 'rgba(232, 220, 203, 0)');
    } else {
      wash.addColorStop(0, 'rgba(225, 45, 57, 0.2)');
      wash.addColorStop(0.4, 'rgba(176, 22, 34, 0.08)');
      wash.addColorStop(0.76, 'rgba(196, 204, 218, 0.035)');
      wash.addColorStop(1, 'rgba(12, 13, 16, 0)');
    }
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

    /* 2. Layered undulating liquid-silk caustic ribbons (dual-pass soft aura + sharp luminous filament) */
    const ribbons = width < 640 ? 9 : 14;
    const stepX = width < 640 ? 22 : 16;

    for (let i = 0; i < ribbons; i++) {
      const ratio = i / (ribbons - 1);
      const isCrimson = i % 2 === 0 || ratio > 0.58;
      /* Sweep organically diagonally from lower-left upward toward the right crimson chamber */
      const baseY = height * (0.28 + ratio * 0.66);
      const phase = i * 0.72;
      const speed = 0.34 + (i % 4) * 0.09;

      ctx.beginPath();
      for (let x = -24; x <= width + 24; x += stepX) {
        const nx = x / width;
        const slope = (0.5 - nx) * height * 0.14;
        const w1 = Math.sin(nx * 4.4 + t * speed + phase) * (24 + ratio * 18);
        const w2 = Math.cos(nx * 7.8 - t * speed * 0.72 + phase * 1.4) * 11;
        const w3 = Math.sin(nx * 2.1 + t * 0.25 - ratio * 2.2) * 18;
        let y = baseY + slope + w1 + w2 + w3;

        /* Gentle liquid refraction bend near cursor */
        const dx = x - mx;
        const dy = y - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 260) {
          const bend = Math.pow(1 - dist / 260, 2);
          y += Math.sin(dist * 0.025 - t * 2.2) * bend * 22 + (dy >= 0 ? 1 : -1) * bend * 14;
        }

        if (x === -24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      /* Outer diffused caustic glow pass */
      ctx.lineWidth = isCrimson ? 7.5 : 5.5;
      ctx.strokeStyle = isCrimson
        ? isLight
          ? `rgba(201, 34, 46, ${(0.045 + ratio * 0.045).toFixed(3)})`
          : `rgba(225, 45, 57, ${(0.05 + ratio * 0.055).toFixed(3)})`
        : isLight
        ? 'rgba(255, 251, 242, 0.32)'
        : 'rgba(214, 222, 238, 0.045)';
      ctx.stroke();

      /* Sharp inner refracted light crest pass */
      ctx.lineWidth = isCrimson ? 1.35 : 0.95;
      ctx.strokeStyle = isCrimson
        ? isLight
          ? `rgba(201, 34, 46, ${(0.18 + ratio * 0.14).toFixed(3)})`
          : `rgba(246, 86, 98, ${(0.16 + ratio * 0.18).toFixed(3)})`
        : isLight
        ? 'rgba(72, 56, 44, 0.13)'
        : 'rgba(226, 232, 244, 0.14)';
      ctx.stroke();
    }

    /* 3. Slow drifting caustic bokeh light pools along the water-light frontier */
    const pools = width < 640 ? 6 : 10;
    for (let p = 0; p < pools; p++) {
      const px =
        ((p * 0.17 + 0.12 + Math.sin(t * 0.18 + p * 1.9) * 0.08) % 1) * width;
      const py =
        height * (0.34 + ((p * 0.23) % 0.56)) + Math.cos(t * 0.24 + p * 1.4) * 26;
      const pr = 42 + (p % 3) * 34;
      const pulse = 0.55 + 0.45 * Math.sin(t * 0.75 + p * 2.1);
      const isRedPool = p % 3 !== 0;

      const orb = ctx.createRadialGradient(px, py, 0, px, py, pr);
      if (isRedPool) {
        orb.addColorStop(
          0,
          isLight
            ? `rgba(201, 34, 46, ${(0.095 * pulse).toFixed(3)})`
            : `rgba(232, 54, 66, ${(0.125 * pulse).toFixed(3)})`
        );
        orb.addColorStop(1, 'rgba(225, 45, 57, 0)');
      } else {
        orb.addColorStop(
          0,
          isLight
            ? `rgba(255, 251, 242, ${(0.4 * pulse).toFixed(3)})`
            : `rgba(226, 232, 244, ${(0.08 * pulse).toFixed(3)})`
        );
        orb.addColorStop(1, isLight ? 'rgba(255, 251, 242, 0)' : 'rgba(226, 232, 244, 0)');
      }
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const render = (now: number) => {
    if (disposed) return;

    if (!isVisibleRef.current) {
      timerId = window.setTimeout(() => {
        rafId = requestAnimationFrame(render);
      }, 180);
      return;
    }

    const t = (now - start) / 1000;
    const isLight = themeRef.current === 'light';
    smoothX += (pointerX - smoothX) * 0.06;
    smoothY += (pointerY - smoothY) * 0.06;

    ctx.clearRect(0, 0, width, height);

    if (variant === 'dots') drawDots(t, isLight);
    else if (variant === 'contours') drawContours(t, isLight);
    else if (variant === 'constellation') drawConstellation(t, isLight);
    else drawHorizon(t, isLight);

    rafId = requestAnimationFrame(render);
  };

  rafId = requestAnimationFrame(render);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    window.clearTimeout(timerId);
    window.removeEventListener('pointermove', onPointerMove);
    resizeObserver.disconnect();
    if (canvas.parentNode === container) {
      container.removeChild(canvas);
    }
  };
}

export function SectionField({ variant }: SectionFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(true);
  const reduced = useReducedMotion();
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  /* Re-mount Three.js net on theme change; 2D canvas reads themeRef smoothly without flicker */
  const threeThemeKey = variant === 'net' ? theme : 'shared';

  useEffect(() => {
    const el = hostRef.current;
    if (!el || reduced) return;

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '140px 0px 140px 0px' }
    );
    io.observe(el);

    const cleanup =
      variant === 'net'
        ? mountThreeNet(el, visibleRef, themeRef.current)
        : mountCanvasField(el, variant, visibleRef, themeRef);

    return () => {
      io.disconnect();
      cleanup();
    };
  }, [variant, reduced, threeThemeKey]);

  return (
    <div
      ref={hostRef}
      className={`section-field section-field--${variant}`}
      data-static={reduced ? variant : undefined}
      aria-hidden="true"
    />
  );
}
