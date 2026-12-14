# Portfolio 2026 — Lohith Mudadla

Private working repository for my 2026 portfolio: a high-contrast Swiss editorial site built with React 19, TypeScript, Vite, GSAP and Lenis.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:8020
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
```

## Structure

- `src/data/content.ts` — every piece of personal copy, metric, date and link. This is the only place to update content.
- `src/components/` — page sections, navigation, dialogs, command palette, SVG project plates.
- `src/styles/` — design tokens, base/shell, components, section styles, self-hosted font faces.
- `src/lib/` — router, scroll (Lenis), clipboard, toast, UI state.
- `public/` — résumé PDF, résumé preview, certificate PDFs, portrait, fonts.
- `vercel.json` — SPA rewrites for the `/work/[slug]` case-study routes.

## Deployment

Deploy `dist/` to any static host. Case-study routes need the SPA fallback in `vercel.json` (or an equivalent rewrite).

## Notes

- All metrics and dates come from real work; nothing is invented.
- The site respects `prefers-reduced-motion` and is keyboard accessible (Cmd/Ctrl+K palette, focus states, ARIA).
