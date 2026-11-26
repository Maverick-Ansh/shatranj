import { Chess } from '../vendor/chess.js';
import { GAMES } from '../js/games.js';
let bad = 0;
for (const g of GAMES) {
  const c = new Chess();
  try { c.loadPgn(g.pgn); } catch (e) { console.log('ILLEGAL', g.id, e.message); bad++; continue; }
  const h = c.history(); const plies = h.length;
  for (const k of Object.keys(g.notes)) {
    const m = k.match(/^(\d+)(\.\.\.|\.)$/); if (!m) { console.log('BADKEY', g.id, k); bad++; continue; }
    const ply = (m[1] - 1) * 2 + (m[2] === '...' ? 1 : 0);
    if (ply >= plies) { console.log('NOTE PAST END', g.id, k); bad++; }
    if (g.notes[k].startsWith('!') && (ply % 2 === 0 ? 'w' : 'b') !== g.hero) { console.log('GUESS NOT HERO', g.id, k); bad++; }
    // first word of note that looks like SAN should match the move
    const w = g.notes[k].replace(/^!/, '').split(/[ .,]/)[0];
    if (/^([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O(-O)?)[+#]?$/.test(w) && h[ply].replace(/[+#]/g,'') !== w.replace(/[+#]/g,'')) { console.log('SAN MISMATCH', g.id, k, w, 'vs', h[ply]); bad++; }
  }
  const end = c.isCheckmate() ? 'mate' : '';
  console.log(g.id.padEnd(18), plies, 'plies', end);
}
if (bad) { console.log(bad, 'problems'); process.exit(1); }
console.log('games OK');
