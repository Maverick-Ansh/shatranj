// Play Stockfish: free games at 10 levels, coached games (blunder check), and endgame drills with goals.
import { Board, uci } from './board.js';
import { search, stop, whiteScore, fmt, LEVELS } from './engine.js';
import { S, save, addXP } from './store.js';
import { $, esc, modal, sfx } from './ui.js';

// opts: fen, side 'white'|'black', level (index) | null for drills, coach, goal 'mate'|'promote'|'hold', moves, title, resume [uci], onFinish(passed)
export function playView(root, opts) {
  const side = opts.side || 'white';
  const drill = !!opts.goal;
  const showEval = opts.coach || S.settings.eval;
  root.innerHTML = `
    <div class="row" style="margin-bottom:8px"><h2 class="grow">${esc(opts.title || 'Play')}</h2><span class="chip gold" id="pl-meta"></span></div>
    <div class="status info" id="pl-status">${drill ? esc(goalText()) : 'Your move.'}</div>
    <div class="boardbox" id="pl-wrap"><div id="pl-board"></div>${showEval ? '<div class="evalbar"><i id="pl-eval" style="height:50%"></i></div>' : ''}</div>
    <div class="moves" id="pl-moves"></div>
    <div class="btns"><button class="btn" id="pl-hint">💡 Hint</button><button class="btn" id="pl-back">↶ Undo</button><button class="btn" id="pl-new">${drill ? '↻ Retry' : '⚑ Resign'}</button></div>
    ${opts.coach ? '<p class="tiny" style="margin-top:10px">Coach is on: before each move, check the opponent\'s checks, captures and threats. If a move drops material, the coach stops you.</p>' : ''}`;
  let over = false, thinking = false, warnings = 0, hints = 0, userMoves = 0, beforeEval = null;
  const b = new Board($('#pl-board', root), { fen: opts.fen, orientation: side, user: side, onMove: (m) => onUser(m) });
  const status = (cls, html) => { const s = $('#pl-status', root); s.className = 'status ' + cls; s.innerHTML = html; };
  const mine = (v) => (side === 'white' ? v : -v); // white score -> my score
  const lvl = opts.level != null ? LEVELS[opts.level] : null;
  $('#pl-meta', root).textContent = lvl ? `${lvl.name} (${lvl.elo})` : drill ? `Goal: ${opts.goal}` : '';
  function goalText() {
    return { mate: `Deliver checkmate within ${opts.moves} moves. The engine defends perfectly.`, promote: `Promote your pawn (and keep it) within ${opts.moves} moves.`, hold: `Hold the draw for ${opts.moves} moves against perfect play.` }[opts.goal];
  }
  function renderMoves() {
    const h = b.chess.history(); let s = '';
    for (let i = 0; i < h.length; i++) s += (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + `<span class="${i === h.length - 1 ? 'cur' : ''}">${h[i]}</span> `;
    const el = $('#pl-moves', root); el.innerHTML = s || '<span class="muted">No moves yet</span>'; el.scrollTop = 1e6;
  }
  function setEval(w) { const e = $('#pl-eval', root); if (e) e.style.height = `${Math.max(3, Math.min(97, 50 + w * 8))}%`; }
  const persist = () => { if (!drill && !over) { S.game = { side, level: opts.level, coach: !!opts.coach, moves: b.chess.history({ verbose: true }).map(uci) }; save(); } };
  async function evalNow(depth = 11) { const r = await search(b.fen(), { depth }); const w = whiteScore(b.fen(), r.lines[0]); setEval(w); return { w, best: r.best }; }

  async function engineTurn() {
    if (over || b.turn === side) return;
    thinking = true; b.setUser(null); status('info', 'Thinking…');
    const r = await search(b.fen(), lvl ? lvl.o : { movetime: 450 });
    thinking = false;
    if (over || !r.best) return checkEnd();
    b.play(r.best); renderMoves(); persist();
    if (checkEnd()) return;
    b.setUser(side);
    status('info', b.chess.inCheck() ? 'Check! Your move.' : 'Your move.');
    if (opts.coach || showEval) evalNow().then((e) => { beforeEval = e.w; });
  }
  async function onUser(m) {
    userMoves++; renderMoves();
    if (opts.coach && !b.chess.isGameOver()) {
      b.setUser(null); status('info', 'Coach is checking your move…');
      if (beforeEval === null) { b.undo(); beforeEval = (await evalNow(11)).w; b.play(uci(m), false); }
      const before = beforeEval;
      const after = await evalNow(11);
      const drop = mine(before) - mine(after.w);
      if (drop >= 1.5 && mine(before) > -4) {
        warnings++; sfx.bad();
        b.undo(); const best = (await search(b.fen(), { depth: 12 })).best; b.play(uci(m), false);
        const keep = await modal(`<h3>⚠ Blunder check</h3><p>${m.san} drops about <b>${Math.min(drop, 99).toFixed(1)}</b> pawns (eval ${fmt(mine(before))} → ${fmt(mine(after.w))}).</p><p class="muted">Ask: after this move, what are all of my opponent's checks, captures and threats?</p>`, [{ label: 'Take it back', primary: true }, { label: 'Play on' }]);
        if (keep === 0) { b.undo(); userMoves--; renderMoves(); b.setUser(side); if (best) b.shapes([{ orig: best.slice(0, 2), brush: 'blue' }]); status('info', 'Taken back. The blue square holds a better piece to move. Look again.'); return; }
      }
    }
    if (drill && await drillCheck(m)) return;
    persist();
    if (checkEnd()) return;
    engineTurn();
  }
  async function drillCheck(m) {
    if (opts.goal === 'promote' && m.promotion) {
      const e = await evalNow(10);
      if (mine(e.w) >= 4) { finish(true, 'Promoted with a winning position. Technique!'); return true; }
    }
    if (opts.goal === 'hold') {
      const e = await evalNow(10);
      if (mine(e.w) < -4) { finish(false, 'The position is now lost. Keep the rook on the third rank until the pawn advances, then check from behind.'); return true; }
      if (userMoves >= opts.moves) { finish(true, `Held for ${opts.moves} moves. That is the Philidor defence.`); return true; }
    }
    if (userMoves >= opts.moves && !b.chess.isCheckmate() && opts.goal !== 'hold') { finish(false, `Out of moves (${opts.moves}). Try a tighter method.`); return true; }
    return false;
  }
  function checkEnd() {
    const c = b.chess;
    if (!c.isGameOver()) return false;
    if (c.isCheckmate()) {
      const iWon = b.turn !== side;
      if (drill) finish(opts.goal === 'mate' ? iWon : false, iWon ? `Checkmate in ${userMoves} moves!` : 'You were mated.');
      else finish(iWon, iWon ? 'Checkmate. You win!' : 'Checkmate. The engine wins.');
    } else finish(drill ? opts.goal === 'hold' : null, c.isStalemate() ? 'Stalemate: a draw.' : 'Draw.');
    return true;
  }
  async function finish(passed, msg) {
    if (over) return; over = true; b.setUser(null); S.game = null;
    if (!drill && lvl) {
      if (passed) { S.wins[opts.level] = (S.wins[opts.level] || 0) + 1; addXP(30 + opts.level * 15, 'win'); }
      else if (passed === null) { S.draws[opts.level] = (S.draws[opts.level] || 0) + 1; addXP(10 + opts.level * 4, 'draw'); }
    }
    save();
    if (passed) sfx.win(); else if (passed === false) sfx.bad();
    status(passed ? 'ok' : passed === false ? 'bad' : 'info', esc(msg) + (opts.coach ? ` · coach warnings: ${warnings}` : ''));
    await modal(`<div class="confetti">${passed ? '🏆' : passed === null ? '🤝' : '♟'}</div><h2>${passed ? 'Well played' : passed === null ? 'Draw' : 'Not this time'}</h2><p>${esc(msg)}</p>${opts.coach ? `<p class="muted">Coach warnings: ${warnings}. Hints: ${hints}.</p>` : ''}`);
    opts.onFinish && opts.onFinish(!!passed);
  }
  $('#pl-hint', root).onclick = async () => {
    if (over || thinking || b.turn !== side) return;
    hints++; status('info', 'Asking Stockfish…');
    const r = await search(b.fen(), { depth: 14 });
    if (r.best) b.shapes([{ orig: r.best.slice(0, 2), dest: r.best.slice(2, 4), brush: 'blue' }]);
    const w = whiteScore(b.fen(), r.lines[0]); setEval(w);
    status('info', `Stockfish suggests the blue arrow. Eval for you: ${fmt(mine(w))}`);
  };
  $('#pl-back', root).onclick = () => {
    if (over || thinking) return;
    if (b.turn === side && b.chess.history().length >= 2) { b.undo(); b.undo(); userMoves = Math.max(0, userMoves - 1); }
    b.setUser(side); renderMoves(); persist(); beforeEval = null;
  };
  $('#pl-new', root).onclick = async () => {
    if (drill) { stop(); over = true; b.destroy(); return playView(root, opts); }
    if (over) return;
    if (await modal('<p>Resign this game?</p>', [{ label: 'Cancel' }, { label: 'Resign', primary: true }])) { stop(); finish(false, 'You resigned.'); }
  };
  if (opts.resume) { for (const mv of opts.resume) b.play(mv, false); }
  renderMoves();
  if (b.turn !== side) setTimeout(engineTurn, 300);
  else if (opts.coach || showEval) evalNow().then((e) => { beforeEval = e.w; });
  return () => { over = true; stop(); b.destroy(); };
}

export function playHome(root, go) {
  const st = { level: S.lastLevel ?? 2, color: 'white', coach: S.settings.coachOn };
  const draw = () => {
    root.innerHTML = `
      <h1>Play Stockfish</h1><p class="muted">The strongest open-source engine, running on your phone. Pick a level, play, and use the coach to train your blunder check.</p>
      ${S.game ? `<button class="btn primary block" id="pl-resume">▶ Continue your game (${S.game.moves.length} moves, ${LEVELS[S.game.level]?.name})</button>` : ''}
      <div class="section">Opponent</div>
      <div class="grid2">${LEVELS.map((l, i) => `<button class="tile" data-l="${i}" style="${i === st.level ? 'border-color:var(--gold)' : ''}"><b>${i + 1}. ${l.name}</b><span>${l.elo} · wins ${S.wins[i] || 0}</span></button>`).join('')}</div>
      <div class="section">Your colour</div>
      <div class="grid3">${['white', 'random', 'black'].map((c) => `<button class="tile" data-c="${c}" style="text-align:center;${c === st.color ? 'border-color:var(--gold)' : ''}"><b>${c === 'white' ? '♔' : c === 'black' ? '♚' : '⚄'}</b><span>${c}</span></button>`).join('')}</div>
      <label class="toggle"><span>Coach (blunder check + eval bar)</span><input type="checkbox" id="pl-coach" ${st.coach ? 'checked' : ''}></label>
      <button class="btn primary block" id="pl-go">Start game</button>`;
    root.querySelectorAll('[data-l]').forEach((e) => (e.onclick = () => { st.level = +e.dataset.l; draw(); }));
    root.querySelectorAll('[data-c]').forEach((e) => (e.onclick = () => { st.color = e.dataset.c; draw(); }));
    $('#pl-coach', root).onchange = (e) => { st.coach = e.target.checked; S.settings.coachOn = st.coach; save(); };
    $('#pl-go', root).onclick = () => {
      S.lastLevel = st.level; S.game = null; save();
      const side = st.color === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : st.color;
      go({ side, level: st.level, coach: st.coach, title: st.coach ? 'Coached game' : 'Game' });
    };
    const r = $('#pl-resume', root);
    if (r) r.onclick = () => go({ side: S.game.side, level: S.game.level, coach: S.game.coach, resume: S.game.moves, title: 'Game' });
  };
  draw();
}
