import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useMedia';

interface Portrait3DProps {
  src: string;
  alt: string;
  readyToFlip?: boolean;
}

/* Module-scoped guard so the first-visit 360deg flip plays once per visit */
let hasPlayedPortrait360 = false;

const WEB_SIZE = 440;
const WEB_CENTER = WEB_SIZE / 2;
const SPOKE_COUNT = 12;

function buildPortraitWeb() {
  const angles: number[] = [];
  const reaches: number[] = [];

  for (let i = 0; i < SPOKE_COUNT; i++) {
    const base = (i / SPOKE_COUNT) * Math.PI * 2 - Math.PI / 12;
    const organicJitter = Math.sin(i * 2.35) * 0.045;
    angles.push(base + organicJitter);
    reaches.push(0.95 + ((Math.cos(i * 3.1) + 1) * 0.5) * 0.08);
  }

  const maxR = 208;
  const spokes = angles.map((angle, i) => ({
    x2: WEB_CENTER + Math.cos(angle) * maxR * reaches[i],
    y2: WEB_CENTER + Math.sin(angle) * maxR * reaches[i],
    accent: i % 3 === 0,
  }));

  /* Concentric catenary silk rings framing outward from behind the circular portrait */
  const ringRadii = [118, 138, 158, 178, 198];
  const rings = ringRadii.map((r, ringIdx) => {
    const sag = 0.875 - ringIdx * 0.008;
    const cmds: string[] = [];

    for (let i = 0; i < SPOKE_COUNT; i++) {
      const a1 = angles[i];
      const nextIdx = (i + 1) % SPOKE_COUNT;
      const a2 = nextIdx === 0 ? angles[0] + Math.PI * 2 : angles[nextIdx];
      const midA = (a1 + a2) * 0.5;

      const r1 = r * reaches[i];
      const r2 = r * reaches[nextIdx];
      const rCtrl = r * ((reaches[i] + reaches[nextIdx]) * 0.5) * sag;

      const x1 = WEB_CENTER + Math.cos(a1) * r1;
      const y1 = WEB_CENTER + Math.sin(a1) * r1;
      const x2 = WEB_CENTER + Math.cos(a2) * r2;
      const y2 = WEB_CENTER + Math.sin(a2) * r2;
      const qx = WEB_CENTER + Math.cos(midA) * rCtrl;
      const qy = WEB_CENTER + Math.sin(midA) * rCtrl;

      if (i === 0) cmds.push(`M ${x1.toFixed(1)} ${y1.toFixed(1)}`);
      cmds.push(`Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
    cmds.push('Z');

    return {
      d: cmds.join(' '),
      accent: ringIdx === 1 || ringIdx === 3,
      outer: ringIdx === ringRadii.length - 1,
    };
  });

  const nodes: Array<{ x: number; y: number; accent: boolean }> = [];
  [138, 158, 178].forEach((r, rIdx) => {
    angles.forEach((angle, aIdx) => {
      if ((rIdx + aIdx) % 2 !== 0) return;
      nodes.push({
        x: WEB_CENTER + Math.cos(angle) * r * reaches[aIdx],
        y: WEB_CENTER + Math.sin(angle) * r * reaches[aIdx],
        accent: (rIdx + aIdx) % 4 === 0,
      });
    });
  });

  return { spokes, rings, nodes };
}

export function Portrait3D({ src, alt, readyToFlip = true }: Portrait3DProps) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const webRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const [isSpinning, setIsSpinning] = useState(false);

  const webGeometry = useMemo(() => buildPortraitWeb(), []);

  const targetRef = useRef({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
    hover: false,
  });
  const spinAngleRef = useRef(0);
  const spinTweenRef = useRef<gsap.core.Timeline | null>(null);

  /* Execute silky weighted 360-degree Y-axis flip of the circular portrait medallion */
  const triggerFlip360 = useCallback(() => {
    const rotor = rotorRef.current;
    if (!rotor || reduced) return;

    spinTweenRef.current?.kill();
    setIsSpinning(true);

    const nextAngle = spinAngleRef.current + 360;
    spinAngleRef.current = nextAngle;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsSpinning(false);
        spinTweenRef.current = null;
      },
    });

    tl.to(
      rotor,
      {
        rotateY: nextAngle,
        duration: 1.32,
        ease: 'power3.inOut',
      },
      0
    )
      .to(
        rotor,
        {
          scale: 1.055,
          z: 36,
          duration: 0.58,
          ease: 'power2.out',
        },
        0
      )
      .to(
        rotor,
        {
          scale: 1,
          z: 0,
          duration: 0.74,
          ease: 'power3.out',
        },
        0.58
      );

    spinTweenRef.current = tl;
  }, [reduced]);

  /* First-visit 360deg portrait flip triggered right after the entrance silk reveal clears */
  useEffect(() => {
    if (!readyToFlip || reduced || hasPlayedPortrait360) return;

    const timer = window.setTimeout(() => {
      if (hasPlayedPortrait360) return;
      hasPlayedPortrait360 = true;
      triggerFlip360();
    }, 180);

    return () => {
      window.clearTimeout(timer);
    };
  }, [readyToFlip, reduced, triggerFlip360]);

  useEffect(() => {
    return () => {
      spinTweenRef.current?.kill();
    };
  }, []);

  /* Smooth damped magnetic tilt for the portrait card + subtle opposing parallax on the web */
  useEffect(() => {
    if (reduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    let smoothRx = 0;
    let smoothRy = 0;
    let smoothGx = 50;
    let smoothGy = 35;

    const damp = (current: number, target: number, lambda: number, dt: number) =>
      current + (target - current) * (1 - Math.exp(-lambda * dt));

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = targetRef.current;

      smoothRx = damp(smoothRx, t.rx, 6.4, dt);
      smoothRy = damp(smoothRy, t.ry, 6.4, dt);
      smoothGx = damp(smoothGx, t.gx, 6.4, dt);
      smoothGy = damp(smoothGy, t.gy, 6.4, dt);

      if (tiltRef.current) {
        const lift = t.hover ? -4 : 0;
        tiltRef.current.style.transform = `perspective(1200px) rotateX(${smoothRx.toFixed(2)}deg) rotateY(${smoothRy.toFixed(2)}deg) translateY(${lift}px)`;
        tiltRef.current.style.setProperty('--glare-x', `${smoothGx.toFixed(1)}%`);
        tiltRef.current.style.setProperty('--glare-y', `${smoothGy.toFixed(1)}%`);
      }

      if (webRef.current) {
        const wx = -smoothRy * 0.45;
        const wy = smoothRx * 0.45;
        webRef.current.style.transform = `translate3d(${wx.toFixed(2)}px, ${wy.toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    targetRef.current.ry = (nx - 0.5) * 14;
    targetRef.current.rx = (0.5 - ny) * 12;
    targetRef.current.gx = nx * 100;
    targetRef.current.gy = ny * 100;
    targetRef.current.hover = true;
  };

  const onPointerLeave = () => {
    targetRef.current.rx = 0;
    targetRef.current.ry = 0;
    targetRef.current.gx = 50;
    targetRef.current.gy = 35;
    targetRef.current.hover = false;
  };

  return (
    <div
      className={`portrait-stage${isSpinning ? ' is-spinning' : ''}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={triggerFlip360}
    >
      {/* Architectural spider-web structure behind the portrait */}
      <svg
        ref={webRef}
        className="portrait-stage__web"
        viewBox={`0 0 ${WEB_SIZE} ${WEB_SIZE}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="portrait-web-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="0.92" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="portrait-web-mask">
            <rect width={WEB_SIZE} height={WEB_SIZE} fill="url(#portrait-web-fade)" />
          </mask>
        </defs>

        <g mask="url(#portrait-web-mask)">
          {/* Radial silk spokes */}
          {webGeometry.spokes.map((spoke, i) => (
            <line
              key={`spoke-${i}`}
              x1={WEB_CENTER}
              y1={WEB_CENTER}
              x2={spoke.x2}
              y2={spoke.y2}
              className={
                spoke.accent
                  ? 'portrait-web__spoke portrait-web__spoke--accent'
                  : 'portrait-web__spoke'
              }
            />
          ))}

          {/* Concentric scalloped catenary silk rings */}
          {webGeometry.rings.map((ring, i) => (
            <path
              key={`ring-${i}`}
              d={ring.d}
              fill="none"
              className={
                ring.accent
                  ? 'portrait-web__ring portrait-web__ring--accent'
                  : ring.outer
                  ? 'portrait-web__ring portrait-web__ring--outer'
                  : 'portrait-web__ring'
              }
            />
          ))}

          {/* Precision silk intersection nodes */}
          {webGeometry.nodes.map((node, i) => (
            <circle
              key={`node-${i}`}
              cx={node.x}
              cy={node.y}
              r={node.accent ? 2.2 : 1.5}
              className={
                node.accent
                  ? 'portrait-web__node portrait-web__node--accent'
                  : 'portrait-web__node'
              }
            />
          ))}
        </g>
      </svg>

      <div ref={tiltRef} className="hero__portrait-tilt">
        <div ref={rotorRef} className="hero__portrait-rotor">
          {/* Front Face: Editorial Portrait Photograph */}
          <div className="hero__portrait-frame hero__portrait-face hero__portrait-face--front">
            <img
              src={src}
              alt={alt}
              width={900}
              height={900}
              fetchPriority="high"
            />
            <span className="portrait-stage__sheen" aria-hidden="true" />
          </div>

          {/* Back Face: Sculpted Obsidian-Silver Monogram Medallion glimpsed mid-360° flip */}
          <div
            className="hero__portrait-frame hero__portrait-face hero__portrait-face--back"
            aria-hidden="true"
          >
            <div className="portrait-medallion">
              <span className="portrait-medallion__ring" />
              <span className="portrait-medallion__mono">LM</span>
              <span className="portrait-medallion__dot" />
            </div>
          </div>
        </div>
      </div>

      <div className="portrait-stage__shadow" aria-hidden="true" />
    </div>
  );
}
