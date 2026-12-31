// Drives several phones at once, each its own browser profile, and checks what every screen shows.
import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const pwDir = process.env.PWDIR || '/opt/npm-tools/node_modules/'; export const pw = createRequire(pwDir)('playwright');
const T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
export const serve = (root, port) => http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(port);
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function phone(browser, base, name, {relays, drift = 0, video, motion = 'no-preference', w = 393, h = 852} = {}) {
  const ctx = await browser.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 1, hasTouch: true, isMobile: browser.browserType().name() !== 'firefox', reducedMotion: motion, serviceWorkers: 'block', ...(video ? {recordVideo: {dir: video, size: {width: w, height: h}}} : {})});
  await ctx.addInitScript(({relays, drift}) => { if (relays) window.NB_RELAYS = relays; if (drift) { const n = Date.now.bind(Date); Date.now = () => n() + drift; } const st = navigator.share; try { Object.defineProperty(navigator, 'share', {value: undefined, configurable: true}); } catch {} }, {relays, drift});
  const page = await ctx.newPage(), P = {name, ctx, page, drift, errors: []}; page.setDefaultTimeout(9000);
  page.on('pageerror', e => P.errors.push(e.stack || e.message)); page.on('console', m => m.type() === 'error' && !/ERR_|WebSocket|Failed to load/.test(m.text()) && P.errors.push('C ' + m.text()));
  P.open = async (q = '') => { await page.goto(base + q, {waitUntil: 'domcontentloaded'}); await page.waitForFunction(() => !document.querySelector('#boot'), null, {timeout: 12000}); };
  P.tap = async (sel, o) => page.locator(sel).first().click(o); P.act = a => P.tap(`[data-a="${a}"]:visible`);
  P.has = sel => page.locator(sel).first().isVisible().catch(() => false);
  P.shot = f => page.screenshot({path: f}); P.text = () => page.locator('#app').innerText();
  /* what a person would see on this phone right now */
  P.look = () => page.evaluate(() => {
    const q = s => document.querySelector(s), vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', t = s => vis(q(s)) ? q(s).innerText.trim() : null, c = q('.screen')?.className || '';
    const btn = [...document.querySelectorAll('#app [data-a]')].filter(vis).map(b => b.dataset.a);
    return {t: performance.timeOrigin + performance.now(), cls: c.replace('screen ', ''), h1: t('h1'), noun: vis(q('#slip')) ? t('#noun') : null, tm: t('#tm'), pts: t('#pts'), got: t('#got'), left: t('#left'), btn, wave: !q('#wipe').hidden, count: !!q('.count') || !!q('.drum'), dlg: q('#dlg').open, caught: [...document.querySelectorAll('.caught span')].map(e => e.innerText.trim()), wait: t('#wslot'), offline: !q('#link').hidden};
  });
  return P;
}
export async function make(P, code) { await P.act('rooms'); await sleep(420); await P.page.fill('#nn', P.name); if (code) { await P.page.fill('#nc', code); await P.act('njoin'); } else await P.act('nhost'); await P.page.waitForSelector(code ? '.screen:not(.rooms)' : '.lobby', {timeout: 15000}); await sleep(900); return code || (await P.page.locator('.code').innerText()).replace(/\s/g, ''); }
export async function write(P, nouns) { await P.act('nwrite'); await P.page.waitForSelector('#noun-in'); await sleep(500); for (const n of nouns) { await P.page.fill('#noun-in', n); await P.act('drop'); await sleep(120); } await P.page.waitForSelector('.lobby', {timeout: 6000}); }
export const sheet = async (Ps, dir, tag) => { await Promise.all(Ps.map((p, i) => p.shot(`${dir}/${tag}-${i}-${p.name}.png`))); };
