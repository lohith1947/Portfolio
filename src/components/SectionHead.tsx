import type { ReactNode } from 'react';

interface SectionHeadProps {
  id: string;
  title: ReactNode;
  note?: ReactNode;
}

export function SectionHead({ id, title, note }: SectionHeadProps) {
  return (
    <header className="section-head">
      <h2 className="section-head__title" id={id}>
        {title}
      </h2>
      {note ? <p className="section-head__note">{note}</p> : null}
    </header>
  );
}
