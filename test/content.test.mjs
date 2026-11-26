import fs from 'node:fs';
import { Chess } from '../vendor/chess.js';
import { STAGES, THEME_NAMES } from '../js/course.js';
import { BOOKS } from '../js/books.js';
import { GAMES } from '../js/games.js';
const P = JSON.parse(fs.readFileSync('data/puzzles.json', 'utf8'));
const books = new Set(BOOKS.map(b => b.id)), games = new Set(GAMES.map(g => g.id));
let bad = 0; const err = (...a) => { console.log(...a); bad++; };
const sq = /^[a-h][1-8]$/;
const fenOk = (f, where) => { try { new Chess(f); } catch (e) { err('BAD FEN', where, e.message); } };
const ids = new Set();
for (const s of STAGES) for (const l of s.lessons) {
  if (ids.has(l.id)) err('DUP LESSON', l.id); ids.add(l.id);
  for (const b of l.b) if (!books.has(b)) err('NO BOOK', l.id, b);
  for (const bd of l.boards) {
    fenOk(bd.fen, l.id);
    for (const a of (bd.arrows || '').split(' ').filter(Boolean)) { const m = a.split(':')[0]; if (!sq.test(m.slice(0, 2)) || !sq.test(m.slice(2, 4))) err('BAD ARROW', l.id, a); }
    for (const c of (bd.circles || '').split(' ').filter(Boolean)) if (!sq.test(c.split(':')[0])) err('BAD CIRCLE', l.id, c);
  }
  const d = l.drill;
  if (d.k === 'puz') {
    for (const t of d.th) if (!THEME_NAMES[t]) err('NO THEME NAME', l.id, t);
    const pool = P.filter(p => d.th.some(t => (' ' + p[4] + ' ').includes(' ' + t + ' ')) && p[3] >= (d.min || 0) && p[3] <= (d.max || 9999));
    if (pool.length < d.n * 2) err('THIN POOL', l.id, pool.length, 'need', d.n * 2);
  }
  if (d.k === 'play') fenOk(d.fen, l.id + ' drill');
  if (d.k === 'game' && !games.has(d.id)) err('NO GAME', l.id, d.id);
}
// every puzzle must be playable: first move is the opponent's setup move, rest is the solution
for (const [id, fen, moves] of P) {
  const c = new Chess(fen);
  for (const u of moves.split(' ')) { try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { err('BAD PUZZLE', id); break; } }
}
const n = STAGES.reduce((a, s) => a + s.lessons.length, 0);
if (bad) { console.log(bad, 'problems'); process.exit(1); }
console.log(`content OK: ${STAGES.length} stages, ${n} lessons, ${BOOKS.length} books, ${P.length} puzzles`);
