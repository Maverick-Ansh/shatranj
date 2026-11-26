// Legendary games: replay with notes, or guess the master's move at the key moments.
import { Board, Chess } from './board.js';
import { GAMES } from './games.js';
import { search, whiteScore, fmt, stop } from './engine.js';
import { S, save, addXP } from './store.js';
import { $, esc, modal, sfx } from './ui.js';

function parse(g) {
  const c = new Chess(); c.loadPgn(g.pgn);
  const moves = c.history({ verbose: true });
  const notes = {};
  for (const [k, v] of Object.entries(g.notes)) {
    const m = k.match(/^(\d+)(\.\.\.|\.)$/);
    const ply = (m[1] - 1) * 2 + (m[2] === '...' ? 1 : 0);
    notes[ply] = { guess: v.startsWith('!'), text: v.replace(/^!/, '') };
  }
  return { moves, notes };
}
export const keyCount = (g) => Object.values(g.notes).filter((v) => v.startsWith('!')).length;

export function gamesHome(root, open) {
  root.innerHTML = `<h1>Legendary Games</h1><p class="muted">The greatest games ever played, with the reason behind every key move. Replay them, or play as the hero and guess each critical move.</p>
    ${GAMES.map((g) => `<div class="card tap" data-g="${g.id}"><div class="row"><div class="icon">${g.hero === 'w' ? '♔' : '♚'}</div><div class="grow"><b>${esc(g.title)}</b><div class="small muted">${esc(g.white)} vs ${esc(g.black)} · ${g.year}</div><div class="tiny">${esc(g.theme)} · ${keyCount(g)} key moves</div></div>${S.games[g.id] != null ? `<span class="chip ok">${S.games[g.id]}%</span>` : ''}</div></div>`).join('')}`;
  root.querySelectorAll('[data-g]').forEach((e) => (e.onclick = () => open(e.dataset.g)));
}

export function gameView(root, id, mode = 'guess', onFinish) {
  const g = GAMES.find((x) => x.id === id);
  const { moves, notes } = parse(g);
  const hero = g.hero === 'w' ? 'white' : 'black';
  root.innerHTML = `
    <h2>${esc(g.title)}</h2>
    <div class="small muted">${esc(g.white)} – ${esc(g.black)} · ${esc(g.event)} ${g.year} · ${g.result}</div>
    <div class="btns" style="margin:10px 0"><button class="btn sm ${mode === 'guess' ? 'primary' : ''}" data-m="guess">🎯 Guess the move</button><button class="btn sm ${mode === 'replay' ? 'primary' : ''}" data-m="replay">▶ Replay</button></div>
    <details class="card"><summary><b>The story</b></summary><p style="margin-top:8px">${esc(g.story)}</p></details>
    <div class="status info" id="gv-status"></div>
    <div class="boardbox" id="gv-board"></div>
    <div class="moves" id="gv-moves"></div>
    <div id="gv-note"></div>
    <div class="btns" id="gv-ctrl"></div>`;
  root.querySelectorAll('[data-m]').forEach((e) => (e.onclick = () => { cleanup(); gameView(root, id, e.dataset.m, onFinish); }));
  let ply = 0, alive = true, timer, waitingGuess = false, tries = 0, score = 0, found = 0;
  const maxScore = keyCount(g) * 3;
  const b = new Board($('#gv-board', root), { orientation: hero, onMove: (m) => onGuess(m) });
  const status = (cls, html) => { const s = $('#gv-status', root); s.className = 'status ' + cls; s.innerHTML = html; };
  const showNote = (p) => {
    const n = notes[p]; if (!n) { $('#gv-note', root).innerHTML = ''; return; }
    const san = moves[p].san.replace(/[+#]/g, '');
    const text = n.text.startsWith(san) ? n.text.slice(san.length).replace(/^[+#]?[.,]?\s*/, '') : n.text;
    $('#gv-note', root).innerHTML = `<div class="note"><b>${label(p)}</b> ${esc(text.charAt(0).toUpperCase() + text.slice(1))}</div>`;
  };
  const label = (p) => `${Math.floor(p / 2) + 1}.${p % 2 ? '..' : ''} ${moves[p].san}`;
  function renderMoves() {
    let s = '';
    for (let i = 0; i < (mode === 'replay' ? moves.length : ply); i++) {
      s += (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + `<span data-p="${i}" class="${i === ply - 1 ? 'cur' : ''} ${notes[i] ? 'key' : ''}">${moves[i].san}</span> `;
    }
    const el = $('#gv-moves', root); el.innerHTML = s || '<span class="muted">Start position</span>';
    const cur = el.querySelector('.cur'); if (cur) el.scrollTop = cur.offsetTop - 40;
    if (mode === 'replay') el.querySelectorAll('[data-p]').forEach((e) => (e.onclick = () => goTo(+e.dataset.p + 1)));
  }
  // replay
  function goTo(p) {
    p = Math.max(0, Math.min(moves.length, p));
    if (p < ply) { b.load(new Chess().fen()); ply = 0; }
    while (ply < p) { b.play(moves[ply].san, ply === p - 1); ply++; }
    b.shapes([]); renderMoves(); showNote(ply - 1);
    status('info', ply === 0 ? 'Start position. Tap ▶ to step through.' : `Move ${label(ply - 1)}`);
  }
  async function ask() {
    status('info', 'Stockfish is thinking…');
    const r = await search(b.fen(), { depth: 16 });
    if (!alive) return;
    if (r.best) b.shapes([{ orig: r.best.slice(0, 2), dest: r.best.slice(2, 4), brush: 'blue' }]);
    status('info', `Stockfish: ${fmt(whiteScore(b.fen(), r.lines[0]))} (White's view). Best move: blue arrow.${ply < moves.length ? ` The game continued ${moves[ply].san}.` : ''}`);
  }
  // guess mode
  function step() {
    if (!alive) return;
    if (ply >= moves.length) return end();
    const n = notes[ply];
    const heroMove = (ply % 2 === 0) === (g.hero === 'w');
    if (heroMove && n && n.guess) {
      waitingGuess = true; tries = 0; b.setUser(hero);
      status('info', `🎯 <b>Key moment.</b> Find ${g.hero === 'w' ? g.white : g.black}'s move ${Math.floor(ply / 2) + 1}${ply % 2 ? '...' : '.'}`);
      return;
    }
    timer = setTimeout(() => { b.play(moves[ply].san); ply++; renderMoves(); showNote(ply - 1); step(); }, n ? 1400 : 650);
  }
  function onGuess(m) {
    if (!waitingGuess) return;
    const want = moves[ply];
    if (m.from === want.from && m.to === want.to) {
      const pts = Math.max(0, 3 - tries); score += pts; if (tries === 0) found++;
      sfx.good(); waitingGuess = false; b.setUser(null); ply++; renderMoves(); showNote(ply - 1);
      status('ok', `✓ ${want.san}! ${tries === 0 ? 'Found it first try' : 'Found it'} (+${pts})`);
      timer = setTimeout(step, 2200);
    } else {
      tries++; sfx.bad(); b.setUser(null);
      setTimeout(() => {
        b.undo();
        if (tries >= 3) { reveal(); return; }
        b.setUser(hero);
        if (tries === 2) b.shapes([{ orig: want.from, brush: 'blue' }]);
        status('bad', `✗ ${m.san} is not the move. ${tries === 2 ? 'Hint: the blue square.' : 'Think again: checks, captures, threats.'}`);
      }, 500);
    }
  }
  function reveal() {
    waitingGuess = false; b.setUser(null); const want = moves[ply];
    b.shapes([{ orig: want.from, dest: want.to, brush: 'green' }]);
    b.play(want.san); ply++; renderMoves(); showNote(ply - 1);
    status('info', `The master played <b>${want.san}</b>. Read why below.`);
    timer = setTimeout(step, 3500);
  }
  async function end() {
    const pct = Math.round((100 * score) / Math.max(1, maxScore));
    S.games[id] = Math.max(S.games[id] || 0, pct); save();
    addXP(20 + found * 6, 'game');
    status('ok', `Game over: ${g.result}. You scored ${score}/${maxScore} (${pct}%).`);
    await modal(`<div class="confetti">${pct >= 70 ? '🏆' : '📜'}</div><h2>${pct}%</h2><p>You found ${found} of ${keyCount(g)} key moves first try.</p><p class="muted">${esc(g.theme)}</p>`);
    onFinish && onFinish(pct >= 50);
  }
  const ctrl = $('#gv-ctrl', root);
  if (mode === 'replay') {
    ctrl.innerHTML = '<button class="btn" data-a="0">⏮</button><button class="btn" data-a="-1">◀</button><button class="btn" data-a="1">▶</button><button class="btn" data-a="99">⏭</button><button class="btn" data-a="sf">🐟</button>';
    ctrl.querySelectorAll('[data-a]').forEach((e) => (e.onclick = () => { const a = e.dataset.a; if (a === 'sf') return ask(); goTo(a === '0' ? 0 : a === '99' ? moves.length : ply + +a); }));
    goTo(0);
    if (onFinish) { const done = document.createElement('button'); done.className = 'btn primary block'; done.textContent = 'Finished studying'; done.onclick = () => onFinish(true); root.appendChild(done); }
  } else {
    ctrl.innerHTML = '<button class="btn" id="gv-reveal">👁 Reveal</button>';
    $('#gv-reveal', root).onclick = () => { if (waitingGuess) { tries = 3; reveal(); } };
    renderMoves(); status('info', `You are <b>${hero}</b>. Moves play by themselves; at each key moment, you choose.`);
    timer = setTimeout(step, 1200);
  }
  function cleanup() { alive = false; clearTimeout(timer); stop(); b.destroy(); }
  return cleanup;
}
