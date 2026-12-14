import { useEffect, useRef, useState } from 'react';
import { profile, navItems } from '../data/content';
import { useScrollLock } from '../hooks/useScrollLock';
import { useNavApi, useUI } from '../lib/ui';
import { FindMeOnline } from './FindMeOnline';
import { ArrowUpRight, Close, Menu } from './Icons';

export function SiteNav() {
  const api = useNavApi();
  const ui = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const menuRef = useRef<HTMLDialogElement>(null);
  const lastScrollY = useRef(0);

  useScrollLock(menuOpen);

  /* Hide floating pill on scroll down, reveal on scroll up */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (menuOpen) {
        setHidden(false);
      } else if (y > 140 && y > lastScrollY.current + 6) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 80) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  /* Active section observer on home route */
  useEffect(() => {
    if (api.path !== '/') {
      setActiveId(api.path.startsWith('/work/') ? 'work' : '');
      return;
    }

    const sectionIds = navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = '';
        let bestRatio = 0;
        for (const [id, ratio] of ratios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (window.scrollY < 260) {
          setActiveId('');
        } else if (bestId) {
          setActiveId(bestId);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [api.path]);

  useEffect(() => {
    const dialog = menuRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) dialog.showModal();
    if (!menuOpen && dialog.open) dialog.close();
  }, [menuOpen]);

  const closeMenu = () => {
    if (menuRef.current?.open) menuRef.current.close();
    setMenuOpen(false);
  };

  const goFromMenu = (id: string) => {
    closeMenu();
    window.setTimeout(() => api.goToSection(id), 40);
  };

  const openResumeFromMenu = () => {
    closeMenu();
    window.setTimeout(() => ui.openResume(), 40);
  };

  return (
    <>
      <header className={`nav-shell${hidden ? ' is-hidden' : ''}`}>
        <nav className={`nav${scrolled ? ' is-scrolled' : ''}`} aria-label="Primary">
          <a
            className="nav__brand"
            href="/"
            aria-label={`${profile.name} — home`}
            onClick={(event) => {
              event.preventDefault();
              api.goHome();
            }}
          >
            <span className="monogram" aria-hidden="true">
              LM
            </span>
            <span className="nav__name">{profile.name}</span>
          </a>

          <div className="nav__links">
            {navItems.map((item) => (
              <a
                key={item.id}
                className={`nav-link${activeId === item.id ? ' is-active' : ''}`}
                href={`/#${item.id}`}
                aria-current={activeId === item.id ? 'true' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  api.goToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="nav__actions">
            <button type="button" className="btn btn--primary btn--sm nav-resume" onClick={ui.openResume}>
              <span>Résumé</span>
              <ArrowUpRight size={15} className="btn__arrow" />
            </button>
            <button
              type="button"
              className="menu-button"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <Close size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      <dialog
        ref={menuRef}
        id="site-menu"
        className="menu-dialog"
        aria-label="Site navigation"
        data-lenis-prevent
        onClose={() => setMenuOpen(false)}
      >
        <div className="menu-dialog__top">
          <a
            className="nav__brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              closeMenu();
              window.setTimeout(api.goHome, 40);
            }}
          >
            <span className="monogram" aria-hidden="true">
              LM
            </span>
            <span className="nav__name">{profile.name}</span>
          </a>
          <button type="button" className="menu-close" onClick={closeMenu} aria-label="Close menu">
            <Close size={20} />
          </button>
        </div>

        <div className="menu-dialog__body">
          <div className="menu-dialog__nav">
            <div className="menu-list">
              {navItems.map((item, idx) => (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={activeId === item.id ? 'is-active' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    goFromMenu(item.id);
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="menu-dialog__cta" style={{ '--stagger': navItems.length } as React.CSSProperties}>
              <button type="button" className="btn btn--primary" onClick={openResumeFromMenu}>
                <span>View Résumé</span>
                <ArrowUpRight size={16} className="btn__arrow" />
              </button>
            </div>
          </div>

          <div className="menu-dialog__foot">
            <FindMeOnline variant="drawer" onSelect={closeMenu} />
          </div>
        </div>
      </dialog>
    </>
  );
}
