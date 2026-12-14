import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useMedia';

const STRIP_ITEMS = [
  'Software Development',
  'Network Forensics',
  'Prompt Security',
  'Intrusion Detection',
  'Packet Analysis',
  'Applied Machine Learning',
  'Relational Schemas',
  'SOC Alert Triage',
];

export function Ticker() {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap || reduced) return;

    let direction = 1;
    let baseSpeed = 48; // px per second
    let velocityBoost = 0;
    let offset = 0;
    let hovering = false;

    const getLoopWidth = () => track.scrollWidth / 2;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const vel = self.getVelocity();
        if (Math.abs(vel) > 15) {
          direction = vel >= 0 ? 1 : -1;
          velocityBoost = Math.min(Math.abs(vel) * 0.14, 340);
        }
      },
    });

    const onEnter = () => {
      hovering = true;
    };
    const onLeave = () => {
      hovering = false;
    };
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      const loopW = getLoopWidth();
      if (loopW <= 0) return;

      velocityBoost *= Math.exp(-5.5 * dt);
      const speed = (hovering ? baseSpeed * 0.25 : baseSpeed) + velocityBoost;
      offset = (offset + direction * speed * dt) % loopW;
      if (offset < 0) offset += loopW;

      track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      track.style.transform = '';
    };
  }, [reduced]);

  return (
    <div ref={wrapRef} className="ticker" aria-hidden="true">
      <div ref={trackRef} className="ticker__track">
        {[0, 1].map((dup) => (
          <div className="ticker__group" key={dup}>
            {STRIP_ITEMS.map((item) => (
              <span className="ticker__item" key={`${dup}-${item}`}>
                <span className="ticker__dot" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
