import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { profile } from '../data/content';
import { useNavApi } from '../lib/ui';
import { useToast } from '../lib/toast';
import { copyText } from '../lib/copy';
import { useReducedMotion } from '../hooks/useMedia';
import { Magnetic } from './Magnetic';
import { Portrait3D } from './Portrait3D';
import { SectionField } from './SectionField';
import { ArrowDown, Check, Copy } from './Icons';

export function Hero() {
  const api = useNavApi();
  const toast = useToast();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (reduced) return;

      gsap.from('.hero__reveal', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.085,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.portrait-stage', {
        y: 28,
        opacity: 0,
        scale: 0.94,
        duration: 0.92,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      /* Subtle scroll-linked parallax depth leaving Hero */
      gsap.to('.hero__media', {
        y: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: scope.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope, dependencies: [reduced] }
  );

  const handleCopyEmail = async () => {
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
    <section className="hero section--with-field" id="top" ref={scope} aria-labelledby="hero-title">
      <SectionField variant="net" />

      <div className="shell hero__grid">
        <div className="hero__copy">
          <div className="hero__status hero__reveal">
            <span className="hero__pulse" aria-hidden="true" />
            <span>{profile.status}</span>
          </div>

          <p className="hero__role hero__reveal">
            {profile.name} — {profile.role}
          </p>

          <h1 className="hero__title hero__reveal" id="hero-title">
            Systems that hold up under <span className="hero__accent">scrutiny.</span>
          </h1>

          <p className="hero__sub hero__reveal">{profile.summary}</p>

          <div className="hero__actions hero__reveal">
            <Magnetic strength={0.16}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => api.goToSection('work')}
              >
                <span>View selected work</span>
                <ArrowDown size={16} className="btn__arrow btn__arrow--down" />
              </button>
            </Magnetic>
            <Magnetic strength={0.16}>
              <button type="button" className="btn btn--secondary" onClick={handleCopyEmail}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copied' : 'Copy email'}</span>
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="hero__media">
          <Portrait3D
            src="/assets/aistudio/image_1a5d6434.png"
            alt={`Portrait of ${profile.name}`}
          />
        </div>
      </div>
    </section>
  );
}
