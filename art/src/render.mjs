// Renders cover.html to the PNGs in art/. Usage, from the repo root:
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core node art/src/render.mjs
// (or have playwright-core resolvable from here). Uses the installed Chrome (channel "chrome").
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const art = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

// Serve art/ over http so the fonts and shots load the same way every time (never file://).
const server = createServer(async (req, res) => {
  const path = normalize(join(art, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(art)) { res.writeHead(403).end(); return; }
  let body;
  try { body = await readFile(path); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/src/cover.html`;

const outputs = [
  { file: 'social-preview.png', theme: 'dark', scale: 1 }, // GitHub social preview: exactly 1280x640
  { file: 'banner-dark.png', theme: 'dark', scale: 2 },    // README <picture>, retina
  { file: 'banner-light.png', theme: 'light', scale: 2 },
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const o of outputs) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: o.scale });
    await page.goto(`${base}?theme=${o.theme}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
    if (broken.length) throw new Error(`images failed to load: ${broken.join(', ')}`);
    await page.screenshot({ path: join(art, o.file) });
    await page.close();
    console.log(`art/${o.file}  ${1280 * o.scale}x${640 * o.scale}  ${o.theme}`);
  }
} finally {
  await browser.close();
  server.close();
}
