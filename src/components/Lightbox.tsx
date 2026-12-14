import { useEffect, useRef } from 'react';
import { credentials, type Credential } from '../data/content';
import { useScrollLock } from '../hooks/useScrollLock';
import { ArrowUpRight, ChevronLeft, ChevronRight, Close, FileText } from './Icons';

interface LightboxProps {
  credential: Credential;
  onSelect: (credential: Credential) => void;
  onClose: () => void;
}

export function Lightbox({ credential, onSelect, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const index = credentials.findIndex((item) => item.id === credential.id);
  const total = credentials.length;

  useScrollLock(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
  }, []);

  /* Arrow-key cycling + Tab focus trap */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onSelect(credentials[(index + 1) % total]);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onSelect(credentials[(index - 1 + total) % total]);
      } else if (event.key === 'Tab') {
        const focusables = dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, total, onSelect]);

  const goPrev = () => onSelect(credentials[(index - 1 + total) % total]);
  const goNext = () => onSelect(credentials[(index + 1) % total]);

  return (
    <dialog
      ref={dialogRef}
      className="panel lightbox"
      aria-labelledby="lightbox-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="panel__head">
        <div>
          <h2 id="lightbox-title">{credential.title}</h2>
          <p>
            {credential.issuer} · {credential.date}
          </p>
        </div>
        <div className="lightbox__controls">
          <button
            type="button"
            className="panel__icon-btn"
            onClick={goPrev}
            aria-label="Previous credential"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="lightbox__counter">
            {index + 1} / {total}
          </span>
          <button
            type="button"
            className="panel__icon-btn"
            onClick={goNext}
            aria-label="Next credential"
          >
            <ChevronRight size={16} />
          </button>
          <button
            ref={closeRef}
            type="button"
            className="panel__icon-btn"
            onClick={onClose}
            aria-label="Close credential viewer"
          >
            <Close size={16} />
          </button>
        </div>
      </div>

      <div className="lightbox__media">
        {credential.image ? (
          <img src={credential.image} alt={credential.imageAlt} />
        ) : credential.href ? (
          <div className="lightbox__pdf-wrap">
            <iframe
              src={credential.href}
              title={credential.imageAlt}
              className="lightbox__pdf"
            />
            <div className="lightbox__pdf-fallback">
              <FileText size={28} />
              <p>PDF certificate preview — open directly if your browser blocks inline PDFs.</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="lightbox__foot">
        <p>{credential.description}</p>
        {credential.href ? (
          <a
            className="btn btn--primary btn--sm"
            href={credential.href}
            target="_blank"
            rel="noreferrer"
          >
            <span>{credential.hrefLabel ?? 'Open document'}</span>
            <ArrowUpRight size={15} className="btn__arrow" />
          </a>
        ) : null}
      </div>
    </dialog>
  );
}
