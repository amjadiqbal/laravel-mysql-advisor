// Demo recording for mysql-advisor: the dashboard finds the missing index, the fix is applied, the finding is gone.
// Needs APPLY_FIX: a shell command that runs the shown ALTER TABLE against the demo database.
import { createRequire } from 'module';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const out = process.argv[2]; const base = process.env.APP_URL || 'http://127.0.0.1:8848';
const size = { width: 1000, height: 760 };
const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ viewport: size, colorScheme: 'dark', recordVideo: { dir: out, size }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const t0 = Date.now(); const mark = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1), m);
await p.goto(base + '/mysql-advisor'); mark('dashboard');
await p.waitForTimeout(1600);
const fk = p.locator('.finding', { hasText: 'unindexed-foreign-key' }).first();
await p.waitForTimeout(1200);
await fk.locator('button.copy').first().click(); mark('copied');
await p.waitForTimeout(1200);
execSync(process.env.APPLY_FIX); mark('fix applied');
await p.getByRole('link', { name: 'Run checks again' }).click(); await p.waitForLoadState('networkidle'); mark('rerun');
await p.waitForTimeout(2600);
await ctx.close(); await b.close(); mark('done');
