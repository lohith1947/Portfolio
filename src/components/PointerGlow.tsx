import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useMedia';

export function PointerGlow() {
  const reduced = useReducedMotion();
  const auraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    const aura = auraRef.current;
    if (!aura) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let auraX = targetX;
    let auraY = targetY;
    let visible = false;
    let rafId = 0;

    const show = () => {
      if (!visible) {
        visible = true;
        aura.classList.add('is-visible');
      }
    };

    const hide = () => {
      visible = false;
      aura.classList.remove('is-visible');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      show();

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const interactive = Boolean(el?.closest('a, button, [role="button"], .portrait-stage'));
      aura.classList.toggle('is-hover', interactive);
    };

    const tick = () => {
      auraX += (targetX - auraX) * 0.16;
      auraY += (targetY - auraY) * 0.16;
      aura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', hide);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', hide);
    };
  }, [reduced]);

  if (reduced) return null;

  return <div ref={auraRef} className="pointer-glow__aura" aria-hidden="true" />;
}
