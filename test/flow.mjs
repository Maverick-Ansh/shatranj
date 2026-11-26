// Interaction test: solve 3 puzzles by tapping squares, and find a master move in guess mode.
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tapSq(boardSel, key, orient) {
  const b = await page.$eval(boardSel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, s: r.width / 8 }; });
  let f = key.charCodeAt(0) - 97, r = +key[1] - 1;
  if (orient === 'black') { f = 7 - f; r = 7 - r; }
  await page.mouse.click(b.x + (f + 0.5) * b.s, b.y + (7 - r + 0.5) * b.s); await wait(120);
}
await page.goto('http://127.0.0.1:8765/#/puz/theme/mateIn2'); await wait(2500);
let solvedN = 0;
for (let n = 0; n < 3; n++) {
  for (let k = 0; k < 6; k++) {
    const st = await page.evaluate(() => window.__pz());
    const sol = st.p[2].split(' ');
    if (st.idx >= sol.length) break;
    const mv = sol[st.idx];
    await tapSq('#pz-board .cgb', mv.slice(0, 2), st.orient); await tapSq('#pz-board .cgb', mv.slice(2, 4), st.orient);
    await wait(900);
    console.log('  tried', mv, 'idx', st.idx, 'orient', st.orient, 'fen', st.p[1], 'now', JSON.stringify(await page.evaluate(() => { const x = window.__pz(); delete x.p; return x; })));
    const txt = await page.$eval('#pz-status', (e) => e.textContent);
    if (txt.includes('Solved')) { solvedN++; break; }
  }
  console.log('puzzle', n + 1, '→', await page.$eval('#pz-status', (e) => e.textContent));
  await page.evaluate(() => document.querySelector('#pz-next').click()); await wait(1500);
}
// guess mode: Réti game, find 8.O-O-O? the first key is 8. O-O-O (e1c1)
await page.evaluate(() => (location.hash = '#/game/reti-tartakower/guess')); await wait(1200);
for (let t = 0; t < 40; t++) { const s = await page.$eval('#gv-status', (e) => e.textContent); if (s.includes('Key moment')) break; await wait(500); }
await tapSq('#gv-board .cgb', 'e1', 'white'); await tapSq('#gv-board .cgb', 'c1', 'white'); await wait(800);
console.log('guess →', await page.$eval('#gv-status', (e) => e.textContent));
console.log('note →', await page.$eval('#gv-note', (e) => e.textContent.slice(0, 80)));
console.log('xp/rating', await page.evaluate(() => JSON.parse(localStorage.getItem('shatranj.v1'))).then((s) => [s.xp, s.pr]));
console.log(errors.length ? errors : 'no JS errors', '| solved', solvedN, '/3');
await browser.close();
