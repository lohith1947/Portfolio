import fs from 'node:fs/promises';
import path from 'node:path';

const families = [
  ['Plus+Jakarta+Sans', 'wght@500;600;700'],
  ['Instrument+Serif', 'ital@1'],
  ['Inter', 'wght@400;500;600'],
  ['JetBrains+Mono', 'wght@400;500'],
];

const outDir = 'public/fonts';
const ua =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const query = families.map(([f, a]) => `family=${f}:${a}`).join('&');
const url = `https://fonts.googleapis.com/css2?${query}&display=swap`;
const css = await (await fetch(url, { headers: { 'User-Agent': ua } })).text();

const blocks = css.split('@font-face').slice(1);
const faces = [];

for (const block of blocks) {
  const family = block.match(/font-family:\s*'([^']+)'/)?.[1];
  const weight = block.match(/font-weight:\s*(\d+)/)?.[1] ?? '400';
  const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? 'normal';
  const range = block.match(/unicode-range:\s*([^;]+);/)?.[1] ?? '';
  const srcUrl = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
  if (!family || !srcUrl) continue;
  // latin subset (the block that covers basic latin and latin-1)
  if (!range.includes('U+0000-00FF')) continue;

  const slug = `${family.toLowerCase().replace(/\s+/g, '-')}-${style === 'italic' ? 'italic-' : ''}${weight}.woff2`;
  const bytes = Buffer.from(await (await fetch(srcUrl, { headers: { 'User-Agent': ua } })).arrayBuffer());
  await fs.writeFile(path.join(outDir, slug), bytes);
  faces.push({ family, weight, style, slug, kb: Math.round(bytes.length / 1024) });
}

let fontCss = `/* Self-hosted, latin subset. Generated from Google Fonts. */\n`;
for (const f of faces) {
  fontCss += `@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url('/fonts/${f.slug}') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329,
    U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`;
}
await fs.writeFile('src/styles/fonts.css', fontCss);
console.log(faces.map((f) => `${f.family} ${f.style} ${f.weight} — ${f.kb}KB`).join('\n'));
