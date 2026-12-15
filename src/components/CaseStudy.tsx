import { projects, type Project } from '../data/content';
import { useNavApi } from '../lib/ui';
import { scrollToSection } from '../lib/scroll';
import { ProjectVisual } from './Plates';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChromeStore, GitHub } from './Icons';

export function CaseStudy({ project }: { project: Project }) {
  const api = useNavApi();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1) % projects.length];

  const sections = [
    { id: 'problem', label: 'What was broken' },
    { id: 'approach', label: 'How it is built' },
    { id: 'tradeoffs', label: 'Engineering tradeoffs' },
    { id: 'outcome', label: 'Measured outcomes' },
  ];

  return (
    <article className="case-page" aria-labelledby="case-title">
      <div className="shell">
        <div className="case-page__top">
          <a
            className="case-page__back"
            href="/#work"
            onClick={(event) => {
              event.preventDefault();
              api.goToSection('work');
            }}
          >
            <ArrowLeft size={16} className="case-page__back-arrow" />
            <span>Back to selected work</span>
          </a>
        </div>

        <header className="case-hero">
          <div className="case-hero__main">
            <h1 className="case-hero__title" id="case-title">
              {project.name}
            </h1>
            <p className="case-hero__outcome">{project.outcome}</p>
            <p className="case-hero__summary">{project.summary}</p>
            <ul className="tag-list" aria-label="Technologies used">
              {project.stack.map((item) => (
                <li className="tag-pill" key={item}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="case-hero__links">
            {project.links.length ? (
              project.links.map((link, idx) => (
                <a
                  className={idx === 0 ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.kind === 'chrome' ? <ChromeStore size={15} /> : <GitHub size={15} />}
                  <span>{link.label}</span>
                  <ArrowUpRight size={14} className="btn__arrow" />
                </a>
              ))
            ) : (
              <p className="case-hero__private">Private repository — walkthrough available on request.</p>
            )}
          </div>
        </header>

        <div className="case-meta">
          <div className="case-meta__item">
            <span className="case-meta__label">Role</span>
            <strong>{project.role}</strong>
          </div>
          <div className="case-meta__item">
            <span className="case-meta__label">Year</span>
            <strong>{project.year}</strong>
          </div>
          <div className="case-meta__item">
            <span className="case-meta__label">Domain</span>
            <strong>{project.category}</strong>
          </div>
        </div>

        <div className="artboard artboard--case">
          <ProjectVisual visual={project.visual} />
        </div>

        <div className="case-layout">
          <aside className="case-toc" aria-label="On this page">
            <span className="case-toc__head">On this page</span>
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(section.id, false);
                }}
              >
                {section.label}
              </a>
            ))}
          </aside>

          <div className="case-body">
            <section className="case-section" id="problem" aria-labelledby="problem-title">
              <h2 id="problem-title">What was broken</h2>
              <p>{project.problem}</p>
              <p>
                <strong>The edge case.</strong> {project.edge}
              </p>
            </section>

            <section className="case-section" id="approach" aria-labelledby="approach-title">
              <h2 id="approach-title">How it is built</h2>
              <p>{project.approach}</p>
            </section>

            <section className="case-section" id="tradeoffs" aria-labelledby="tradeoffs-title">
              <h2 id="tradeoffs-title">Engineering tradeoffs</h2>
              <div className="tradeoff-list">
                {project.tradeoffs.map((tradeoff) => (
                  <div className="tradeoff" key={tradeoff.title}>
                    <h3>{tradeoff.title}</h3>
                    <p>{tradeoff.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="case-section" id="outcome" aria-labelledby="outcome-title">
              <h2 id="outcome-title">Measured outcomes</h2>
              <div className="metric-grid">
                {project.metrics.map((metric) => (
                  <div className="metric" key={metric.label}>
                    <strong>{metric.value}</strong>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <a
          className="case-next"
          href={`/work/${next.slug}`}
          onClick={(event) => {
            event.preventDefault();
            api.goToProject(next.slug);
          }}
        >
          <div>
            <span className="case-next__label">Next case study</span>
            <span className="case-next__title">{next.name}</span>
          </div>
          <span className="case-next__arrow" aria-hidden="true">
            <ArrowRight size={20} />
          </span>
        </a>
      </div>
    </article>
  );
}
