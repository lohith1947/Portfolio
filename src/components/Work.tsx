import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { projects, type Project, type ProjectLink } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { ProjectVisual } from './Plates';
import { SectionField } from './SectionField';
import { SectionHead } from './SectionHead';
import { FlipProjectCard } from './FlipProjectCard';
import { ArrowRight, ChromeStore, GitHub } from './Icons';

function ProjectActionIcon({ link }: { link: ProjectLink }) {
  return (
    <a
      className="icon-btn"
      href={link.href}
      target="_blank"
      rel="noreferrer"
      aria-label={link.label}
      data-tooltip={link.label}
      onClick={(event) => event.stopPropagation()}
    >
      {link.kind === 'chrome' ? <ChromeStore size={18} /> : <GitHub size={18} />}
    </a>
  );
}

function ProjectCardContent({
  project,
  onFlip,
}: {
  project: Project;
  onFlip: () => void;
}) {
  return (
    <div className="work-card__body">
      <h3 className="work-card__title" id={`project-${project.slug}`}>
        <a
          href={`/work/${project.slug}`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onFlip();
          }}
        >
          {project.name}
        </a>
      </h3>

      <p className="work-card__outcome">{project.outcome}</p>
      <p className="work-card__desc">{project.summary}</p>

      <ul className="tag-list" aria-label="Technologies used">
        {project.stack.slice(0, 6).map((item) => (
          <li className="tag-pill" key={item}>
            {item}
          </li>
        ))}
      </ul>

      <div className="work-card__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={(event) => {
            event.stopPropagation();
            onFlip();
          }}
        >
          <span>Read case study</span>
          <ArrowRight size={15} className="btn__arrow" />
        </button>

        {project.links.slice(0, 2).map((link) => (
          <ProjectActionIcon key={link.href} link={link} />
        ))}
      </div>
    </div>
  );
}

export function Work() {
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);

  const [featured, openvpn, sentinel, creovo] = projects;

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

      gsap.utils.toArray<HTMLElement>('.work-flip-scene').forEach((scene) => {
        gsap.from(scene, {
          y: 36,
          opacity: 0,
          scale: 0.985,
          duration: 0.82,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: scene,
            start: 'top 86%',
            once: true,
          },
        });
      });

      /* Smooth scroll-scrubbed parallax on schematic plates */
      gsap.utils.toArray<HTMLElement>('.work-flip-face--front .plate-svg').forEach((svg) => {
        gsap.fromTo(
          svg,
          { y: 12 },
          {
            y: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: svg,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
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
      id="work"
      ref={scope}
      aria-labelledby="work-title"
    >
      <SectionField variant="dots" />

      <div className="shell">
        <SectionHead
          id="work-title"
          tone="crimson-silver"
          title="Selected"
          accent="craft"
          note="Four engineering studies across browser security, packet forensics, intrusion detection, and relational systems. Click any panel to spin and inspect the full case study."
        />

        <div className="work-bento">
          {/* 1. PromptShield — featured full-width glossy flip card */}
          <FlipProjectCard
            project={featured}
            layout="featured"
            enableInitialPeek
            frontClassName="work-card--featured"
            renderFront={(onFlip) => (
              <>
                <ProjectCardContent project={featured} onFlip={onFlip} />
                <a
                  className="artboard"
                  href={`/work/${featured.slug}`}
                  aria-label={`Flip ${featured.name} card to inspect case study`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onFlip();
                  }}
                >
                  <ProjectVisual visual={featured.visual} />
                </a>
              </>
            )}
          />

          {/* 2. OpenVPN + Sentinel — asymmetric two-column glossy flip pair */}
          <div className="work-pair">
            <FlipProjectCard
              project={openvpn}
              layout="pair"
              frontClassName="work-card--pair-left"
              renderFront={(onFlip) => (
                <>
                  <a
                    className="artboard artboard--openvpn"
                    href={`/work/${openvpn.slug}`}
                    aria-label={`Flip ${openvpn.name} card to inspect case study`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onFlip();
                    }}
                  >
                    <ProjectVisual visual={openvpn.visual} />
                  </a>
                  <ProjectCardContent project={openvpn} onFlip={onFlip} />
                </>
              )}
            />

            <FlipProjectCard
              project={sentinel}
              layout="pair"
              sceneClassName="work-flip-scene--pair-right"
              frontClassName="work-card--pair-right"
              renderFront={(onFlip) => (
                <>
                  <a
                    className="artboard artboard--sentinel"
                    href={`/work/${sentinel.slug}`}
                    aria-label={`Flip ${sentinel.name} card to inspect case study`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onFlip();
                    }}
                  >
                    <ProjectVisual visual={sentinel.visual} />
                  </a>
                  <ProjectCardContent project={sentinel} onFlip={onFlip} />
                </>
              )}
            />
          </div>

          {/* 3. Creovo — wide architectural glossy flip showcase */}
          <FlipProjectCard
            project={creovo}
            layout="wide"
            frontClassName="work-card--wide"
            renderFront={(onFlip) => (
              <>
                <a
                  className="artboard artboard--wide"
                  href={`/work/${creovo.slug}`}
                  aria-label={`Flip ${creovo.name} card to inspect case study`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onFlip();
                  }}
                >
                  <ProjectVisual visual={creovo.visual} />
                </a>
                <div className="work-card__wide-footer">
                  <div className="work-card__wide-main">
                    <h3 className="work-card__title" id={`project-${creovo.slug}`}>
                      <a
                        href={`/work/${creovo.slug}`}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          onFlip();
                        }}
                      >
                        {creovo.name}
                      </a>
                    </h3>
                    <p className="work-card__outcome">{creovo.outcome}</p>
                    <p className="work-card__desc">{creovo.summary}</p>
                  </div>
                  <div className="work-card__wide-side">
                    <ul className="tag-list" aria-label="Technologies used">
                      {creovo.stack.slice(0, 6).map((item) => (
                        <li className="tag-pill" key={item}>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="work-card__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={(event) => {
                          event.stopPropagation();
                          onFlip();
                        }}
                      >
                        <span>Read case study</span>
                        <ArrowRight size={15} className="btn__arrow" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          />
        </div>
      </div>
    </section>
  );
}
