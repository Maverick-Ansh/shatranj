// Puzzles (Lichess CC0 database), Puzzle Rush, Woodpecker cycles, Board Vision, Lichess daily puzzle.
import { Board, Chess, uci } from './board.js';
import { S, save, addXP, puzzleResult } from './store.js';
import { THEME_NAMES } from './course.js';
import { $, esc, toast, sfx, modal } from './ui.js';

let PUZ = null;
export async function puzzles() {
  if (!PUZ) PUZ = await (await fetch('data/puzzles.json')).json();
  return PUZ;
}
const hasTheme = (p, t) => (' ' + p[4] + ' ').includes(' ' + t + ' ');
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export async function pick(themes, n, min = 0, max = 9999) {
  const P = await puzzles();
  let pool = P.filter((p) => (!themes || themes.some((t) => hasTheme(p, t))) && p[3] >= min && p[3] <= max);
  const target = Math.min(max, Math.max(min, S.pr));
  const fresh = pool.filter((p) => S.solved[p[0]] !== 1);
  if (fresh.length >= n) pool = fresh;
  pool.sort((a, b) => Math.abs(a[3] - target) - Math.abs(b[3] - target));
  return shuffle(pool.slice(0, Math.max(n * 3, 12))).slice(0, n).sort((a, b) => a[3] - b[3]);
}
export async function themeCounts() {
  const P = await puzzles(), c = {};
  for (const t of Object.keys(THEME_NAMES)) c[t] = P.filter((p) => hasTheme(p, t)).length;
  return c;
}
const themeChips = (p) => p[4].split(' ').filter((t) => THEME_NAMES[t]).map((t) => `<span class="chip">${esc(THEME_NAMES[t])}</span>`).join('');

// A puzzle session. opts: list (array) or next() → puzzle, title, rated, lives, seconds, onFinish(stats)
export function runPuzzles(root, opts) {
  root.innerHTML = `
    <div class="row" style="margin-bottom:8px"><h2 class="grow">${esc(opts.title || 'Puzzles')}</h2><span class="chip gold" id="pz-meta"></span></div>
    <div class="status info" id="pz-status">Loading…</div>
    <div class="boardbox" id="pz-board"></div>
    <div id="pz-themes" class="small"></div>
    <div class="btns"><button class="btn" id="pz-hint">💡 Hint</button><button class="btn" id="pz-sol">👁 Solution</button><button class="btn primary" id="pz-next" disabled>Next ▶</button></div>`;
  const st = { i: 0, ok: 0, done: 0, lives: opts.lives, t0: Date.now(), over: false };
  let p, idx, clean, finished, board, timer;
  const status = (cls, html) => { const s = $('#pz-status', root); s.className = 'status ' + cls; s.innerHTML = html; };
  const meta = () => {
    const parts = [];
    if (opts.list) parts.push(`${Math.min(st.i + 1, opts.list.length)}/${opts.list.length}`);
    if (opts.lives !== undefined) parts.push('❤'.repeat(Math.max(0, st.lives)));
    if (opts.seconds) parts.push(`⏱ ${Math.max(0, opts.seconds - Math.floor((Date.now() - st.t0) / 1000))}s`);
    if (opts.rated) parts.push(`Rating ${S.pr}`);
    $('#pz-meta', root).textContent = parts.join(' · ');
  };
  board = new Board($('#pz-board', root), { onMove: (m) => userMove(m) });
  window.__pz = () => ({ p, idx, orient: board.cg.state.orientation, mc: board.cg.state.movable.color, d: [...(board.cg.state.movable.dests?.keys() || [])].join(','), sel: board.cg.state.selected, fen: board.fen() }); // test hook
  if (opts.seconds) timer = setInterval(() => { meta(); if (Date.now() - st.t0 > opts.seconds * 1000) end(); }, 500);

  function load() {
    p = opts.list ? opts.list[st.i] : opts.next(st);
    if (!p) return end();
    idx = 1; clean = true; finished = false;
    board.load(p[1]);
    const me = board.turn === 'white' ? 'black' : 'white';
    board.flip(me); board.setUser(null); board.shapes([]);
    $('#pz-next', root).disabled = true;
    $('#pz-themes', root).innerHTML = opts.hideThemes ? '' : `<details><summary>Themes</summary>${themeChips(p)}</details>`;
    status('info', `Puzzle rated <b>${p[3]}</b>. Watch the opponent's move…`);
    meta();
    setTimeout(() => { board.play(p[2].split(' ')[0]); board.setUser(me); status('info', `<b>${me === 'white' ? 'White' : 'Black'}</b> to move. Find the best move.`); }, 600);
  }
  function userMove(m) {
    const sol = p[2].split(' ');
    if (uci(m) === sol[idx] || board.chess.isCheckmate()) {
      idx++;
      if (idx >= sol.length || board.chess.isCheckmate()) return solved();
      board.setUser(null);
      status('ok', '✓ Good. Keep going…');
      setTimeout(() => { board.play(sol[idx]); idx++; board.setUser(board.turn); }, 380);
    } else {
      sfx.bad(); fail();
      status('bad', '✗ Not the move. Try again, or tap Solution.');
      board.setUser(null);
      setTimeout(() => { board.undo(); board.setUser(board.turn); }, 550);
    }
  }
  function fail() {
    if (!clean) return;
    clean = false;
    if (opts.rated) { const d = puzzleResult(p[3], false); toast(`Rating ${d}`); }
    if (S.solved[p[0]] !== 1) S.solved[p[0]] = 0;
    save();
    if (opts.lives !== undefined) { st.lives--; meta(); if (st.lives <= 0) setTimeout(end, 700); else setTimeout(next, 900); }
  }
  function solved() {
    finished = true; board.setUser(null); st.done++;
    if (clean) {
      st.ok++; S.solved[p[0]] = 1; sfx.good();
      let msg = '✓ Solved!';
      if (opts.rated) { const d = puzzleResult(p[3], true); msg += ` Rating +${d}`; }
      addXP(8 + Math.max(0, Math.round((p[3] - S.pr) / 60)), 'puzzle');
      status('ok', msg);
    } else { addXP(2, 'puzzle'); status('info', 'Solved, with help. It will come back in your next sets.'); }
    save(); meta();
    $('#pz-next', root).disabled = false;
    if (opts.lives !== undefined || opts.auto) setTimeout(next, 650);
  }
  function next() { if (st.over) return; st.i++; if (opts.list && st.i >= opts.list.length) return end(); load(); }
  function end() {
    if (st.over) return; st.over = true; clearInterval(timer); board.setUser(null);
    opts.onFinish && opts.onFinish({ ...st, ms: Date.now() - st.t0, total: opts.list ? opts.list.length : st.done });
  }
  $('#pz-hint', root).onclick = () => { if (finished) return; fail(); const mv = p[2].split(' ')[idx]; board.shapes([{ orig: mv.slice(0, 2), brush: 'blue' }]); };
  $('#pz-sol', root).onclick = async () => {
    if (finished) return; fail(); finished = true; board.setUser(null);
    const sol = p[2].split(' ');
    while (idx < sol.length) { board.play(sol[idx]); idx++; await new Promise((r) => setTimeout(r, 650)); }
    status('info', 'That was the solution. Replay it in your head once.');
    $('#pz-next', root).disabled = false;
  };
  $('#pz-next', root).onclick = next;
  load();
  return () => { clearInterval(timer); st.over = true; board.destroy(); };
}

// Puzzle Rush: 3 minutes, 3 lives, rising difficulty.
export async function rush(root, done) {
  const P = await puzzles();
  const used = new Set();
  return runPuzzles(root, {
    title: 'Puzzle Rush', lives: 3, seconds: 180, hideThemes: true,
    next: (st) => {
      const target = 600 + st.done * 70;
      const c = P.filter((p) => !used.has(p[0]) && Math.abs(p[3] - target) < 120);
      const p = c[(Math.random() * c.length) | 0] || P.find((x) => !used.has(x[0]) && x[3] >= target);
      if (p) used.add(p[0]);
      return p;
    },
    onFinish: (st) => {
      const best = st.ok > S.rush; if (best) S.rush = st.ok; save();
      addXP(st.ok * 4, 'rush');
      modal(`<div class="confetti">⚡</div><h2>Rush over: ${st.ok}</h2><p class="muted">${best ? 'New personal best!' : 'Best: ' + S.rush}</p>`).then(done);
    },
  });
}

// Woodpecker: one fixed set of 20, solved again and again, faster each cycle.
export async function woodpecker(root, done) {
  if (!S.wood) { const set = await pick(null, 20, Math.max(600, S.pr - 300), S.pr + 150); S.wood = { ids: set.map((p) => p[0]), cycles: [] }; save(); }
  const P = await puzzles();
  const list = S.wood.ids.map((id) => P.find((p) => p[0] === id)).filter(Boolean);
  const cyc = S.wood.cycles;
  const fmtT = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  root.innerHTML = `<h2>The Woodpecker Method</h2>
    <p class="muted">Your set: ${list.length} puzzles (rated ${list[0]?.[3]}–${list[list.length - 1]?.[3]}). Solve all of them, then repeat the same set faster. Aim to halve your time each cycle.</p>
    <div class="card">${cyc.length ? cyc.map((c, i) => `<div class="row"><b class="grow">Cycle ${i + 1}</b><span>${c.ok}/${list.length} · ${fmtT(c.ms)}</span></div>`).join('') : '<span class="muted">No cycles yet.</span>'}</div>
    <button class="btn primary block" id="wp-go">Start cycle ${cyc.length + 1}</button>
    <button class="btn block" id="wp-new">New set (resets cycles)</button>`;
  let stopRun = () => {};
  $('#wp-go', root).onclick = () => {
    stopRun = runPuzzles(root, {
      title: `Woodpecker · cycle ${cyc.length + 1}`, list, auto: true,
      onFinish: (st) => {
        cyc.push({ ok: st.ok, ms: st.ms, date: Date.now() }); save();
        addXP(40 + st.ok * 2, 'woodpecker');
        const prev = cyc[cyc.length - 2];
        modal(`<div class="confetti">🪶</div><h2>Cycle ${cyc.length} done</h2><p>${st.ok}/${list.length} first-try in ${fmtT(st.ms)}.</p>${prev ? `<p class="muted">Last cycle: ${fmtT(prev.ms)}. Target next: ${fmtT(st.ms / 2)}.</p>` : ''}`).then(() => done && done(true));
      },
    });
  };
  $('#wp-new', root).onclick = async () => { if (await modal('<p>Start a brand-new set? Your cycle history will be cleared.</p>', [{ label: 'Cancel' }, { label: 'New set', primary: true }])) { S.wood = null; save(); woodpecker(root, done); } };
  return () => stopRun();
}

// Board vision: tap the named square. 30 seconds.
export function vision(root, done) {
  const files = 'abcdefgh';
  let orient = 'white', score = 0, wrong = 0, target, t0, timer, board, running = false;
  root.innerHTML = `<h2>Board Vision</h2><p class="muted">Tap the square shown. Coordinates are hidden. Best: <b>${S.vision}</b></p>
    <div class="big-target" id="bv-t">–</div><div class="status info" id="bv-s">Press start. You have 30 seconds.</div>
    <div class="boardbox" id="bv-b"></div>
    <div class="btns"><button class="btn" id="bv-flip">⇅ Play as ${orient === 'white' ? 'Black' : 'White'}</button><button class="btn primary" id="bv-go">Start</button></div>`;
  const mk = () => { if (board) board.destroy(); board = new Board($('#bv-b', root), { fen: 'empty', orientation: orient, coords: false, onSelect: (k) => tap(k) }); };
  const nextT = () => { target = files[(Math.random() * 8) | 0] + (1 + ((Math.random() * 8) | 0)); $('#bv-t', root).textContent = target; };
  function tap(k) {
    if (!running) return;
    board.cg.selectSquare(null);
    if (k === target) { score++; sfx.move(); board.shapes([{ orig: k, brush: 'green' }]); nextT(); }
    else { wrong++; sfx.bad(); board.shapes([{ orig: k, brush: 'red' }, { orig: target, brush: 'green' }]); }
    $('#bv-s', root).textContent = `Score ${score} · misses ${wrong}`;
  }
  mk();
  $('#bv-flip', root).onclick = () => { if (running) return; orient = orient === 'white' ? 'black' : 'white'; mk(); $('#bv-flip', root).textContent = `⇅ Play as ${orient === 'white' ? 'Black' : 'White'}`; };
  $('#bv-go', root).onclick = () => {
    if (running) return; running = true; score = 0; wrong = 0; t0 = Date.now(); nextT();
    timer = setInterval(() => {
      const left = 30 - Math.floor((Date.now() - t0) / 1000);
      $('#bv-go', root).textContent = `${left}s`;
      if (left <= 0) {
        clearInterval(timer); running = false; $('#bv-go', root).textContent = 'Again'; $('#bv-t', root).textContent = score;
        const best = score > S.vision; if (best) S.vision = score; save(); addXP(score, 'vision');
        $('#bv-s', root).innerHTML = `<b>${score}</b> squares${best ? ' · new best!' : ''} (${wrong} misses)`;
        done && done(score >= 10);
      }
    }, 250);
  };
  return () => { clearInterval(timer); board.destroy(); };
}

// Lichess daily puzzle (needs internet). Uses the public lichess.org API.
export async function daily(root) {
  root.innerHTML = '<div class="status info">Fetching today\'s puzzle from lichess.org…</div>';
  try {
    const r = await fetch('https://lichess.org/api/puzzle/daily', { headers: { Accept: 'application/json' } });
    const j = await r.json();
    const c = new Chess(); c.loadPgn(j.game.pgn);
    const last = c.undo();
    const p = [j.puzzle.id, c.fen(), [last.from + last.to + (last.promotion || ''), ...j.puzzle.solution].join(' '), j.puzzle.rating, j.puzzle.themes.join(' ')];
    return runPuzzles(root, { title: 'Lichess daily puzzle', list: [p], rated: false, onFinish: () => {} });
  } catch { root.innerHTML = '<div class="status bad">Could not reach lichess.org. The daily puzzle needs internet; everything else works offline.</div>'; return () => {}; }
}
