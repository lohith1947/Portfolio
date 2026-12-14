import { useEffect } from 'react';
import { setScrollLock } from '../lib/scroll';

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    setScrollLock(true);
    return () => setScrollLock(false);
  }, [active]);
}
