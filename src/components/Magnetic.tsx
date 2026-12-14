import { useRef, type ReactNode } from 'react';
import { useFinePointer, useReducedMotion } from '../hooks/useMedia';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({ children, strength = 0.22, className = '' }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  const move = (event: React.PointerEvent<HTMLSpanElement>) => {
    const element = ref.current;
    if (!element || !fine || reduced) return;
    const rect = element.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const x = Math.max(-9, Math.min(9, dx * strength));
    const y = Math.max(-9, Math.min(9, dy * strength));
    element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <span ref={ref} className={`magnetic ${className}`.trim()} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </span>
  );
}
