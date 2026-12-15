import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/content';
import { useScrollLock } from '../hooks/useScrollLock';
import { ArrowUpRight, Close, Download, ZoomIn, ZoomOut } from './Icons';

interface ResumeDialogProps {
  open: boolean;
  onClose: () => void;
}

const ZOOM_STEPS = [1, 1.35, 1.75] as const;

export function ResumeDialog({ open, onClose }: ResumeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  const zoom = ZOOM_STEPS[zoomIndex];
  const isZoomed = zoomIndex > 0;

  useScrollLock(open);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setZoomIndex(0);
      dialog.showModal();
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0;
        bodyRef.current.scrollLeft = 0;
      }
    }
    if (!open && dialog.open) {
      dialog.close();
      setZoomIndex(0);
    }
  }, [open]);

  const zoomOut = () => {
    setZoomIndex((idx) => {
      const next = Math.max(0, idx - 1);
      if (next === 0 && bodyRef.current) {
        bodyRef.current.scrollLeft = 0;
      }
      return next;
    });
  };

  const zoomIn = () => {
    setZoomIndex((idx) => Math.min(ZOOM_STEPS.length - 1, idx + 1));
  };

  const resetZoom = () => {
    setZoomIndex(0);
    if (bodyRef.current) {
      bodyRef.current.scrollLeft = 0;
    }
  };

  const togglePreviewZoom = () => {
    setZoomIndex((idx) => {
      if (idx > 0) {
        if (bodyRef.current) bodyRef.current.scrollLeft = 0;
        return 0;
      }
      return 1;
    });
  };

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
        <div className="resume__controls">
          <button
            type="button"
            className="panel__icon-btn"
            onClick={zoomOut}
            disabled={zoomIndex === 0}
            aria-label="Zoom out résumé"
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="resume__zoom-level"
            onClick={resetZoom}
            aria-label={isZoomed ? 'Reset résumé zoom to fit' : 'Résumé fitted to width'}
            title="Reset zoom to fit"
          >
            {isZoomed ? `${Math.round(zoom * 100)}%` : 'Fit'}
          </button>
          <button
            type="button"
            className="panel__icon-btn"
            onClick={zoomIn}
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            aria-label="Zoom in résumé"
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="panel__icon-btn"
            onClick={onClose}
            aria-label="Close résumé"
          >
            <Close size={16} />
          </button>
        </div>
      </div>

      <div ref={bodyRef} className="resume__body" tabIndex={0} data-lenis-prevent>
        <div
          className={`resume__preview${isZoomed ? ' is-zoomed' : ''}`}
          style={{ width: `${Math.round(zoom * 100)}%` }}
          onClick={togglePreviewZoom}
          title={isZoomed ? 'Click to fit width' : 'Click to zoom in'}
        >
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
          className="btn btn--primary btn--sm"
          href={profile.resume}
          download="Lohith-Mudadla-Resume.pdf"
        >
          <Download size={15} />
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
            <ArrowUpRight size={14} className="btn__arrow" />
          </a>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
            <span>Close</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
