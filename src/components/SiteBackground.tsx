/**
 * Isolated site background layer.
 * Uses a clean solid canvas (var(--bg)) so any future background treatment
 * can be swapped here without modifying layout or section components.
 */
export function SiteBackground() {
  return <div className="site-background" aria-hidden="true" />;
}
