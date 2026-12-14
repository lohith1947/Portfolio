import { createContext, useContext } from 'react';
import type { Credential } from '../data/content';

export interface UIControls {
  openResume: () => void;
  openCert: (credential: Credential) => void;
}

export const UIContext = createContext<UIControls | null>(null);

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUI must be used inside the UI provider');
  return context;
}

export interface NavApi {
  path: string;
  goToSection: (id: string) => void;
  goHome: () => void;
  goToProject: (slug: string) => void;
}

export const NavContext = createContext<NavApi | null>(null);

export function useNavApi() {
  const context = useContext(NavContext);
  if (!context) throw new Error('useNavApi must be used inside the navigation provider');
  return context;
}
