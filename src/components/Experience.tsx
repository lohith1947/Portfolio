import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { credentials, experience } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { useUI } from '../lib/ui';
import { SectionField } from './SectionField';
import { SectionHead } from './SectionHead';
import { ArrowUpRight, Shield } from './Icons';

export function Experience() {
  const reduced = useReducedMotion();
  const ui = useUI();
  const scope = useRef<HTMLElement>(null);

  const featuredExp = credentials.find((item) => item.tier === 'experience');
  const majorCreds = credentials.filter((item) => item.tier === 'major');
  const standardCreds = credentials.filter((item) => item.tier === 'standard');

  useGSAP(
    () => {
      if (reduced) return;

      gsap.from('.section-head', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.section-head',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.record-row', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.record-list',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.cred-featured, .cred-major-card', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.credentials',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.cred-row', {
        y: 18,
        opacity: 0,
        duration: 0.58,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.cred-list',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.utils.toArray<HTMLElement>('.cred-featured__preview, .cred-major-card__preview').forEach((preview) => {
        gsap.fromTo(
          preview,
          { y: 10 },
          {
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: preview,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section
      className="section section--with-field"
      id="record"
      ref={scope}
      aria-labelledby="record-title"
    >
      <SectionField variant="constellation" />

      <div className="shell">
        <SectionHead
          id="record-title"
          title="The record"
          note="Education, security operations, competitive prototyping, and campus leadership."
        />

        <div className="record-list">
          {experience.map((item) => (
            <article
              className={`record-row${item.tier === 'major' ? ' record-row--major' : ''}`}
              key={`${item.label}-${item.role}`}
            >
              <div className="record-row__date">{item.label}</div>
              <div className="record-row__body">
                <div className="record-row__header">
                  <h3 className="record-row__role">{item.role}</h3>
                  <span className="record-row__org">{item.org}</span>
                </div>
                <p className="record-row__impact">{item.impact}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="credentials">
          <h3 className="credentials__heading">Credentials</h3>

          {/* Primary Featured Experience Highlight: Redynox Virtual Internship */}
          {featuredExp ? (
            <article className="cred-featured" aria-label={featuredExp.title}>
              <div className="cred-featured__body">
                <span className="cred-featured__badge">{featuredExp.badge}</span>
                <h4 className="cred-featured__title">{featuredExp.title}</h4>
                <p className="cred-featured__issuer">
                  {featuredExp.issuer} · {featuredExp.date}
                </p>
                <p className="cred-featured__desc">{featuredExp.description}</p>
                <div className="cred-featured__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => ui.openCert(featuredExp)}
                  >
                    <span>Inspect certificate</span>
                    <ArrowUpRight size={15} className="btn__arrow" />
                  </button>
                  {featuredExp.href ? (
                    <a
                      className="btn btn--secondary btn--sm"
                      href={featuredExp.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>{featuredExp.hrefLabel ?? 'Open PDF'}</span>
                      <ArrowUpRight size={14} className="btn__arrow" />
                    </a>
                  ) : null}
                </div>
              </div>

              {featuredExp.image ? (
                <button
                  type="button"
                  className="cred-featured__preview"
                  onClick={() => ui.openCert(featuredExp)}
                  aria-label={`Open full preview of ${featuredExp.title}`}
                >
                  <img src={featuredExp.image} alt={featuredExp.imageAlt} loading="lazy" />
                </button>
              ) : null}
            </article>
          ) : null}

          {/* Secondary Major Highlights: Hackathon Runner-up & SOC Analyst Path */}
          <div className="cred-major-grid">
            {majorCreds.map((credential) => (
              <article className="cred-major-card" key={credential.id}>
                {credential.image ? (
                  <button
                    type="button"
                    className="cred-major-card__preview"
                    onClick={() => ui.openCert(credential)}
                    aria-label={`Open full preview of ${credential.title}`}
                  >
                    <img src={credential.image} alt={credential.imageAlt} loading="lazy" />
                  </button>
                ) : null}
                <div className="cred-major-card__body">
                  {credential.badge ? (
                    <span className="cred-major-card__badge">{credential.badge}</span>
                  ) : null}
                  <h4 className="cred-major-card__title">{credential.title}</h4>
                  <p className="cred-major-card__issuer">
                    {credential.issuer} · {credential.year}
                  </p>
                  <p className="cred-major-card__desc">{credential.description}</p>
                  <div className="cred-major-card__actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => ui.openCert(credential)}
                    >
                      <span>View credential</span>
                      <ArrowUpRight size={14} className="btn__arrow" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Remaining Credentials: Compact list */}
          <ul className="cred-list" aria-label="Additional certificates and simulations">
            {standardCreds.map((credential) => (
              <li className="cred-row" key={credential.id}>
                <div className="cred-row__main">
                  <span className="cred-row__mark" aria-hidden="true">
                    <Shield size={16} />
                  </span>
                  <div className="cred-row__text">
                    <span className="cred-row__title">{credential.title}</span>
                    <span className="cred-row__issuer">{credential.issuer}</span>
                  </div>
                </div>

                <div className="cred-row__actions">
                  <span className="cred-row__year">{credential.year}</span>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => ui.openCert(credential)}
                  >
                    <span>View credential</span>
                    <ArrowUpRight size={14} className="btn__arrow" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
