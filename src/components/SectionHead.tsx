import type { ReactNode } from 'react';

export type SectionTone = 'crimson-silver' | 'platinum-ember' | 'obsidian-crimson';

interface SectionHeadProps {
  id: string;
  tone?: SectionTone;
  title: ReactNode;
  accent?: ReactNode;
  note?: ReactNode;
}

export function SectionHead({
  id,
  tone = 'crimson-silver',
  title,
  accent,
  note,
}: SectionHeadProps) {
  return (
    <header className={`section-head section-head--${tone}`}>
      <div className="section-head__title-wrap">
        <h2 className="section-head__title" id={id}>
          <span className="section-head__lead">{title}</span>
          {accent ? (
            <>
              {' '}
              <span className="section-head__accent">{accent}</span>
            </>
          ) : null}
          <span className="section-head__rule" aria-hidden="true" />
        </h2>
      </div>

      {note ? <p className="section-head__note">{note}</p> : null}
    </header>
  );
}
