import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  isTransitioning: boolean;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

interface WebTransitionState {
  x: number;
  y: number;
  vw: number;
  vh: number;
  maxRadius: number;
  nextTheme: Theme;
  angles: number[];
  reaches: number[];
}

const STORAGE_KEY = 'portfolio-theme';
const SPOKE_COUNT = 12;

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  isTransitioning: false,
  toggleTheme: () => {},
});

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors in restricted iframes
  }
  return 'dark';
}

function applyThemeToDom(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? '#EFE6D8' : '#101114');
  }
}

/* Generate subtly organic orb-weaver spoke angles & reach multipliers */
function createWebGeometry(seed: number) {
  const angles: number[] = [];
  const reaches: number[] = [];
  const baseRotation = (seed % 7) * 0.17;
  for (let i = 0; i < SPOKE_COUNT; i++) {
    const baseAngle = (i / SPOKE_COUNT) * Math.PI * 2 + baseRotation;
    const jitter = Math.sin(i * 2.7 + seed) * 0.055;
    angles.push(baseAngle + jitter);
    reaches.push(0.96 + ((Math.cos(i * 3.1 + seed) + 1) * 0.5) * 0.09);
  }
  return { angles, reaches };
}

/* Build a 24-vertex scalloped spider-web polygon (12 spoke tips + 12 catenary valleys) */
function buildWebPolygon(
  cx: number,
  cy: number,
  radius: number,
  angles: number[],
  reaches: number[],
  valleyFactor = 0.81
): string {
  const points: string[] = [];
  const count = angles.length;
  for (let i = 0; i < count; i++) {
    const a1 = angles[i];
    const a2 = i === count - 1 ? angles[0] + Math.PI * 2 : angles[i + 1];
    const midA = (a1 + a2) * 0.5;

    const rSpoke = radius * reaches[i];
    const sx = cx + Math.cos(a1) * rSpoke;
    const sy = cy + Math.sin(a1) * rSpoke;
    points.push(`${sx.toFixed(1)}px ${sy.toFixed(1)}px`);

    const rValley = radius * valleyFactor;
    const vx = cx + Math.cos(midA) * rValley;
    const vy = cy + Math.sin(midA) * rValley;
    points.push(`${vx.toFixed(1)}px ${vy.toFixed(1)}px`);
  }
  return `polygon(${points.join(', ')})`;
}

/* Compute progressive orb-weaver ring radii (tight near hub, wider outer capture spirals) */
function buildRingRadii(maxRadius: number): number[] {
  const ringCount = 12;
  const radii: number[] = [];
  for (let i = 1; i <= ringCount; i++) {
    const t = i / ringCount;
    const eased = 0.14 * t + 0.86 * t * t;
    radii.push(Math.max(26, eased * maxRadius * 1.12));
  }
  return radii;
}

/* Build a single concentric spider-web ring with inward-sagging quadratic catenary strands */
function buildCatenaryRingPath(
  cx: number,
  cy: number,
  ringR: number,
  angles: number[],
  reaches: number[],
  sag = 0.855
): string {
  const count = angles.length;
  const cmds: string[] = [];
  for (let i = 0; i < count; i++) {
    const a1 = angles[i];
    const nextIdx = (i + 1) % count;
    const a2 = nextIdx === 0 ? angles[0] + Math.PI * 2 : angles[nextIdx];
    const midA = (a1 + a2) * 0.5;

    const r1 = ringR * reaches[i];
    const r2 = ringR * reaches[nextIdx];
    const rCtrl = ringR * ((reaches[i] + reaches[nextIdx]) * 0.5) * sag;

    const x1 = cx + Math.cos(a1) * r1;
    const y1 = cy + Math.sin(a1) * r1;
    const x2 = cx + Math.cos(a2) * r2;
    const y2 = cy + Math.sin(a2) * r2;
    const qx = cx + Math.cos(midA) * rCtrl;
    const qy = cy + Math.sin(midA) * rCtrl;

    if (i === 0) {
      cmds.push(`M ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    }
    cmds.push(`Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  cmds.push('Z');
  return cmds.join(' ');
}

function SpiderWebLayers({
  state,
  spokesRef,
  ringsRef,
}: {
  state: WebTransitionState;
  spokesRef: React.RefObject<SVGSVGElement | null>;
  ringsRef: React.RefObject<SVGSVGElement | null>;
}) {
  const { x, y, vw, vh, maxRadius, nextTheme, angles, reaches } = state;
  const toLight = nextTheme === 'light';
  const spokeExtent = maxRadius * 1.24;
  const ringRadii = useMemo(() => buildRingRadii(maxRadius), [maxRadius]);

  /* Palette tuned so silk reads razor-sharp across both receding & incoming themes */
  const primarySilk = toLight ? 'rgba(42, 32, 24, 0.72)' : 'rgba(232, 237, 248, 0.76)';
  const secondarySilk = toLight ? 'rgba(104, 86, 70, 0.44)' : 'rgba(182, 192, 212, 0.44)';
  const redSilk = toLight ? 'rgba(201, 34, 46, 0.92)' : 'rgba(232, 54, 66, 0.94)';
  const redGlow = toLight ? 'rgba(201, 34, 46, 0.28)' : 'rgba(225, 45, 57, 0.34)';
  const silverGlow = toLight ? 'rgba(255, 250, 240, 0.62)' : 'rgba(226, 232, 244, 0.22)';

  const ringPaths = useMemo(
    () =>
      ringRadii.map((r, idx) => ({
        r,
        isCrimson: idx % 3 === 1 || idx === ringRadii.length - 2,
        d: buildCatenaryRingPath(x, y, r, angles, reaches, idx < 3 ? 0.89 : 0.84),
      })),
    [ringRadii, x, y, angles, reaches]
  );

  return (
    <>
      {/* Layer A: Radial Anchor Spokes + Hub Starburst (shoots outward first) */}
      <svg
        ref={spokesRef}
        className="theme-web-layer theme-web-layer--spokes"
        viewBox={`0 0 ${vw} ${vh}`}
        width={vw}
        height={vh}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="web-hub-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={redSilk} stopOpacity="0.95" />
            <stop offset="32%" stopColor={toLight ? '#FFFBF2' : '#E2E7F2'} stopOpacity="0.62" />
            <stop offset="100%" stopColor={redSilk} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle luminous origin knot at exact tap point */}
        <circle cx={x} cy={y} r={42} fill="url(#web-hub-glow)" />
        <circle cx={x} cy={y} r={5.5} fill={redSilk} />
        <circle
          cx={x}
          cy={y}
          r={15}
          fill="none"
          stroke={primarySilk}
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />

        {/* Primary 12 radial silk spokes with dual-stroke glow + sharp core */}
        {angles.map((angle, i) => {
          const isAccentSpoke = i % 3 === 0;
          const ex = x + Math.cos(angle) * spokeExtent * reaches[i];
          const ey = y + Math.sin(angle) * spokeExtent * reaches[i];
          /* Tiny anchor stabilizer fork near hub */
          const forkR = 54;
          const fx = x + Math.cos(angle + 0.08) * forkR;
          const fy = y + Math.sin(angle + 0.08) * forkR;

          return (
            <g key={i}>
              <line
                x1={x}
                y1={y}
                x2={ex}
                y2={ey}
                stroke={isAccentSpoke ? redGlow : silverGlow}
                strokeWidth={isAccentSpoke ? 4.2 : 3}
                strokeLinecap="round"
              />
              <line
                x1={x}
                y1={y}
                x2={ex}
                y2={ey}
                stroke={isAccentSpoke ? redSilk : primarySilk}
                strokeWidth={isAccentSpoke ? 1.45 : 1.05}
                strokeLinecap="round"
              />
              <line
                x1={x}
                y1={y}
                x2={fx}
                y2={fy}
                stroke={secondarySilk}
                strokeWidth="0.75"
              />
            </g>
          );
        })}
      </svg>

      {/* Layer B: Concentric Catenary Silk Rings & Dew-Tension Nodes */}
      <svg
        ref={ringsRef}
        className="theme-web-layer theme-web-layer--rings"
        viewBox={`0 0 ${vw} ${vh}`}
        width={vw}
        height={vh}
        aria-hidden="true"
      >
        {/* Soft aura pass beneath catenary strands */}
        {ringPaths.map((ring, idx) => (
          <path
            key={`glow-${idx}`}
            d={ring.d}
            fill="none"
            stroke={ring.isCrimson ? redGlow : silverGlow}
            strokeWidth={ring.isCrimson ? 4.5 : 2.8}
          />
        ))}

        {/* Crisp primary silk catenary strands */}
        {ringPaths.map((ring, idx) => (
          <path
            key={`core-${idx}`}
            d={ring.d}
            fill="none"
            stroke={ring.isCrimson ? redSilk : primarySilk}
            strokeWidth={ring.isCrimson ? 1.55 : 1.05}
            strokeOpacity={ring.isCrimson ? 0.94 : 0.78}
          />
        ))}

        {/* Gossamer tension-joint beads at spoke-ring intersections */}
        {ringRadii.map((r, rIdx) => {
          if (rIdx % 2 === 0) return null;
          return angles.map((angle, aIdx) => {
            if ((rIdx + aIdx) % 2 !== 0) return null;
            const px = x + Math.cos(angle) * r * reaches[aIdx];
            const py = y + Math.sin(angle) * r * reaches[aIdx];
            const isRedNode = (rIdx + aIdx) % 4 === 0;
            return (
              <circle
                key={`node-${rIdx}-${aIdx}`}
                cx={px}
                cy={py}
                r={isRedNode ? 2.4 : 1.75}
                fill={isRedNode ? redSilk : toLight ? '#241C16' : '#EEF1F6'}
                opacity={isRedNode ? 0.95 : 0.8}
              />
            );
          });
        })}
      </svg>
    </>
  );
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [webOverlay, setWebOverlay] = useState<WebTransitionState | null>(null);
  const spokesRef = useRef<SVGSVGElement>(null);
  const ringsRef = useRef<SVGSVGElement>(null);
  const lockRef = useRef(false);
  const seedRef = useRef(1);

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      if (lockRef.current) return;

      const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const x = origin ? origin.x : vw * 0.85;
      const y = origin ? origin.y : 42;
      const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 36;

      if (prefersReduced) {
        applyThemeToDom(nextTheme);
        setTheme(nextTheme);
        return;
      }

      seedRef.current += 1;
      const { angles, reaches } = createWebGeometry(seedRef.current);
      const nextOverlay: WebTransitionState = {
        x,
        y,
        vw,
        vh,
        maxRadius,
        nextTheme,
        angles,
        reaches,
      };

      const startPoly = buildWebPolygon(x, y, 0, angles, reaches, 0.8);
      /* Final polygon expands far enough that even the deepest catenary valley clears every corner */
      const finalWebRadius = maxRadius / 0.78 + 56;
      const endPoly = buildWebPolygon(x, y, finalWebRadius, angles, reaches, 0.8);
      const ringsEndPoly = buildWebPolygon(x, y, finalWebRadius * 1.06, angles, reaches, 0.82);

      const doc = document as DocumentWithVT;

      /* Fallback path when View Transitions API is unavailable */
      if (typeof doc.startViewTransition !== 'function') {
        lockRef.current = true;
        setIsTransitioning(true);
        flushSync(() => {
          setWebOverlay(nextOverlay);
        });

        const spokesEl = spokesRef.current;
        const ringsEl = ringsRef.current;

        if (spokesEl) {
          spokesEl.animate(
            [
              { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.95 },
              { clipPath: `circle(${maxRadius * 1.2}px at ${x}px ${y}px)`, opacity: 0.95, offset: 0.65 },
              { clipPath: `circle(${maxRadius * 1.25}px at ${x}px ${y}px)`, opacity: 0 },
            ],
            { duration: 1220, easing: 'cubic-bezier(0.2, 1, 0.34, 1)', fill: 'forwards' }
          );
        }
        if (ringsEl) {
          ringsEl.animate(
            [
              { clipPath: startPoly, opacity: 0.95 },
              { clipPath: ringsEndPoly, opacity: 0.92, offset: 0.78 },
              { clipPath: ringsEndPoly, opacity: 0 },
            ],
            { duration: 1260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
        }

        window.setTimeout(() => {
          applyThemeToDom(nextTheme);
          setTheme(nextTheme);
        }, 380);

        window.setTimeout(() => {
          setWebOverlay(null);
          lockRef.current = false;
          setIsTransitioning(false);
        }, 1280);
        return;
      }

      /* Primary Path: Synchronized 3-Layer Spider-Web View Transition */
      lockRef.current = true;
      setIsTransitioning(true);
      document.documentElement.classList.add('theme-web-active');

      const transition = doc.startViewTransition(() => {
        applyThemeToDom(nextTheme);
        flushSync(() => {
          setTheme(nextTheme);
          setWebOverlay(nextOverlay);
        });
      });

      transition.ready
        .then(() => {
          /* 1. Radial anchor spokes lance outward first from tap origin */
          document.documentElement.animate(
            [
              { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0 },
              { clipPath: `circle(${maxRadius * 0.58}px at ${x}px ${y}px)`, opacity: 1, offset: 0.24 },
              { clipPath: `circle(${maxRadius * 1.22}px at ${x}px ${y}px)`, opacity: 0.92, offset: 0.68 },
              { clipPath: `circle(${maxRadius * 1.26}px at ${x}px ${y}px)`, opacity: 0 },
            ],
            {
              duration: 1260,
              easing: 'cubic-bezier(0.18, 1, 0.32, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(theme-web-spokes)',
            }
          );

          /* 2. Concentric catenary web rings & dew-tension nodes weave slightly ahead of theme frontier */
          document.documentElement.animate(
            [
              { clipPath: startPoly, opacity: 0 },
              { clipPath: buildWebPolygon(x, y, finalWebRadius * 0.28, angles, reaches, 0.8), opacity: 1, offset: 0.18 },
              { clipPath: ringsEndPoly, opacity: 0.94, offset: 0.78 },
              { clipPath: ringsEndPoly, opacity: 0 },
            ],
            {
              duration: 1280,
              delay: 50,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(theme-web-rings)',
            }
          );

          /* 3. The new Light/Dark theme unfolds inside the 24-vertex scalloped spider-web polygon */
          document.documentElement.animate(
            {
              clipPath: [startPoly, endPoly],
            },
            {
              duration: 1120,
              delay: 85,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Graceful fallback if transition is aborted
        });

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-web-active');
        setWebOverlay(null);
        lockRef.current = false;
        setIsTransitioning(false);
      });
    },
    [theme]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isTransitioning, toggleTheme }),
    [theme, isTransitioning, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {webOverlay ? (
        <SpiderWebLayers
          state={webOverlay}
          spokesRef={spokesRef}
          ringsRef={ringsRef}
        />
      ) : null}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
