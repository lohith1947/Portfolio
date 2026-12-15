import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { profile } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { useScrollLock } from '../hooks/useScrollLock';
import { useTheme } from '../lib/theme';
import { detectSoftwareGl, scheduleAfterDraw } from '../lib/webgl';

interface EntranceRevealProps {
  onComplete: () => void;
  onRevealStart?: () => void;
}

const FULLSCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/* ============================================================================
   PASS 1: Real-time 2D Shallow-Water Liquid PDE (9-point isotropic stencil)
   - Zero discrete dots: cursor carves a continuous connected capsule segment
   - Perfectly round physical ripples that interfere naturally & settle to 0
   ============================================================================ */
const SIM_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uCurr;
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform vec2 uPtrPrev;
  uniform vec2 uPtrCurr;
  uniform float uPtrActive;
  uniform vec2 uSplashPos;
  uniform float uSplashStrength;
  uniform float uByteMode;

  varying vec2 vUv;

  float decodeH(vec4 s) {
    return mix(s.r, (s.r - 0.5) * 2.0, uByteMode);
  }

  float encodeH(float h) {
    return mix(h, clamp(h * 0.5 + 0.5, 0.0, 1.0), uByteMode);
  }

  /* Distance from point p to continuous line segment [a, b] */
  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 1e-7 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    return length(pa - ba * h);
  }

  void main() {
    vec2 uv = vUv;
    vec2 dx = vec2(uTexel.x, 0.0);
    vec2 dy = vec2(0.0, uTexel.y);

    float hC    = decodeH(texture2D(uCurr, uv));
    float hPrev = decodeH(texture2D(uPrev, uv));

    /* 9-point isotropic Laplacian stencil — produces perfectly circular, silky waves */
    float hL  = decodeH(texture2D(uCurr, uv - dx));
    float hR  = decodeH(texture2D(uCurr, uv + dx));
    float hD  = decodeH(texture2D(uCurr, uv - dy));
    float hU  = decodeH(texture2D(uCurr, uv + dy));
    float hUL = decodeH(texture2D(uCurr, uv - dx + dy));
    float hUR = decodeH(texture2D(uCurr, uv + dx + dy));
    float hDL = decodeH(texture2D(uCurr, uv - dx - dy));
    float hDR = decodeH(texture2D(uCurr, uv + dx - dy));

    float avg =
      (hL + hR + hD + hU) * 0.20 +
      (hUL + hUR + hDL + hDR) * 0.05;

    /* Heavy, slow, viscous liquid wave equation (strictly CFL-stable) */
    float vel = hC - hPrev;
    float hNext = hC + vel * 0.962 + (avg - hC) * 0.42;

    /* Gentle viscous settling so the liquid returns seamlessly to mirror-still */
    hNext *= 0.986;

    /* Soft boundary absorption so waves melt cleanly at viewport edges */
    float edgeMask =
      smoothstep(0.0, 0.035, uv.x) *
      smoothstep(0.0, 0.035, 1.0 - uv.x) *
      smoothstep(0.0, 0.035, uv.y) *
      smoothstep(0.0, 0.035, 1.0 - uv.y);
    hNext *= mix(0.88, 1.0, edgeMask);

    /* Continuous wide capsule brush from previous to current pointer */
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    if (uPtrActive > 0.005) {
      vec2 a = (uPtrPrev - 0.5) * vec2(uAspect, 1.0);
      vec2 b = (uPtrCurr - 0.5) * vec2(uAspect, 1.0);
      float moveLen = length(b - a);
      if (moveLen > 0.0003) {
        float dSeg = sdSegment(p, a, b);
        float brush = exp(-(dSeg * dSeg) / 0.0068);
        float force = clamp(moveLen * 6.5, 0.0, 1.0) * 0.125 * uPtrActive;
        hNext -= brush * force;
      }
    }

    /* Smooth resonant splash impulse on click/tap */
    if (uSplashStrength > 0.001) {
      vec2 sp = (uSplashPos - 0.5) * vec2(uAspect, 1.0);
      float dSp = length(p - sp);
      float splash = exp(-(dSp * dSp) / 0.011) * uSplashStrength;
      hNext -= splash * 0.46;
    }

    hNext = clamp(hNext, -0.95, 0.95);
    gl_FragColor = vec4(encodeH(hNext), 0.0, 0.0, 1.0);
  }
`;

/* ============================================================================
   PASS 2: Luxury Liquid Surface Renderer + Feathered Organic Portal Reveal
   ============================================================================ */
const DISPLAY_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uHeightMap;
  uniform vec2 uSimTexel;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform vec2 uOrigin;
  uniform float uReveal;
  uniform float uMaxRadius;
  uniform float uLightMode;
  uniform float uByteMode;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.0 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float sampleH(vec2 uv) {
    float r = texture2D(uHeightMap, clamp(uv, 0.002, 0.998)).r;
    return mix(r, (r - 0.5) * 2.0, uByteMode);
  }

  /* Organic fluid portal parting seamlessly from the interaction point */
  float revealField(vec2 uv, float aspect, float waveH) {
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 origP = (uOrigin - 0.5) * vec2(aspect, 1.0);
    vec2 delta = p - origP;
    float dist = length(delta);

    float angle = atan(delta.y, delta.x);
    float progress = smoothstep(0.0, 1.0, uReveal);
    float flow = progress * 1.6;

    float n1 = fbm(delta * 2.1 - vec2(flow * 0.28, -flow * 0.22));
    float n2 = fbm(delta * 3.5 + vec2(n1 * 0.85, -flow * 0.26));

    float lobes =
      sin(angle * 3.0 + flow * 0.6) * 0.018 +
      cos(angle * 5.0 - flow * 0.75 + n1 * 1.7) * 0.010;

    float distort = ((n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.055 + lobes) * smoothstep(0.0, 0.24, uReveal);
    /* Real physical water height subtly warps the parting liquid boundary */
    float waveWarp = waveH * 0.045;
    float portalRadius = progress * uMaxRadius;
    return (dist + distort + waveWarp) - portalRadius;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    /* Wide, ultra-smooth isotropic Sobel gradient from the real 2D liquid heightfield */
    vec2 stepX = vec2(uSimTexel.x * 1.75, 0.0);
    vec2 stepY = vec2(0.0, uSimTexel.y * 1.75);

    float hC  = sampleH(uv);
    float hL  = sampleH(uv - stepX);
    float hR  = sampleH(uv + stepX);
    float hD  = sampleH(uv - stepY);
    float hU  = sampleH(uv + stepY);
    float hUL = sampleH(uv - stepX + stepY);
    float hUR = sampleH(uv + stepX + stepY);
    float hDL = sampleH(uv - stepX - stepY);
    float hDR = sampleH(uv + stepX - stepY);

    float dHdx = (hR - hL) * 0.5 + (hUR + hDR - hUL - hDL) * 0.25;
    float dHdy = (hU - hD) * 0.5 + (hUL + hUR - hDL - hDR) * 0.25;

    vec3 N = normalize(vec3(-dHdx * 3.8, -dHdy * 3.8, 1.0));

    /* Feathered organic liquid portal & smooth curled liquid meniscus */
    float alpha = 1.0;
    float meniscusMask = 0.0;
    float lipRim = 0.0;
    if (uReveal > 0.0005) {
      float eps = 0.007;
      float eC = revealField(uv, aspect, hC);
      float eL = revealField(uv - vec2(eps, 0.0), aspect, hL);
      float eR = revealField(uv + vec2(eps, 0.0), aspect, hR);
      float eD = revealField(uv - vec2(0.0, eps), aspect, hD);
      float eU = revealField(uv + vec2(0.0, eps), aspect, hU);

      alpha = smoothstep(-0.028, 0.058, eC);
      if (alpha < 0.004) discard;

      vec2 edgeGrad = normalize(vec2(eR - eL, eU - eD) + vec2(1e-5));
      float rimFade = smoothstep(0.0, 0.14, uReveal) * (1.0 - smoothstep(0.86, 1.0, uReveal));
      meniscusMask = exp(-pow(max(eC, 0.0) * 11.5, 1.6)) * rimFade;
      lipRim = exp(-pow((eC - 0.022) * 24.0, 2.0)) * rimFade;

      N = normalize(N + vec3(edgeGrad * meniscusMask * 0.95, 0.0));
    }

    vec3 V = normalize(vec3((0.5 - uv.x) * 0.22, (0.5 - uv.y) * 0.18, 1.0));

    /* Velvety architectural liquid studio lighting */
    vec3 L_key = normalize(vec3(-0.52, 0.64, 0.78));
    vec3 L_rim = normalize(vec3(0.45, 0.76, 0.52));

    vec2 ptrDelta = (uPointer - uv) * vec2(aspect, 1.0);
    vec3 L_ptr = normalize(vec3(ptrDelta.x * 1.2, ptrDelta.y * 1.2, 0.84));

    vec3 H_key = normalize(L_key + V);
    vec3 H_rim = normalize(L_rim + V);
    vec3 H_ptr = normalize(L_ptr + V);

    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 2.35);
    float slope = smoothstep(0.0, 0.45, length(N.xy));

    float wrapKey = clamp((dot(N, L_key) + 0.52) / 1.52, 0.0, 1.0);

    vec3 R = reflect(-V, N);
    float envHorizon = smoothstep(-0.35, 0.88, R.y * 0.72 + R.x * 0.28);

    float specSatin = pow(max(dot(N, H_key), 0.0), 10.0);
    float specGloss = pow(max(dot(N, H_key), 0.0), 34.0);
    float rimGlow   = pow(max(dot(N, H_rim), 0.0), 18.0) * (0.4 + 0.6 * fresnel);

    float dPtr = length((uv - uPointer) * vec2(aspect, 1.0));
    float ptrFalloff = exp(-dPtr * dPtr * 5.2) * uPointerActive;
    float ptrGloss = pow(max(dot(N, H_ptr), 0.0), 18.0) * ptrFalloff;

    float heightNorm = clamp(hC * 1.8 + 0.5, 0.0, 1.0);

    /* ============================================================
       DARK MODE — True Charcoal Obsidian (#101114) & Moonlit Silver
       ============================================================ */
    vec3 obsVoid     = vec3(0.048, 0.052, 0.062);
    vec3 obsCharcoal = vec3(0.092, 0.100, 0.120);
    vec3 slateSheen  = vec3(0.46, 0.51, 0.60);
    vec3 moonSilver  = vec3(0.92, 0.94, 0.98);
    vec3 deepCrimson = vec3(0.76, 0.09, 0.13);

    vec3 darkColor = mix(obsVoid, obsCharcoal, pow(wrapKey, 1.05) * (0.52 + 0.48 * heightNorm));

    darkColor += slateSheen * envHorizon * fresnel * 0.24;
    darkColor += slateSheen * specSatin * (0.14 + slope * 0.44);
    darkColor += moonSilver * specGloss * (0.16 + slope * 0.95);
    darkColor += moonSilver * rimGlow * (0.10 + slope * 0.44);

    darkColor += moonSilver * ptrGloss * 0.28;
    darkColor += slateSheen * ptrFalloff * slope * 0.30;

    /* Smooth satin silver + subtle true crimson rim strictly along opening edge */
    darkColor += moonSilver * lipRim * 0.68;
    darkColor += deepCrimson * meniscusMask * 0.30;

    vec2 centered = (uv - 0.5) * vec2(aspect * 0.72, 1.0);
    float vig = 1.0 - smoothstep(0.56, 1.50, length(centered));
    darkColor *= mix(0.85, 1.04, vig);
    darkColor = clamp(darkColor / (1.0 + darkColor * 0.14), 0.0, 1.0);

    /* ============================================================
       LIGHT MODE — True Warm French Biscuit (#EFE6D8) & Ivory Cream
       ============================================================ */
    vec3 biscuitShadow = vec3(0.77, 0.71, 0.63);
    vec3 biscuitBase   = vec3(0.937, 0.902, 0.847);
    vec3 warmCream     = vec3(0.978, 0.958, 0.924);
    vec3 ivoryPure     = vec3(1.0, 0.994, 0.982);
    vec3 espressoTint  = vec3(0.32, 0.25, 0.20);

    vec3 lightColor = mix(biscuitShadow, biscuitBase, pow(wrapKey, 1.03) * (0.58 + 0.42 * heightNorm));

    lightColor += warmCream * envHorizon * fresnel * 0.18;
    lightColor += warmCream * specSatin * (0.12 + slope * 0.36);
    lightColor += ivoryPure * specGloss * (0.16 + slope * 0.82);
    lightColor += ivoryPure * rimGlow * (0.10 + slope * 0.38);

    lightColor += ivoryPure * ptrGloss * 0.24;
    lightColor -= espressoTint * ptrFalloff * slope * 0.06;

    lightColor += ivoryPure * lipRim * 0.56;
    lightColor = mix(lightColor, biscuitShadow, meniscusMask * 0.20);

    lightColor *= mix(0.94, 1.02, vig);
    lightColor = clamp(lightColor / (1.0 + lightColor * 0.07), 0.0, 1.0);

    vec3 color = mix(darkColor, lightColor, uLightMode);

    /* Static spatial micro-dither (zero shimmer when still) */
    float dither = (hash(gl_FragCoord.xy) - 0.5) * 0.005;
    color += dither;

    gl_FragColor = vec4(color, alpha);
  }
`;

export function EntranceReveal({ onComplete, onRevealStart }: EntranceRevealProps) {
  const reduced = useReducedMotion();
  const { theme } = useTheme();
  const themeRef = useRef(theme === 'light' ? 1 : 0);
  themeRef.current = theme === 'light' ? 1 : 0;

  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const greetingRef = useRef<HTMLParagraphElement>(null);
  const greetingRectRef = useRef({ left: 0, top: 0, width: 1, height: 1 });
  const revealStartTimerRef = useRef<number | null>(null);
  const [revealing, setRevealing] = useState(false);

  const stateRef = useRef({
    pointerX: 0.5,
    pointerY: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    prevSimX: 0.5,
    prevSimY: 0.5,
    textOffsetX: 0,
    textOffsetY: 0,
    activeTarget: 0,
    activeSmooth: 0,
    cursorPxX: -100,
    cursorPxY: -100,
    smoothPxX: -100,
    smoothPxY: -100,
    hasMoved: false,
    splashX: 0.5,
    splashY: 0.5,
    splashStrength: 0,
    originX: 0.5,
    originY: 0.5,
    maxRadius: 1.5,
    reveal: 0,
  });

  useScrollLock(true);

  useEffect(() => {
    if (reduced) {
      onRevealStart?.();
      onComplete();
    }
  }, [reduced, onComplete, onRevealStart]);

  useEffect(() => {
    return () => {
      if (revealStartTimerRef.current !== null) {
        window.clearTimeout(revealStartTimerRef.current);
      }
    };
  }, []);

  /* Mount real GPU ping-pong 2D wave-equation liquid simulation */
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || reduced) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(window.innerWidth, 320);
    const height = Math.max(window.innerHeight, 320);

    const measureGreeting = () => {
      const el = greetingRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      greetingRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: Math.max(rect.width, 1),
        height: Math.max(rect.height, 1),
      };
    };
    measureGreeting();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    /* Probe half-float render target support cleanly for buttery 16-bit wave precision */
    const gl = renderer.getContext();
    const canHalfFloat =
      renderer.capabilities.isWebGL2 &&
      Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const rtType = canHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const byteMode = canHalfFloat ? 0 : 1;

    const aspect = width / height;
    const simH = isSoftwareGl ? 144 : 220;
    const simW = Math.max(144, Math.round(simH * Math.min(Math.max(aspect, 0.55), 2.1)));

    const rtOpts: THREE.RenderTargetOptions = {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    };

    let rtPrev = new THREE.WebGLRenderTarget(simW, simH, rtOpts);
    let rtCurr = new THREE.WebGLRenderTarget(simW, simH, rtOpts);
    let rtNext = new THREE.WebGLRenderTarget(simW, simH, rtOpts);

    /* Initialize wave buffers cleanly to exact still 0.0 */
    const clearColor = byteMode ? new THREE.Color(0.5, 0.5, 0.5) : new THREE.Color(0, 0, 0);
    const clearRT = (target: THREE.WebGLRenderTarget) => {
      renderer.setRenderTarget(target);
      renderer.setClearColor(clearColor, 1);
      renderer.clear();
    };
    clearRT(rtPrev);
    clearRT(rtCurr);
    clearRT(rtNext);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const simUniforms = {
      uCurr: { value: rtCurr.texture },
      uPrev: { value: rtPrev.texture },
      uTexel: { value: new THREE.Vector2(1 / simW, 1 / simH) },
      uAspect: { value: aspect },
      uPtrPrev: { value: new THREE.Vector2(0.5, 0.5) },
      uPtrCurr: { value: new THREE.Vector2(0.5, 0.5) },
      uPtrActive: { value: 0 },
      uSplashPos: { value: new THREE.Vector2(0.5, 0.5) },
      uSplashStrength: { value: 0 },
      uByteMode: { value: byteMode },
    };

    const simMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: SIM_FRAGMENT,
      uniforms: simUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const simScene = new THREE.Scene();
    simScene.add(new THREE.Mesh(quadGeo, simMat));

    const displayUniforms = {
      uHeightMap: { value: rtCurr.texture },
      uSimTexel: { value: new THREE.Vector2(1 / simW, 1 / simH) },
      uResolution: { value: new THREE.Vector2(width, height) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerActive: { value: 0 },
      uOrigin: { value: new THREE.Vector2(0.5, 0.5) },
      uReveal: { value: 0 },
      uMaxRadius: { value: 1.6 },
      uLightMode: { value: themeRef.current },
      uByteMode: { value: byteMode },
    };

    const displayMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: DISPLAY_FRAGMENT,
      uniforms: displayUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const displayScene = new THREE.Scene();
    displayScene.add(new THREE.Mesh(quadGeo, displayMat));

    const onResize = () => {
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      renderer.setSize(w, h);
      displayUniforms.uResolution.value.set(w, h);
      simUniforms.uAspect.value = w / h;
      measureGreeting();
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let simAccumulator = 0;
    const FIXED_STEP = 1 / 60;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const s = stateRef.current;

      s.smoothX = THREE.MathUtils.damp(s.smoothX, s.pointerX, 9.5, delta);
      s.smoothY = THREE.MathUtils.damp(s.smoothY, s.pointerY, 9.5, delta);
      s.activeSmooth = THREE.MathUtils.damp(s.activeSmooth, s.activeTarget, 5.0, delta);

      /* Fixed-timestep 2D wave PDE step(s) for consistent physical water speed across 60Hz/120Hz/144Hz */
      simAccumulator += delta;
      const steps = Math.min(Math.floor(simAccumulator / FIXED_STEP), 2);
      if (steps > 0) {
        simAccumulator -= steps * FIXED_STEP;
        for (let step = 0; step < steps; step++) {
          const fracPrev = step / steps;
          const fracCurr = (step + 1) / steps;
          const segAx = THREE.MathUtils.lerp(s.prevSimX, s.smoothX, fracPrev);
          const segAy = THREE.MathUtils.lerp(s.prevSimY, s.smoothY, fracPrev);
          const segBx = THREE.MathUtils.lerp(s.prevSimX, s.smoothX, fracCurr);
          const segBy = THREE.MathUtils.lerp(s.prevSimY, s.smoothY, fracCurr);

          simUniforms.uCurr.value = rtCurr.texture;
          simUniforms.uPrev.value = rtPrev.texture;
          simUniforms.uPtrPrev.value.set(segAx, segAy);
          simUniforms.uPtrCurr.value.set(segBx, segBy);
          simUniforms.uPtrActive.value = s.hasMoved ? s.activeSmooth : 0;
          simUniforms.uSplashPos.value.set(s.splashX, s.splashY);
          simUniforms.uSplashStrength.value = step === 0 ? s.splashStrength : 0;

          renderer.setRenderTarget(rtNext);
          renderer.render(simScene, camera);

          /* Rotate ping-pong buffers without allocating anything */
          const tmp = rtPrev;
          rtPrev = rtCurr;
          rtCurr = rtNext;
          rtNext = tmp;
        }
        s.prevSimX = s.smoothX;
        s.prevSimY = s.smoothY;
        s.splashStrength = 0;
      }

      if (s.hasMoved) {
        s.smoothPxX = THREE.MathUtils.damp(s.smoothPxX, s.cursorPxX, 16.0, delta);
        s.smoothPxY = THREE.MathUtils.damp(s.smoothPxY, s.cursorPxY, 16.0, delta);
      }

      /* Layout-free cohesive fluid drift + sheen on greeting */
      const greetingEl = greetingRef.current;
      if (greetingEl && s.reveal < 0.01) {
        const targetNormX = (s.smoothX - 0.5) * 2 * s.activeSmooth;
        const targetNormY = (0.5 - s.smoothY) * 2 * s.activeSmooth;
        s.textOffsetX = THREE.MathUtils.damp(s.textOffsetX, targetNormX, 2.8, delta);
        s.textOffsetY = THREE.MathUtils.damp(s.textOffsetY, targetNormY, 2.8, delta);

        const tx = s.textOffsetX * 12;
        const ty = s.textOffsetY * 8;
        const rx = -s.textOffsetY * 2.2;
        const ry = s.textOffsetX * 2.6;

        greetingEl.style.transform = `perspective(900px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

        if (s.hasMoved) {
          const rect = greetingRectRef.current;
          const relX = ((s.smoothPxX - (rect.left + tx)) / rect.width) * 100;
          const relY = ((s.smoothPxY - (rect.top + ty)) / rect.height) * 100;
          greetingEl.style.setProperty('--gx', `${relX.toFixed(1)}%`);
          greetingEl.style.setProperty('--gy', `${relY.toFixed(1)}%`);
        }
      }

      /* Render final luxury liquid surface to screen */
      displayUniforms.uHeightMap.value = rtCurr.texture;
      displayUniforms.uPointer.value.set(s.smoothX, s.smoothY);
      displayUniforms.uPointerActive.value = s.activeSmooth;
      displayUniforms.uOrigin.value.set(s.originX, s.originY);
      displayUniforms.uReveal.value = s.reveal;
      displayUniforms.uMaxRadius.value = s.maxRadius;
      displayUniforms.uLightMode.value = themeRef.current;

      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);
      renderer.render(displayScene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(simScene, camera);
      renderer.compile(displayScene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', onResize);
      rtPrev.dispose();
      rtCurr.dispose();
      rtNext.dispose();
      quadGeo.dispose();
      simMat.dispose();
      displayMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reduced]);

  const triggerReveal = useCallback(
    (clientX: number, clientY: number) => {
      if (revealing) return;
      setRevealing(true);

      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const aspect = vw / vh;
      const content = contentRef.current;

      const ox = clientX / vw;
      const oy = 1 - clientY / vh;

      /* Inject a smooth, physical liquid splash right at the interaction point */
      stateRef.current.splashX = ox;
      stateRef.current.splashY = oy;
      stateRef.current.splashStrength = 1.0;

      const dx = Math.max(ox, 1 - ox) * aspect;
      const dy = Math.max(oy, 1 - oy);
      const maxCornerDist = Math.hypot(dx, dy) + 0.38;

      stateRef.current.originX = ox;
      stateRef.current.originY = oy;
      stateRef.current.maxRadius = maxCornerDist;

      if (content) {
        gsap.to(content, {
          opacity: 0,
          y: -14,
          scale: 0.985,
          duration: 0.8,
          ease: 'sine.inOut',
        });
      }

      if (onRevealStart) {
        revealStartTimerRef.current = window.setTimeout(() => {
          onRevealStart();
        }, 520);
      }

      const anim = { reveal: 0 };
      gsap.to(anim, {
        reveal: 1,
        duration: 2.15,
        delay: 0.05,
        ease: 'sine.inOut',
        onUpdate: () => {
          stateRef.current.reveal = anim.reveal;
        },
        onComplete: () => {
          onComplete();
        },
      });
    },
    [revealing, onComplete, onRevealStart]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        triggerReveal(window.innerWidth * 0.5, window.innerHeight * 0.5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerReveal]);

  if (reduced) return null;

  return (
    <div
      ref={overlayRef}
      className={`entrance-sheet entrance-sheet--liquid${revealing ? ' is-revealing' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Enter ${profile.name} portfolio`}
      onPointerMove={(e) => {
        const s = stateRef.current;
        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const u = e.clientX / vw;
        const v = 1 - e.clientY / vh;

        s.activeTarget = 1;
        s.pointerX = u;
        s.pointerY = v;
        s.cursorPxX = e.clientX;
        s.cursorPxY = e.clientY;

        if (!s.hasMoved) {
          s.hasMoved = true;
          s.smoothX = u;
          s.smoothY = v;
          s.prevSimX = u;
          s.prevSimY = v;
          s.smoothPxX = e.clientX;
          s.smoothPxY = e.clientY;
        }
      }}
      onPointerLeave={() => {
        stateRef.current.activeTarget = 0;
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        triggerReveal(e.clientX, e.clientY);
      }}
    >
      <div ref={canvasHostRef} className="entrance-sheet__canvas" aria-hidden="true" />

      <div ref={contentRef} className="entrance-sheet__content">
        <p ref={greetingRef} className="entrance-sheet__greeting">
          Hey, I’m{' '}
          <span className="entrance-sheet__signature">
            {profile.name}
            <span className="entrance-sheet__dot" aria-hidden="true">
              .
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
