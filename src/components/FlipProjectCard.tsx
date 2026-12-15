import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Project } from '../data/content';
import { useReducedMotion } from '../hooks/useMedia';
import { refreshScroll } from '../lib/scroll';
import { ArrowUpRight, ChromeStore, GitHub, RotateCcw, RotateCw } from './Icons';

/* Module-scoped guard so the first-scroll 3D peek plays once per visit */
let hasPlayedInitialScrollPeek = false;

interface FlipProjectCardProps {
  project: Project;
  layout: 'featured' | 'pair' | 'wide';
  sceneClassName?: string;
  frontClassName?: string;
  enableInitialPeek?: boolean;
  renderFront: (onFlip: () => void) => ReactNode;
}

export function FlipProjectCard({
  project,
  layout,
  sceneClassName = '',
  frontClassName = '',
  enableInitialPeek = false,
  renderFront,
}: FlipProjectCardProps) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [cardHeight, setCardHeight] = useState<number | null>(null);

  const sceneRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLElement>(null);
  const hasInteracted = useRef(false);
  const isHoveredRef = useRef(false);
  const activeTween = useRef<gsap.core.Timeline | null>(null);
  const peekTween = useRef<gsap.core.Timeline | null>(null);

  const measureActiveHeight = useCallback(() => {
    const target = flipped ? backRef.current : frontRef.current;
    if (!target) return;
    const nextHeight = Math.ceil(target.scrollHeight);
    if (nextHeight > 0) {
      setCardHeight(nextHeight);
    }
  }, [flipped]);

  /* Synchronously measure height before paint & keep in sync on viewport resize */
  useLayoutEffect(() => {
    measureActiveHeight();
  }, [measureActiveHeight]);

  useEffect(() => {
    const frontEl = frontRef.current;
    const backEl = backRef.current;
    if (!frontEl || !backEl) return;

    const ro = new ResizeObserver(() => {
      measureActiveHeight();
    });
    ro.observe(frontEl);
    ro.observe(backEl);

    return () => ro.disconnect();
  }, [measureActiveHeight]);

  /* One-Time First-Scroll 3D Peek on the lead card (teaches flip physics on mobile & desktop) */
  useEffect(() => {
    if (!enableInitialPeek || reduced || hasPlayedInitialScrollPeek) return;
    const sceneEl = sceneRef.current;
    const rotorEl = rotorRef.current;
    if (!sceneEl || !rotorEl) return;

    let delayTimer = 0;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasPlayedInitialScrollPeek) return;

        io.disconnect();

        delayTimer = window.setTimeout(() => {
          if (hasInteracted.current || isHoveredRef.current || hasPlayedInitialScrollPeek) {
            return;
          }

          hasPlayedInitialScrollPeek = true;
          setIsPeeking(true);

          const tl = gsap.timeline({
            onComplete: () => {
              setIsPeeking(false);
              peekTween.current = null;
            },
          });

          tl.to(rotorEl, {
            rotateY: -17,
            rotateX: 1.2,
            z: 28,
            scale: 1.008,
            duration: 0.62,
            ease: 'power2.out',
          })
            .to(rotorEl, {
              rotateY: -14.5,
              duration: 0.28,
              ease: 'sine.inOut',
            })
            .to(rotorEl, {
              rotateY: 0,
              rotateX: 0,
              z: 0,
              scale: 1,
              duration: 0.68,
              ease: 'power3.inOut',
            });

          peekTween.current = tl;
        }, 480);
      },
      { threshold: 0.42 }
    );

    io.observe(sceneEl);

    return () => {
      io.disconnect();
      window.clearTimeout(delayTimer);
      peekTween.current?.kill();
    };
  }, [enableInitialPeek, reduced]);

  /* Execute crisp 180-degree 3D Y-axis flip on toggle (continuous forward momentum from peek/hover) */
  useEffect(() => {
    const rotor = rotorRef.current;
    if (!rotor) return;

    if (!hasInteracted.current) {
      gsap.set(rotor, { rotateY: 0, rotateX: 0, scale: 1, z: 0 });
      return;
    }

    peekTween.current?.kill();
    peekTween.current = null;
    setIsPeeking(false);
    activeTween.current?.kill();

    if (reduced) {
      gsap.set(rotor, { rotateY: flipped ? -180 : 0, rotateX: 0, scale: 1, z: 0 });
      setIsSpinning(false);
      window.setTimeout(() => {
        refreshScroll();
        ScrollTrigger.refresh();
      }, 60);
      return;
    }

    setIsSpinning(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsSpinning(false);
        refreshScroll();
        ScrollTrigger.refresh();
      },
    });

    tl.to(
      rotor,
      {
        rotateY: flipped ? -180 : 0,
        rotateX: 0,
        duration: 0.82,
        ease: 'power3.inOut',
      },
      0
    )
      .to(
        rotor,
        {
          scale: 1.022,
          z: 52,
          duration: 0.36,
          ease: 'power2.out',
        },
        0
      )
      .to(
        rotor,
        {
          scale: 1,
          z: 0,
          duration: 0.46,
          ease: 'power3.out',
        },
        0.36
      );

    activeTween.current = tl;

    return () => {
      tl.kill();
    };
  }, [flipped, reduced]);

  /* Magnetic hover edge-tilt along the turning axis (desktop pointers only) */
  const handleFrontPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduced || flipped || isSpinning || event.pointerType === 'touch') return;
    const rotor = rotorRef.current;
    const scene = sceneRef.current;
    if (!rotor || !scene) return;

    isHoveredRef.current = true;

    if (peekTween.current) {
      peekTween.current.kill();
      peekTween.current = null;
      setIsPeeking(false);
    }

    const rect = scene.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

    /* Tilt pulls right turning edge toward the viewer (-3.5deg on left -> -9.2deg near right edge) */
    const tiltY = -(3.5 + nx * 5.7);
    const tiltX = (0.5 - ny) * 3.4;

    scene.style.setProperty('--flip-edge-y', `${(ny * 100).toFixed(1)}%`);

    gsap.to(rotor, {
      rotateY: tiltY,
      rotateX: tiltX,
      z: 18,
      duration: 0.42,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleFrontPointerLeave = () => {
    isHoveredRef.current = false;
    if (reduced || flipped || isSpinning) return;
    const rotor = rotorRef.current;
    if (!rotor) return;

    gsap.to(rotor, {
      rotateY: 0,
      rotateX: 0,
      z: 0,
      duration: 0.54,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const flipToBack = useCallback(() => {
    hasInteracted.current = true;
    hasPlayedInitialScrollPeek = true;
    setFlipped(true);
  }, []);

  const flipToFront = useCallback(() => {
    hasInteracted.current = true;
    setFlipped(false);
  }, []);

  /* Clicking anywhere on the glossy front card (except external links) flips it 180 deg */
  const handleFrontClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a[target="_blank"], button[data-no-flip]')) {
      return;
    }
    if (target?.closest('a[href^="/work/"]')) {
      event.preventDefault();
    }
    flipToBack();
  };

  const handleBackKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && flipped) {
      event.stopPropagation();
      flipToFront();
    }
  };

  return (
    <div
      ref={sceneRef}
      className={`work-flip-scene ${sceneClassName}${flipped ? ' is-flipped' : ''}${isSpinning ? ' is-spinning' : ''}${isPeeking ? ' is-peeking' : ''}`}
    >
      <div
        ref={rotorRef}
        className="work-flip-card"
        style={cardHeight !== null ? { height: `${cardHeight}px` } : undefined}
      >
        {/* Front Face */}
        <article
          ref={frontRef}
          className={`work-card work-flip-face work-flip-face--front ${frontClassName}`}
          aria-labelledby={`project-${project.slug}`}
          aria-hidden={flipped}
          onClick={handleFrontClick}
          onPointerMove={handleFrontPointerMove}
          onPointerLeave={handleFrontPointerLeave}
        >
          {/* Minimal sculpted glass Flip cue + turning-edge specular prism */}
          <span className="flip-cue" aria-hidden="true">
            <span className="flip-cue__dot" />
            <span className="flip-cue__label">Flip</span>
            <RotateCw size={12} className="flip-cue__icon" />
          </span>
          <span className="flip-edge-prism" aria-hidden="true" />

          {renderFront(flipToBack)}
        </article>

        {/* Back Face — Full Case Study revealed after 180deg 3D flip */}
        <article
          ref={backRef}
          className={`work-card work-flip-face work-flip-face--back work-flip-face--${layout}`}
          aria-label={`${project.name} case study`}
          aria-hidden={!flipped}
          onKeyDown={handleBackKeyDown}
        >
          <div className="flip-back__head">
            <div className="flip-back__title-group">
              <div className="flip-back__eyebrow">
                <span>{project.year}</span>
                <span aria-hidden="true">·</span>
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.role}</span>
              </div>
              <h3 className="flip-back__title">{project.name}</h3>
              <p className="flip-back__outcome">{project.outcome}</p>
            </div>

            <button
              type="button"
              className="btn btn--secondary btn--sm flip-back__close"
              onClick={flipToFront}
              tabIndex={flipped ? 0 : -1}
              aria-label={`Flip ${project.name} card back to overview`}
            >
              <RotateCcw size={15} />
              <span>Flip back</span>
            </button>
          </div>

          <div className="flip-back__metrics">
            {project.metrics.map((metric) => (
              <div className="flip-back__metric" key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="flip-back__grid">
            <div className="flip-back__col">
              <section className="flip-back__block">
                <h4>What was broken</h4>
                <p>{project.problem}</p>
                <p className="flip-back__edge">
                  <strong>The edge case.</strong> {project.edge}
                </p>
              </section>

              <section className="flip-back__block">
                <h4>How it is built</h4>
                <p>{project.approach}</p>
              </section>
            </div>

            <div className="flip-back__col">
              <section className="flip-back__block">
                <h4>Engineering tradeoffs</h4>
                <div className="flip-back__tradeoffs">
                  {project.tradeoffs.map((tradeoff) => (
                    <div className="flip-back__tradeoff" key={tradeoff.title}>
                      <h5>{tradeoff.title}</h5>
                      <p>{tradeoff.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="flip-back__foot">
            <div className="flip-back__links">
              {project.links.length ? (
                project.links.map((link, idx) => (
                  <a
                    key={link.href}
                    className={idx === 0 ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={flipped ? 0 : -1}
                  >
                    {link.kind === 'chrome' ? <ChromeStore size={16} /> : <GitHub size={16} />}
                    <span>{link.label}</span>
                    <ArrowUpRight size={15} className="btn__arrow" />
                  </a>
                ))
              ) : (
                <span className="flip-back__private">
                  Private repository — walkthrough available on request.
                </span>
              )}
            </div>

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={flipToFront}
              tabIndex={flipped ? 0 : -1}
            >
              <RotateCcw size={15} />
              <span>Back to overview</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
