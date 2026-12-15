import { profile, type ProfileLinkId } from '../data/content';
import { Magnetic } from './Magnetic';
import { ArrowUpRight, CyLabLogo, GitHub, LetsDefendLogo, LinkedIn, Mail } from './Icons';

interface FindMeOnlineProps {
  variant?: 'default' | 'drawer';
  onSelect?: () => void;
}

function renderProfileIcon(id: ProfileLinkId) {
  switch (id) {
    case 'github':
      return <GitHub size={20} />;
    case 'linkedin':
      return <LinkedIn size={20} />;
    case 'email':
      return <Mail size={20} />;
    case 'letsdefend':
      return <LetsDefendLogo size={20} />;
    case 'cylab':
      return <CyLabLogo size={20} />;
  }
}

export function FindMeOnline({ variant = 'default', onSelect }: FindMeOnlineProps) {
  return (
    <div className={`profile-links${variant === 'drawer' ? ' profile-links--drawer' : ''}`}>
      <h3 className="profile-links__heading editorial-subhead">
        <span className="editorial-subhead__lead">Find me</span>{' '}
        <span className="editorial-subhead__accent">online</span>
      </h3>
      <div className="profile-links__grid">
        {profile.links.map((link) => (
          <Magnetic key={link.id} strength={0.14} className="profile-tile-wrap">
            <a
              className="profile-tile"
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
              onClick={onSelect}
            >
              <span className="profile-tile__logo" aria-hidden="true">
                {renderProfileIcon(link.id)}
              </span>
              <span className="profile-tile__body">
                <span className="profile-tile__name">{link.label}</span>
                <span className="profile-tile__handle">{link.handle}</span>
              </span>
              <ArrowUpRight size={16} className="profile-tile__arrow" aria-hidden="true" />
            </a>
          </Magnetic>
        ))}
      </div>
    </div>
  );
}
