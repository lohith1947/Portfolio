import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { pillars, type PillarIcon } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { SectionField } from './SectionField';
import { SectionHead } from './SectionHead';
import { Cpu, Database, Shield } from './Icons';

function renderPillarIcon(id: PillarIcon) {
  switch (id) {
    case 'security':
      return <Shield size={22} />;
    case 'systems':
      return <Database size={22} />;
    case 'interface':
      return <Cpu size={22} />;
  }
}

export function Capabilities() {
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);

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

      gsap.from('.pillar-card', {
        y: 30,
        opacity: 0,
        duration: 0.78,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.pillar-grid',
          start: 'top 84%',
          once: true,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope, dependencies: [reduced] }
  );

  return (
    <section
      className="section section--with-field"
      id="capabilities"
      ref={scope}
      aria-labelledby="capabilities-title"
    >
      <SectionField variant="contours" />

      <div className="shell">
        <SectionHead
          id="capabilities-title"
          tone="platinum-ember"
          title="How I"
          accent="build"
          note="Three areas where most of my work lives — from packet inspection to data integrity and fast interfaces."
        />

        <div className="pillar-grid">
          {pillars.map((pillar) => (
            <article className="pillar-card" key={pillar.id}>
              <div className="pillar-card__icon" aria-hidden="true">
                {renderPillarIcon(pillar.id)}
              </div>
              <h3 className="pillar-card__title">{pillar.title}</h3>
              <p className="pillar-card__desc">{pillar.description}</p>
              <ul className="tag-list pillar-card__tags" aria-label={`${pillar.title} skills`}>
                {pillar.keywords.map((keyword) => (
                  <li className="tag-pill" key={keyword}>
                    {keyword}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
