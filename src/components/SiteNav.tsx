import { useEffect, useRef, useState } from 'react';
import { profile, navItems } from '../data/content';
import { useScrollLock } from '../hooks/useScrollLock';
import { useNavApi, useUI } from '../lib/ui';
import { useTheme } from '../lib/theme';
import { FindMeOnline } from './FindMeOnline';
import { Magnetic } from './Magnetic';
import { ArrowUpRight, Close, Menu, Moon, Sun } from './Icons';

export function SiteNav() {
  const api = useNavApi();
  const ui = useUI();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  useScrollLock(menuOpen);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
        if (window.scrollY < 240) {
          setActiveId('');
        } else if (bestId) {
          setActiveId(bestId);
        }
      },
      { rootMargin: '-22% 0px -48% 0px', threshold: [0, 0.15, 0.35, 0.6] }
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
      <header className={`nav-shell${scrolled ? ' is-scrolled' : ''}`}>
        <div className={`nav${scrolled ? ' is-scrolled' : ''}`}>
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

          <nav className="nav__links" aria-label="Primary">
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
          </nav>

          <div className="nav__actions">
            <Magnetic strength={0.18}>
              <button
                type="button"
                className="theme-toggle"
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                data-tooltip={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const x = event.clientX || rect.left + rect.width / 2;
                  const y = event.clientY || rect.top + rect.height / 2;
                  toggleTheme({ x, y });
                }}
              >
                <span className="theme-toggle__icon" key={theme}>
                  {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                </span>
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                className="btn btn--secondary btn--sm nav-resume"
                onClick={ui.openResume}
              >
                <span>Résumé</span>
                <ArrowUpRight size={14} className="btn__arrow" />
              </button>
            </Magnetic>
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
        </div>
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
            <Close size={18} />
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
                <ArrowUpRight size={15} className="btn__arrow" />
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
