import { profile, type ProfileLinkId } from '../data/content';
import { Magnetic } from './Magnetic';
import { ArrowUpRight, CyLabLogo, GitHub, LetsDefendLogo, LinkedIn, Mail } from './Icons';

function BrandIcon({ id }: { id: ProfileLinkId }) {
  switch (id) {
    case 'github':
      return <GitHub size={22} />;
    case 'linkedin':
      return <LinkedIn size={22} />;
    case 'email':
      return <Mail size={22} />;
    case 'letsdefend':
      return <LetsDefendLogo size={22} />;
    case 'cylab':
      return <CyLabLogo size={22} />;
  }
}

interface FindMeOnlineProps {
  variant?: 'default' | 'drawer';
  onSelect?: () => void;
}

export function FindMeOnline({ variant = 'default', onSelect }: FindMeOnlineProps) {
  return (
    <div className={`profile-links${variant === 'drawer' ? ' profile-links--drawer' : ''}`}>
      <h3 className="profile-links__heading">Find me online</h3>
      <div className="profile-links__grid">
        {profile.links.map((link) => {
          const tile = (
            <a
              className="profile-tile"
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
              onClick={onSelect}
            >
              <span className="profile-tile__logo" aria-hidden="true">
                <BrandIcon id={link.id} />
              </span>
              <span className="profile-tile__body">
                <span className="profile-tile__name">{link.label}</span>
                <span className="profile-tile__handle">{link.handle}</span>
              </span>
              <span className="profile-tile__arrow" aria-hidden="true">
                <ArrowUpRight size={18} />
              </span>
            </a>
          );

          return variant === 'default' ? (
            <Magnetic key={link.id} strength={0.14} className="profile-tile-wrap">
              {tile}
            </Magnetic>
          ) : (
            <div key={link.id} className="profile-tile-wrap">
              {tile}
            </div>
          );
        })}
      </div>
    </div>
  );
}
