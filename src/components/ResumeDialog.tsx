import { useEffect, useRef } from 'react';
import { profile } from '../data/content';
import { useScrollLock } from '../hooks/useScrollLock';
import { ArrowUpRight, Close, Download } from './Icons';

interface ResumeDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeDialog({ open, onClose }: ResumeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useScrollLock(open);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="panel resume"
      aria-labelledby="resume-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="panel__head">
        <div>
          <h2 id="resume-title">Résumé</h2>
          <p>One-page PDF · Updated 2026</p>
        </div>
        <button
          type="button"
          className="panel__icon-btn"
          onClick={onClose}
          aria-label="Close résumé"
        >
          <Close size={16} />
        </button>
      </div>

      <div ref={bodyRef} className="resume__body" data-lenis-prevent tabIndex={0}>
        <div className="resume__preview">
          <img
            src={profile.resumePreview}
            alt="Preview of Lohith Mudadla's one-page résumé"
            width={900}
            height={1272}
          />
        </div>
      </div>

      <div className="resume__foot">
        <a
          className="btn btn--primary"
          href={profile.resume}
          download="Lohith-Mudadla-Resume.pdf"
        >
          <Download size={16} />
          <span>Download PDF</span>
        </a>
        <div className="resume__actions-group">
          <a
            className="btn btn--secondary btn--sm"
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
          >
            <span>Open in new tab</span>
            <ArrowUpRight size={15} className="btn__arrow" />
          </a>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
            <span>Close</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
