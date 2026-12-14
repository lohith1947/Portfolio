import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useMedia';
import { detectSoftwareGl, scheduleAfterDraw } from '../lib/webgl';

export type FieldVariant = 'net' | 'dots' | 'contours' | 'constellation' | 'horizon';

interface SectionFieldProps {
  variant: FieldVariant;
}

/* =========================================================
   Variant 1: 3D Interactive NET (Real Three.js WebGL)
   Faithful to the attached Vanta NET palette (#b8f25a / #6f8b81 on #121210)
   ========================================================= */
function mountThreeNet(
  container: HTMLDivElement,
  isVisibleRef: { current: boolean }
): () => void {
  const isSoftwareGl = detectSoftwareGl();
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x121210, 0.022);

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
  renderer.setClearColor(0x121210, 0);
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

  const limeColor = new THREE.Color(0x8fb857);
  const sageColor = new THREE.Color(0x6f8b81);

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

    const c = i % 3 === 0 ? sageColor : limeColor;
    nodeColors[i3] = c.r;
    nodeColors[i3 + 1] = c.g;
    nodeColors[i3 + 2] = c.b;
  }

  /* Procedural circular soft dot sprite texture (zero external files) */
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sCtx = spriteCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.82)');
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
    size: 0.72,
    map: dotTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
  group.add(pointsMesh);

  /* Pre-allocated dynamic line segments buffer (zero GC per frame) */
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
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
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

    /* Update floating nodes smoothly */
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

    /* Connect nearby nodes */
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
          const r = THREE.MathUtils.lerp(sageColor.r, limeColor.r, alpha) * alpha;
          const g = THREE.MathUtils.lerp(sageColor.g, limeColor.g, alpha) * alpha;
          const b = THREE.MathUtils.lerp(sageColor.b, limeColor.b, alpha) * alpha;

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
   All harmonized with #121210 / #b8f25a / #6f8b81 — zero WebGL context bloat
   ========================================================= */
function mountCanvasField(
  container: HTMLDivElement,
  variant: Exclude<FieldVariant, 'net'>,
  isVisibleRef: { current: boolean }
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

  /* Deterministic beacons for the 'constellation' variant */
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
      lime: idx % 3 === 0,
    };
  });

  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const start = performance.now();

  const drawDots = (t: number) => {
    /* 3D Perspective Undulating Dot Wave (matches attached Vanta DOTS) */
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

        /* 3D rotation */
        const x1 = rx * cosY - rz * sinY;
        const z1 = rx * sinY + rz * cosY;
        const y2 = wave * cosX - z1 * sinX;
        const z2 = wave * sinX + z1 * cosX + 540;

        if (z2 <= 60) continue;
        const scale = focal / z2;
        const sx = width * 0.5 + x1 * scale;
        const sy = height * 0.56 + y2 * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        /* Interactive ripple near cursor */
        const dx = sx - smoothX * width;
        const dy = sy - smoothY * height;
        const dist = Math.hypot(dx, dy);
        const boost = Math.max(0, 1 - dist / 240);

        const radius = Math.max(0.85, (1.85 + boost * 1.45) * scale);
        const depthAlpha = Math.max(0.08, Math.min(0.62, (scale - 0.35) * 0.92));
        const isLime = (c + r) % 3 === 0 || boost > 0.35;

        ctx.fillStyle = isLime
          ? `rgba(143, 184, 87, ${(depthAlpha * (0.68 + boost * 0.55)).toFixed(3)})`
          : `rgba(111, 139, 129, ${(depthAlpha * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const drawContours = (t: number) => {
    /* Flowing Topographic Signal Contours for "How I Build" */
    const lines = width < 640 ? 11 : 16;
    const stepX = width < 640 ? 28 : 22;
    const mx = smoothX * width;
    const my = smoothY * height;

    for (let i = 0; i < lines; i++) {
      const ratio = i / (lines - 1);
      const baseY = height * (0.14 + ratio * 0.74);
      const isAccent = i % 4 === 1;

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

      ctx.lineWidth = isAccent ? 1.25 : 1;
      ctx.strokeStyle = isAccent
        ? 'rgba(143, 184, 87, 0.22)'
        : 'rgba(111, 139, 129, 0.20)';
      ctx.stroke();
    }
  };

  const drawConstellation = (t: number) => {
    /* Quiet Architectural Radar Arcs + Telemetry Beacons for "The Record" */
    const cx = width * (0.76 + (smoothX - 0.5) * 0.06);
    const cy = height * (0.34 + (smoothY - 0.5) * 0.05);
    const maxR = Math.min(width, height) * 0.62;

    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
      const rad = (maxR * r) / 4;
      ctx.strokeStyle =
        r === 2 ? 'rgba(143, 184, 87, 0.11)' : 'rgba(111, 139, 129, 0.12)';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* Rotating subtle sweep arc */
    const sweep = t * 0.22;
    ctx.strokeStyle = 'rgba(143, 184, 87, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.5, sweep, sweep + 0.65);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(111, 139, 129, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.75, -sweep * 0.7, -sweep * 0.7 + 0.9);
    ctx.stroke();

    /* Drifting coordinate beacons */
    for (const b of beacons) {
      const bx =
        ((b.x * width + Math.sin(t * b.speed + b.phase) * 18) % width + width) % width;
      const by =
        ((b.y * height + Math.cos(t * b.speed * 0.8 + b.phase) * 14) % height + height) %
        height;
      const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + b.phase));

      ctx.fillStyle = b.lime
        ? `rgba(143, 184, 87, ${(pulse * 0.55).toFixed(3)})`
        : `rgba(111, 139, 129, ${(pulse * 0.55).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawHorizon = (t: number) => {
    /* Perspective Convergence Field & Warm Radial Finale for Contact */
    const vpX = width * (0.5 + (smoothX - 0.5) * 0.12);
    const vpY = height * (0.18 + (smoothY - 0.5) * 0.06);

    const glow = ctx.createRadialGradient(vpX, vpY + 60, 12, vpX, vpY + 60, width * 0.65);
    glow.addColorStop(0, 'rgba(143, 184, 87, 0.13)');
    glow.addColorStop(0.45, 'rgba(111, 139, 129, 0.08)');
    glow.addColorStop(1, 'rgba(18, 18, 16, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    /* Converging perspective meridians */
    const rays = width < 640 ? 10 : 16;
    ctx.lineWidth = 1;
    for (let i = 0; i <= rays; i++) {
      const f = i / rays - 0.5;
      const endX = vpX + f * width * 2.2;
      ctx.strokeStyle =
        i % 4 === 0 ? 'rgba(143, 184, 87, 0.14)' : 'rgba(111, 139, 129, 0.11)';
      ctx.beginPath();
      ctx.moveTo(vpX, vpY);
      ctx.lineTo(endX, height + 20);
      ctx.stroke();
    }

    /* Animated receding horizon parallels */
    const bands = 8;
    for (let i = 0; i < bands; i++) {
      const progress = ((i / bands) + (t * 0.06) % (1 / bands));
      const eased = progress * progress;
      const y = vpY + eased * (height - vpY);
      const alpha = Math.sin(progress * Math.PI) * 0.18;

      ctx.strokeStyle = `rgba(143, 184, 87, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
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
    smoothX += (pointerX - smoothX) * 0.06;
    smoothY += (pointerY - smoothY) * 0.06;

    ctx.clearRect(0, 0, width, height);

    if (variant === 'dots') drawDots(t);
    else if (variant === 'contours') drawContours(t);
    else if (variant === 'constellation') drawConstellation(t);
    else drawHorizon(t);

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
        ? mountThreeNet(el, visibleRef)
        : mountCanvasField(el, variant, visibleRef);

    return () => {
      io.disconnect();
      cleanup();
    };
  }, [variant, reduced]);

  return (
    <div
      ref={hostRef}
      className={`section-field section-field--${variant}`}
      data-static={reduced ? variant : undefined}
      aria-hidden="true"
    />
  );
}
