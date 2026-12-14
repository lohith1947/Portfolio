import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { profile } from '../data/content';
import { copyText } from '../lib/copy';
import { scrollToTop } from '../lib/scroll';
import { useToast } from '../lib/toast';
import { useReducedMotion } from '../hooks/useMedia';
import { FindMeOnline } from './FindMeOnline';
import { Magnetic } from './Magnetic';
import { ArrowUp, Check, Copy } from './Icons';

export function SiteFooter() {
  const toast = useToast();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (reduced) return;

      gsap.from('.contact__head > *', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.contact__head',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.profile-tile-wrap', {
        y: 22,
        opacity: 0,
        duration: 0.62,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.profile-links__grid',
          start: 'top 88%',
          once: true,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope, dependencies: [reduced] }
  );

  const copyEmail = async () => {
    const ok = await copyText(profile.email);
    if (ok) {
      setCopied(true);
      toast('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      toast('Copy failed — select the address manually');
    }
  };

  return (
    <footer className="contact" id="contact" ref={scope} aria-labelledby="contact-title">
      <div className="shell contact__inner">
        <div className="contact__head">
          <h2 className="contact__title" id="contact-title">
            Let’s build something that <span className="contact__accent">holds.</span>
          </h2>
          <p className="contact__lead">
            Open to 2027 internships and security engineering roles. Reach out directly by email.
          </p>

          <div className="contact__cta">
            <Magnetic strength={0.14}>
              <button
                type="button"
                className={`email-cta${copied ? ' is-copied' : ''}`}
                onClick={copyEmail}
                aria-label={`Copy email address ${profile.email}`}
              >
                <span className="email-cta__address">{profile.email}</span>
                <span className="email-cta__badge">
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </span>
              </button>
            </Magnetic>
          </div>
        </div>

        <FindMeOnline />

        <div className="footer__row">
          <div className="footer__meta">
            <span>{profile.location}</span>
            <span className="footer__sep" aria-hidden="true">
              ·
            </span>
            <span>© 2026 {profile.name}</span>
          </div>

          <button type="button" className="footer__top" onClick={() => scrollToTop()}>
            <span>Back to top</span>
            <ArrowUp size={15} className="footer__top-arrow" />
          </button>
        </div>
      </div>
    </footer>
  );
}
