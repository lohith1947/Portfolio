import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { profile } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { useScrollLock } from '../hooks/useScrollLock';
import { detectSoftwareGl, scheduleAfterDraw } from '../lib/webgl';

interface EntranceRevealProps {
  onComplete: () => void;
}

const SMOKE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uVelocity;
  uniform float uPointerActive;
  uniform vec2 uShockPos;
  uniform float uShockTime;
  uniform float uShockActive;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    /* Gentle organic 3D surface undulation */
    float wave =
      sin(pos.x * 0.38 + uTime * 0.65) * 0.22 +
      cos(pos.y * 0.44 - uTime * 0.52) * 0.18 +
      sin((pos.x - pos.y) * 0.26 + uTime * 0.42) * 0.14;

    /* Pointer lift/depression in world plane coordinates */
    vec2 pWorld = (uPointer - 0.5) * vec2(22.0, 14.0);
    float distP = length(pos.xy - pWorld);
    float ptrInfluence = exp(-distP * distP * 0.14) * uPointerActive;
    wave += ptrInfluence * (0.48 + length(uVelocity) * 1.4);

    /* Radial shockwave when user clicks/taps to enter */
    if (uShockActive > 0.5) {
      vec2 sWorld = (uShockPos - 0.5) * vec2(22.0, 14.0);
      float distS = length(pos.xy - sWorld);
      float front = uShockTime * 20.0;
      float delta = distS - front;
      float env = exp(-delta * delta * 0.35) * max(0.0, 1.0 - uShockTime * 0.88);
      wave += cos(delta * 2.0) * env * 1.15;
    }

    pos.z += wave;
    vElevation = wave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SMOKE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec2 uTrail;
  uniform vec2 uVelocity;
  uniform float uPointerActive;
  uniform vec2 uShockPos;
  uniform float uShockTime;
  uniform float uShockActive;

  varying vec2 vUv;
  varying float vElevation;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
    vec2 trail = (uTrail - 0.5) * vec2(aspect, 1.0);

    /* Pointer swirl & drift wake through the smoke */
    vec2 toPtr = p - ptr;
    float dPtr = length(toPtr);
    float speed = clamp(length(uVelocity) * 6.5, 0.0, 1.8);
    float swirlRadius = exp(-dPtr * dPtr * 5.2) * uPointerActive;
    float swirlAngle = swirlRadius * (1.25 + speed * 1.15);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    vec2 warped = p + (mat2(cs, -sn, sn, cs) * toPtr - toPtr) * 0.55;

    /* Directional push along mouse motion */
    warped -= uVelocity * exp(-dPtr * dPtr * 3.8) * 1.65 * uPointerActive;

    /* Secondary soft trailing mist wake */
    vec2 toTrail = p - trail;
    float dTrail = length(toTrail);
    float trailMask = exp(-dTrail * dTrail * 4.2) * uPointerActive;
    warped += normalize(toTrail + 0.0001) * trailMask * 0.055;

    /* Shockwave distortion ring on tap/click */
    float shockGlow = 0.0;
    if (uShockActive > 0.5) {
      vec2 sp = (uShockPos - 0.5) * vec2(aspect, 1.0);
      float sd = length(p - sp);
      float ring = sd - uShockTime * 1.75;
      float ringEnv = exp(-ring * ring * 34.0) * max(0.0, 1.0 - uShockTime * 0.9);
      warped += normalize(p - sp + 0.0001) * ringEnv * 0.14;
      shockGlow = ringEnv * 0.32;
    }

    float t = uTime * 0.16;

    /* Layered domain-warped FBM for drifting green smoke plumes */
    vec2 q = vec2(
      fbm(warped * 2.15 + vec2(t * 0.9, -t * 0.55)),
      fbm(warped * 2.15 + vec2(-t * 0.65 + 4.3, t * 0.78 + 1.9))
    );

    vec2 r = vec2(
      fbm(warped * 2.6 + 1.9 * q + vec2(1.7 - t * 0.45, 9.2 + t * 0.38)),
      fbm(warped * 2.6 + 1.9 * q + vec2(8.3 + t * 0.32, 2.8 - t * 0.5))
    );

    float mist = fbm(warped * 2.25 + 1.65 * r);
    float wisps = smoothstep(0.24, 0.84, mist);
    float curl = smoothstep(0.2, 0.85, length(q) * 0.72);

    /* Portfolio botanical green smoky palette (deep olive moss -> calm #7da14c -> luminous sage highlight) */
    vec3 colDeep = vec3(0.11, 0.145, 0.075);
    vec3 colMoss = vec3(0.31, 0.41, 0.19);
    vec3 colSheet = vec3(0.49, 0.63, 0.30);
    vec3 colMist = vec3(0.65, 0.79, 0.44);
    vec3 colGlow = vec3(0.82, 0.91, 0.66);

    vec3 color = mix(colDeep, colMoss, smoothstep(0.12, 0.62, mist));
    color = mix(color, colSheet, wisps * 0.85);
    color = mix(color, colMist, smoothstep(0.45, 0.92, curl * wisps + vElevation * 0.14));

    /* Interactive warm light bloom where cursor parts the smoke */
    float cursorMist = (swirlRadius * 0.55 + trailMask * 0.25) * (0.45 + 0.55 * wisps);
    color = mix(color, colGlow, clamp(cursorMist * 0.52 + shockGlow, 0.0, 0.68));

    /* Soft atmospheric vignette so center typography reads effortlessly */
    float vig = 1.0 - smoothstep(0.38, 1.38, length(p * vec2(0.85, 1.05)));
    color *= mix(0.68, 1.04, vig);

    /* Subtle film grain to prevent banding */
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.018;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function EntranceReveal({ onComplete }: EntranceRevealProps) {
  const reduced = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [revealing, setRevealing] = useState(false);

  const stateRef = useRef({
    pointerX: 0.5,
    pointerY: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    trailX: 0.5,
    trailY: 0.5,
    velX: 0,
    velY: 0,
    activeTarget: 0,
    activeSmooth: 0,
    shockActive: false,
    shockX: 0.5,
    shockY: 0.5,
    shockTime: 0,
  });

  useScrollLock(true);

  useEffect(() => {
    if (reduced) {
      onComplete();
    }
  }, [reduced, onComplete]);

  /* Mount interactive Three.js 3D smoky green fluid sheet */
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || reduced) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(window.innerWidth, 320);
    const height = Math.max(window.innerHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x526b32);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 9.0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const segX = isSoftwareGl ? 24 : 44;
    const segY = isSoftwareGl ? 16 : 28;
    const geo = new THREE.PlaneGeometry(24, 15, segX, segY);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uTrail: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0.5, 0.5) },
      uShockTime: { value: 0 },
      uShockActive: { value: 0 },
    };

    const smokeMat = new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERTEX,
      fragmentShader: SMOKE_FRAGMENT,
      uniforms,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, smokeMat);
    scene.add(mesh);

    const onResize = () => {
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      const prevX = s.smoothX;
      const prevY = s.smoothY;

      s.smoothX = THREE.MathUtils.damp(s.smoothX, s.pointerX, 6.5, delta);
      s.smoothY = THREE.MathUtils.damp(s.smoothY, s.pointerY, 6.5, delta);
      s.trailX = THREE.MathUtils.damp(s.trailX, s.smoothX, 2.6, delta);
      s.trailY = THREE.MathUtils.damp(s.trailY, s.smoothY, 2.6, delta);
      s.activeSmooth = THREE.MathUtils.damp(s.activeSmooth, s.activeTarget, 4.0, delta);

      const instVx = (s.smoothX - prevX) / Math.max(delta, 0.008);
      const instVy = (s.smoothY - prevY) / Math.max(delta, 0.008);
      s.velX = THREE.MathUtils.damp(s.velX, THREE.MathUtils.clamp(instVx * 0.12, -0.35, 0.35), 5.5, delta);
      s.velY = THREE.MathUtils.damp(s.velY, THREE.MathUtils.clamp(instVy * 0.12, -0.35, 0.35), 5.5, delta);

      if (s.shockActive) {
        s.shockTime += delta;
      }

      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.set(s.smoothX, s.smoothY);
      uniforms.uTrail.value.set(s.trailX, s.trailY);
      uniforms.uVelocity.value.set(s.velX, s.velY);
      uniforms.uPointerActive.value = s.activeSmooth;
      uniforms.uShockPos.value.set(s.shockX, s.shockY);
      uniforms.uShockTime.value = s.shockTime;
      uniforms.uShockActive.value = s.shockActive ? 1 : 0;

      /* Subtle 3D tilt following cursor drift */
      mesh.rotation.y = (s.smoothX - 0.5) * 0.06;
      mesh.rotation.x = -(s.smoothY - 0.5) * 0.045;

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
      window.removeEventListener('resize', onResize);
      geo.dispose();
      smokeMat.dispose();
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

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const overlay = overlayRef.current;
      const ring = ringRef.current;
      const content = contentRef.current;

      stateRef.current.shockX = clientX / vw;
      stateRef.current.shockY = 1 - clientY / vh;
      stateRef.current.shockTime = 0;
      stateRef.current.shockActive = true;

      if (!overlay) {
        onComplete();
        return;
      }

      const maxRadius = Math.hypot(Math.max(clientX, vw - clientX), Math.max(clientY, vh - clientY)) + 90;
      const anim = { radius: 0 };

      if (content) {
        gsap.to(content, {
          opacity: 0,
          y: -10,
          duration: 0.36,
          ease: 'power2.in',
        });
      }

      if (ring) {
        gsap.set(ring, {
          left: clientX,
          top: clientY,
          width: 0,
          height: 0,
          opacity: 0.6,
        });
        gsap.to(ring, {
          width: maxRadius * 2,
          height: maxRadius * 2,
          opacity: 0,
          duration: 1.02,
          ease: 'expo.inOut',
        });
      }

      gsap.to(anim, {
        radius: maxRadius,
        duration: 1.02,
        ease: 'expo.inOut',
        onUpdate: () => {
          const r = anim.radius;
          const feather = Math.min(64, r * 0.28 + 18);
          const mask = `radial-gradient(circle at ${clientX}px ${clientY}px, transparent ${r.toFixed(1)}px, rgba(0,0,0,0.88) ${(r + feather * 0.5).toFixed(1)}px, #000 ${(r + feather).toFixed(1)}px)`;
          overlay.style.webkitMaskImage = mask;
          overlay.style.maskImage = mask;
        },
        onComplete: () => {
          onComplete();
        },
      });
    },
    [revealing, onComplete]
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
      className={`entrance-sheet${revealing ? ' is-revealing' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Enter ${profile.name} portfolio`}
      onPointerMove={(e) => {
        stateRef.current.activeTarget = 1;
        stateRef.current.pointerX = e.clientX / Math.max(window.innerWidth, 1);
        stateRef.current.pointerY = 1 - e.clientY / Math.max(window.innerHeight, 1);
      }}
      onPointerLeave={() => {
        stateRef.current.activeTarget = 0;
      }}
      onClick={(e) => triggerReveal(e.clientX, e.clientY)}
    >
      <div ref={canvasHostRef} className="entrance-sheet__canvas" aria-hidden="true" />
      <div ref={ringRef} className="entrance-sheet__ring" aria-hidden="true" />

      <div ref={contentRef} className="entrance-sheet__content">
        <p className="entrance-sheet__greeting">
          Hey, I’m <span className="entrance-sheet__signature">{profile.name}</span>
        </p>
        <p className="entrance-sheet__cue">Part the mist anywhere to step inside</p>
      </div>
    </div>
  );
}
