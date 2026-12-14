import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { projects, type Project, type ProjectLink } from '../data/content';
import { useNavApi } from '../lib/ui';
import { useReducedMotion } from '../hooks/useMedia';
import { ProjectVisual } from './Plates';
import { SectionField } from './SectionField';
import { SectionHead } from './SectionHead';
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
    >
      {link.kind === 'chrome' ? <ChromeStore size={18} /> : <GitHub size={18} />}
    </a>
  );
}

function ProjectCardContent({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (slug: string) => void;
}) {
  return (
    <div className="work-card__body">
      <h3 className="work-card__title" id={`project-${project.slug}`}>
        <a
          href={`/work/${project.slug}`}
          onClick={(event) => {
            event.preventDefault();
            onOpen(project.slug);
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
        <a
          className="btn btn--primary btn--sm"
          href={`/work/${project.slug}`}
          onClick={(event) => {
            event.preventDefault();
            onOpen(project.slug);
          }}
        >
          <span>Read case study</span>
          <ArrowRight size={15} className="btn__arrow" />
        </a>

        {project.links.slice(0, 2).map((link) => (
          <ProjectActionIcon key={link.href} link={link} />
        ))}
      </div>
    </div>
  );
}

export function Work() {
  const api = useNavApi();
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

      gsap.utils.toArray<HTMLElement>('.work-card').forEach((card) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          scale: 0.985,
          duration: 0.82,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });
      });

      /* Smooth scroll-scrubbed parallax on schematic plates & staggered card */
      gsap.utils.toArray<HTMLElement>('.work-card .plate-svg').forEach((svg) => {
        gsap.fromTo(
          svg,
          { y: 14 },
          {
            y: -14,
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

      gsap.fromTo(
        '.work-bento',
        { y: 14 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.work-bento',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.95,
          },
        }
      );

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
          title="Selected work"
          note="Four engineering studies across browser security, packet forensics, intrusion detection, and relational systems."
        />

        <div className="work-bento">
          {/* 1. PromptShield — featured full-width card */}
          <article className="work-card work-card--featured" aria-labelledby={`project-${featured.slug}`}>
            <ProjectCardContent project={featured} onOpen={api.goToProject} />
            <a
              className="artboard"
              href={`/work/${featured.slug}`}
              aria-label={`Open ${featured.name} case study`}
              onClick={(event) => {
                event.preventDefault();
                api.goToProject(featured.slug);
              }}
            >
              <ProjectVisual visual={featured.visual} />
            </a>
          </article>

          {/* 2. OpenVPN + Sentinel — asymmetric two-column pair */}
          <div className="work-pair">
            <article className="work-card work-card--pair-left" aria-labelledby={`project-${openvpn.slug}`}>
              <a
                className="artboard artboard--openvpn"
                href={`/work/${openvpn.slug}`}
                aria-label={`Open ${openvpn.name} case study`}
                onClick={(event) => {
                  event.preventDefault();
                  api.goToProject(openvpn.slug);
                }}
              >
                <ProjectVisual visual={openvpn.visual} />
              </a>
              <ProjectCardContent project={openvpn} onOpen={api.goToProject} />
            </article>

            <article className="work-card work-card--pair-right" aria-labelledby={`project-${sentinel.slug}`}>
              <a
                className="artboard artboard--sentinel"
                href={`/work/${sentinel.slug}`}
                aria-label={`Open ${sentinel.name} case study`}
                onClick={(event) => {
                  event.preventDefault();
                  api.goToProject(sentinel.slug);
                }}
              >
                <ProjectVisual visual={sentinel.visual} />
              </a>
              <ProjectCardContent project={sentinel} onOpen={api.goToProject} />
            </article>
          </div>

          {/* 3. Creovo — wide architectural showcase with schematic across top */}
          <article className="work-card work-card--wide" aria-labelledby={`project-${creovo.slug}`}>
            <a
              className="artboard artboard--wide"
              href={`/work/${creovo.slug}`}
              aria-label={`Open ${creovo.name} case study`}
              onClick={(event) => {
                event.preventDefault();
                api.goToProject(creovo.slug);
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
                      api.goToProject(creovo.slug);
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
                  <a
                    className="btn btn--primary btn--sm"
                    href={`/work/${creovo.slug}`}
                    onClick={(event) => {
                      event.preventDefault();
                      api.goToProject(creovo.slug);
                    }}
                  >
                    <span>Read case study</span>
                    <ArrowRight size={15} className="btn__arrow" />
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
