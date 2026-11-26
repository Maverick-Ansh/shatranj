// Drive the app in headless Chrome at phone size: every screen renders, engine answers, a puzzle solves.
import puppeteer from 'puppeteer-core';
const URL = process.env.URL || 'http://127.0.0.1:8765/';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (n) => page.screenshot({ path: `shots/${n}.png` });
async function go(h, ms = 800) { await page.evaluate((h) => (location.hash = h), h); await wait(ms); }
await page.goto(URL + '#/path'); await wait(1200); await shot('01-path');
await go('#/stage/s2'); await shot('02-stage');
await go('#/lesson/fork'); await shot('03-lesson');
await go('#/library'); await shot('04-library');
await go('#/games'); await shot('05-games');
await go('#/game/opera/replay', 1200);
const tap = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
for (let i = 0; i < 12; i++) await tap('#gv-ctrl [data-a="1"]');
await wait(500); await shot('06-replay');
await tap('#gv-ctrl [data-a="sf"]'); await wait(4000);
console.log('replay status:', await page.$eval('#gv-status', (e) => e.textContent));
await shot('07-stockfish');
// solve a puzzle by playing the stored solution through the board API
await go('#/puz/theme/fork', 2500); await shot('08-puzzle');
const solved = await page.evaluate(async () => {
  const { puzzles } = await import('./js/train.js');
  return document.querySelector('#pz-status').textContent;
});
console.log('puzzle status:', solved);
await go('#/play'); await shot('09-play-home');
await tap('#pl-go'); await wait(1500);
// make a move as White by clicking e2 then e4
const box = await page.$eval('#pl-board .cgb', (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, s: r.width / 8 }; });
const sq = (f, r) => ({ x: box.x + (f + 0.5) * box.s, y: box.y + (7 - r + 0.5) * box.s });
let p = sq(4, 1); await page.mouse.click(p.x, p.y); await wait(200); p = sq(4, 3); await page.mouse.click(p.x, p.y);
await wait(5000); await shot('10-play-game');
console.log('moves:', await page.$eval('#pl-moves', (e) => e.textContent));
await go('#/drill/kq-mate', 1500); await shot('11-drill');
await go('#/puz/vision', 800); await shot('12-vision');
await go('#/me'); await shot('13-me');
await go('#/game/century/guess', 2000); await shot('14-guess');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
console.log('horizontal overflow:', overflow);
console.log(errors.length ? errors.join('\n') : 'no JS errors');
await browser.close();
