import { useState } from 'react';
import { profile } from '../data/content';
import { copyText } from '../lib/copy';
import { scrollToTop } from '../lib/scroll';
import { useToast } from '../lib/toast';
import { SectionField } from './SectionField';
import { FindMeOnline } from './FindMeOnline';
import { Magnetic } from './Magnetic';
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from './Icons';

export function SiteFooter() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    const ok = await copyText(profile.email);
    if (ok) {
      setCopied(true);
      toast('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      toast('Copy failed — select the address manually');
    }
  };

  return (
    <footer
      className="contact section--with-field"
      id="contact"
      aria-labelledby="contact-title"
    >
      <SectionField variant="horizon" />

      <div className="shell contact__inner">
        <div className="contact__head">
          <h2 className="contact__title" id="contact-title">
            <span className="contact__lead-words">Let’s build something that</span>{' '}
            <span className="contact__accent">holds.</span>
            <span className="contact__title-rule" aria-hidden="true" />
          </h2>

          <p className="contact__lead">
            Open to 2027 internships and security engineering roles. Copy my email, open your mail
            app directly, or reach out across any of the platforms.
          </p>

          <div className="contact__cta">
            <Magnetic strength={0.14}>
              <button
                type="button"
                className={`email-cta${copied ? ' is-copied' : ''}`}
                onClick={copyEmail}
                aria-label={`Copy email address ${profile.email}`}
              >
                <span className="email-cta__address">{profile.email}</span>
                <span className="email-cta__badge">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </span>
              </button>
            </Magnetic>

            <Magnetic strength={0.14}>
              <a
                className="btn btn--secondary contact__mailto"
                href={`mailto:${profile.email}`}
                aria-label={`Open mail app to email ${profile.email}`}
              >
                <Mail size={16} />
                <span>Open mail app</span>
                <ArrowUpRight size={14} className="btn__arrow" />
              </a>
            </Magnetic>
          </div>
        </div>

        <FindMeOnline />

        <div className="footer__row">
          <div className="footer__meta">
            <span>{profile.location}</span>
            <span className="footer__sep" aria-hidden="true">
              ·
            </span>
            <span>© 2026 {profile.name}</span>
          </div>

          <button type="button" className="footer__top" onClick={() => scrollToTop()}>
            <span>Back to top</span>
            <ArrowUp size={14} className="footer__top-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
