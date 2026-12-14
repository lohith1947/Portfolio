import type Lenis from 'lenis';

let instance: Lenis | null = null;
let lockCount = 0;

export function setLenis(next: Lenis | null) {
  instance = next;
}

/** Re-measure the page after a route change so scroll targets are not clamped
 *  against the previous page's height. */
export function refreshScroll() {
  instance?.resize();
}

export function setScrollLock(locked: boolean) {
  lockCount = Math.max(0, lockCount + (locked ? 1 : -1));
  const active = lockCount > 0;

  document.documentElement.classList.toggle('scroll-locked', active);
  document.documentElement.style.overflow = active ? 'hidden' : '';

  if (!instance) return;
  if (active) instance.stop();
  else instance.start();
}

export function scrollToY(y: number, immediate = false) {
  if (instance) {
    instance.scrollTo(y, { immediate, duration: immediate ? 0 : 1.1 });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
}

export function scrollToSection(id: string, immediate = false) {
  const element = document.getElementById(id);
  if (!element) {
    scrollToY(0, immediate);
    return;
  }
  const offset = id === 'top' ? 0 : 86;
  const top = element.getBoundingClientRect().top + window.scrollY - offset;
  scrollToY(Math.max(0, top), immediate);
}

export function scrollToTop(immediate = false) {
  scrollToY(0, immediate);
}
