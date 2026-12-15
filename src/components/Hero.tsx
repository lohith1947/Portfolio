import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { profile, proofHighlights } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { useNavApi } from '../lib/ui';
import { useToast } from '../lib/toast';
import { copyText } from '../lib/copy';
import { SectionField } from './SectionField';
import { Portrait3D } from './Portrait3D';
import { Magnetic } from './Magnetic';
import { ArrowDown, Check, Copy } from './Icons';

interface HeroProps {
  revealed?: boolean;
  readyToFlip?: boolean;
}

export function Hero({ revealed = true, readyToFlip = true }: HeroProps) {
  const api = useNavApi();
  const toast = useToast();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.hero__reveal', { clearProps: 'transform,opacity' });
        hasAnimatedRef.current = true;
        return;
      }

      if (!revealed) {
        gsap.set('.hero__reveal', { y: 28, opacity: 0 });
        return;
      }

      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      gsap.fromTo(
        '.hero__reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.92,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope, dependencies: [reduced, revealed] }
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
    <section
      className="section section--with-field hero"
      id="top"
      ref={scope}
      aria-labelledby="hero-title"
    >
      <SectionField variant="net" />

      <div className="shell">
        <div className="hero__grid">
          <div className="hero__copy">
            <div className="hero__status hero__reveal">
              <span className="hero__pulse" aria-hidden="true" />
              <span>{profile.status}</span>
            </div>

            <p className="hero__role hero__reveal">
              {profile.role} · IIITDM Jabalpur
            </p>

            <h1 className="hero__title hero__reveal" id="hero-title">
              Systems that hold up under <span className="hero__accent">scrutiny.</span>
            </h1>

            <p className="hero__sub hero__reveal">{profile.summary}</p>

            <div className="hero__actions hero__reveal">
              <Magnetic>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => api.goToSection('work')}
                >
                  <span>Selected craft</span>
                  <ArrowDown size={15} className="btn__arrow btn__arrow--down" />
                </button>
              </Magnetic>

              <Magnetic>
                <button type="button" className="btn btn--secondary" onClick={handleCopyEmail}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Copied' : profile.email}</span>
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="hero__media hero__reveal">
            <Portrait3D
              src="/assets/portrait.webp"
              alt={`Portrait of ${profile.name}`}
              readyToFlip={readyToFlip}
            />
          </div>
        </div>

        {/* Clean unboxed recruiter proof strip below the hero split */}
        <ul className="hero-proof hero__reveal" aria-label="Selected highlights">
          {proofHighlights.map((item) => (
            <li className="hero-proof__item" key={item.label}>
              <strong className="hero-proof__value">{item.value}</strong>
              <span className="hero-proof__label">{item.label}</span>
              <span className="hero-proof__detail">{item.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
