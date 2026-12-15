import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { projects, profile, type Credential } from './data/content';
import { useReducedMotion } from './hooks/useMedia';
import { usePathname, navigate } from './lib/router';
import { destroyScroll, initScroll, refreshScroll, scrollToSection, scrollToTop } from './lib/scroll';
import { UIContext, NavContext, useNavApi, type UIControls, type NavApi } from './lib/ui';
import { SiteBackground } from './components/SiteBackground';
import { EntranceReveal } from './components/EntranceReveal';
import { ScrollProgress } from './components/ScrollProgress';
import { PointerGlow } from './components/PointerGlow';
import { SiteNav } from './components/SiteNav';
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

function Home({
  heroRevealed,
  readyToFlip,
}: {
  heroRevealed: boolean;
  readyToFlip: boolean;
}) {
  return (
    <>
      <Hero revealed={heroRevealed} readyToFlip={readyToFlip} />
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
          <ArrowRight size={15} className="btn__arrow" />
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [revealStarted, setRevealStarted] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [certificate, setCertificate] = useState<Credential | null>(null);
  const pending = useRef<string | null>(null);

  const project = path.startsWith('/work/')
    ? projects.find((item) => item.slug === path.slice('/work/'.length)) ?? null
    : null;
  const isHome = path === '/';
  const notFound = !isHome && !project;

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    initScroll(reduced);
    return () => destroyScroll();
  }, [reduced]);

  useEffect(() => {
    const pageTitle = project
      ? `${project.name} — ${profile.name}`
      : notFound
        ? `Page not found — ${profile.name}`
        : `${profile.name} — Software Engineer & Security Researcher`;

    document.title = pageTitle;

    const currentUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = currentUrl;

    if (path === '/' && pending.current) {
      const target = pending.current;
      pending.current = null;
      requestAnimationFrame(() => {
        scrollToSection(target, true);
        refreshScroll();
      });
    } else {
      scrollToTop(true);
      requestAnimationFrame(() => refreshScroll());
    }
  }, [path, project, notFound]);

  const handleRevealStart = useCallback(() => {
    setRevealStarted(true);
  }, []);

  const handleEntranceComplete = useCallback(() => {
    setRevealStarted(true);
    setEntered(true);
    requestAnimationFrame(() => refreshScroll());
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
        <SiteBackground />
        <ScrollProgress />
        <PointerGlow />

        {!entered && !reduced && isHome ? (
          <EntranceReveal
            onRevealStart={handleRevealStart}
            onComplete={handleEntranceComplete}
          />
        ) : null}

        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <SiteNav />

        <main id="main">
          {isHome ? (
            <Home
              heroRevealed={revealStarted || entered || reduced}
              readyToFlip={entered || reduced}
            />
          ) : project ? (
            <CaseStudy project={project} />
          ) : (
            <NotFound />
          )}
        </main>

        <SiteFooter />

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
