import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenis: Lenis | null = null;
let rafCallback: ((time: number) => void) | null = null;
let lockCount = 0;

/* Butter-smooth velvet inertial scrolling synced frame-for-frame with GSAP */
export function initScroll(reduced: boolean) {
  destroyScroll();
  if (reduced) return;

  lenis = new Lenis({
    lerp: 0.068,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.35,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.075,
    prevent: (node) =>
      node.tagName === 'DIALOG' || Boolean(node.closest('dialog, [data-lenis-prevent]')),
  });

  lenis.on('scroll', ScrollTrigger.update);

  rafCallback = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(rafCallback);
  gsap.ticker.lagSmoothing(0);

  if (lockCount > 0) {
    lenis.stop();
  }
}

export function destroyScroll() {
  if (rafCallback) {
    gsap.ticker.remove(rafCallback);
    rafCallback = null;
  }
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}

export function refreshScroll() {
  lenis?.resize();
  ScrollTrigger.refresh();
}

export function setScrollLock(locked: boolean) {
  lockCount = Math.max(0, lockCount + (locked ? 1 : -1));
  const active = lockCount > 0;

  document.documentElement.classList.toggle('scroll-locked', active);
  document.documentElement.style.overflow = active ? 'hidden' : '';

  if (lenis) {
    if (active) lenis.stop();
    else lenis.start();
  }
}

export function scrollToY(y: number, immediate = false) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenis && !prefersReduced) {
    lenis.scrollTo(y, {
      immediate,
      duration: immediate ? 0 : 1.45,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  window.scrollTo({
    top: y,
    behavior: immediate || prefersReduced ? 'auto' : 'smooth',
  });
}

export function scrollToSection(id: string, immediate = false) {
  const element = document.getElementById(id);
  if (!element) {
    scrollToY(0, immediate);
    return;
  }
  const offset = id === 'top' ? 0 : 88;
  const top = element.getBoundingClientRect().top + window.scrollY - offset;
  scrollToY(Math.max(0, top), immediate);
}

export function scrollToTop(immediate = false) {
  scrollToY(0, immediate);
}
