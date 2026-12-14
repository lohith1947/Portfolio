import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, profile, type Credential } from './data/content';
import { usePathname, navigate } from './lib/router';
import { scrollToSection, scrollToTop, setLenis, refreshScroll } from './lib/scroll';
import { UIContext, NavContext, useNavApi, type UIControls, type NavApi } from './lib/ui';
import { useReducedMotion } from './hooks/useMedia';
import { SiteBackground } from './components/SiteBackground';
import { SiteNav } from './components/SiteNav';
import { ScrollProgress } from './components/ScrollProgress';
import { EntranceReveal } from './components/EntranceReveal';
import { PointerGlow } from './components/PointerGlow';
import { Hero } from './components/Hero';
import { Ticker } from './components/Ticker';
import { Work } from './components/Work';
import { Capabilities } from './components/Capabilities';
import { Experience } from './components/Experience';
import { SiteFooter } from './components/SiteFooter';
import { CaseStudy } from './components/CaseStudy';
import { ResumeDialog } from './components/ResumeDialog';
import { Lightbox } from './components/Lightbox';
import { ArrowRight } from './components/Icons';

function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Work />
      <Capabilities />
      <Experience />
    </>
  );
}

function NotFound() {
  const api = useNavApi();
  return (
    <section className="not-found">
      <div className="shell">
        <p className="not-found__code">404</p>
        <h1>That page is not on file.</h1>
        <p className="not-found__copy">The selected work index is the best place to start.</p>
        <button type="button" className="btn btn--primary" onClick={api.goHome}>
          <span>Return home</span>
          <ArrowRight size={16} className="btn__arrow" />
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [certificate, setCertificate] = useState<Credential | null>(null);
  const pending = useRef<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const hasMountedRef = useRef(false);

  const project = path.startsWith('/work/')
    ? projects.find((item) => item.slug === path.slice('/work/'.length)) ?? null
    : null;
  const isHome = path === '/';
  const notFound = !isHome && !project;

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  /* Ultra-smooth Lenis scrolling synced with GSAP ScrollTrigger */
  useEffect(() => {
    if (reduced) {
      setLenis(null);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.055,
      wheelMultiplier: 0.84,
      touchMultiplier: 1.35,
      smoothWheel: true,
    });
    setLenis(lenis);
    const update = (time: number) => lenis.raf(time * 1000);
    const onScroll = () => ScrollTrigger.update();

    lenis.on('scroll', onScroll);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  /* Sync document title, smooth route transition, and scroll position */
  useEffect(() => {
    document.title = project
      ? `${project.name} — ${profile.name}`
      : notFound
        ? `Page not found — ${profile.name}`
        : `${profile.name} — Software Engineer & Security Researcher`;

    if (hasMountedRef.current && !reduced && mainRef.current) {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
    hasMountedRef.current = true;

    if (path === '/' && pending.current) {
      const target = pending.current;
      pending.current = null;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          refreshScroll();
          ScrollTrigger.refresh();
          scrollToSection(target, true);
          window.setTimeout(() => scrollToSection(target, true), 160);
        });
      });
    } else {
      scrollToTop(true);
      requestAnimationFrame(() => {
        refreshScroll();
        ScrollTrigger.refresh();
      });
    }

    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    return () => window.clearTimeout(timer);
  }, [path, project, notFound, reduced]);

  const handleEnterComplete = useCallback(() => {
    setEntered(true);
    requestAnimationFrame(() => {
      refreshScroll();
      ScrollTrigger.refresh();
    });
  }, []);

  const goToSection = useCallback(
    (id: string) => {
      if (path !== '/') {
        pending.current = id;
        navigate('/');
      } else {
        scrollToSection(id);
      }
    },
    [path]
  );

  const goHome = useCallback(() => {
    if (path !== '/') navigate('/');
    else scrollToTop();
  }, [path]);

  const goToProject = useCallback((slug: string) => {
    navigate(`/work/${slug}`);
  }, []);

  const navApi = useMemo<NavApi>(
    () => ({ path, goToSection, goHome, goToProject }),
    [path, goToSection, goHome, goToProject]
  );

  const ui = useMemo<UIControls>(
    () => ({
      openResume: () => setResumeOpen(true),
      openCert: (credential) => setCertificate(credential),
    }),
    []
  );

  return (
    <UIContext.Provider value={ui}>
      <NavContext.Provider value={navApi}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <SiteBackground />
        <PointerGlow />
        <ScrollProgress />
        <SiteNav />

        <main id="main" ref={mainRef}>
          {isHome ? <Home /> : project ? <CaseStudy project={project} /> : <NotFound />}
        </main>

        <SiteFooter />

        {!entered ? <EntranceReveal onComplete={handleEnterComplete} /> : null}

        <ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} />
        {certificate ? (
          <Lightbox
            credential={certificate}
            onSelect={setCertificate}
            onClose={() => setCertificate(null)}
          />
        ) : null}
      </NavContext.Provider>
    </UIContext.Provider>
  );
}
