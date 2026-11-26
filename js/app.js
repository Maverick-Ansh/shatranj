// Shatranj: app shell, router, and the Path / Lesson / Library / Me screens.
import { STAGES, RANKS, THEME_NAMES } from './course.js';
import { BOOKS } from './books.js';
import { S, save, reset, addXP, hooks, rankOf, DAILY_GOAL } from './store.js';
import { $, esc, toast, modal, sfx } from './ui.js';
import { Board, parseShapes } from './board.js';
import { runPuzzles, rush, woodpecker, vision, daily, pick, puzzles, themeCounts } from './train.js';
import { playView, playHome } from './play.js';
import { gamesHome, gameView } from './masters.js';
import { warm } from './engine.js';

const view = $('#view');
const LESSONS = STAGES.flatMap((s) => s.lessons.map((l) => ({ ...l, stage: s })));
const lessonById = (id) => LESSONS.find((l) => l.id === id);
const bookById = (id) => BOOKS.find((b) => b.id === id);
let cleanup = null, pendingGame = null;

hooks({
  xp: (n) => { renderHeader(); },
  rankUp: (name) => { sfx.win(); modal(`<div class="confetti">👑</div><h2>New title</h2><p>You are now a <b>${esc(name)}</b>.</p>`); },
});

function renderHeader(back) {
  const r = RANKS[rankOf()];
  $('header.top').innerHTML = `${back ? '<button class="back" id="hb">‹</button>' : ''}<div class="logo">Shat<span>ranj</span></div><a class="rank" href="#/me">${esc(r.name)} · ${S.xp} XP</a>`;
  const hb = $('#hb'); if (hb) hb.onclick = () => history.back();
}
function tabs(on) { document.querySelectorAll('nav.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.t === on)); }

// ── Path
function pathView() {
  const ri = rankOf(), r = RANKS[ri], nx = RANKS[ri + 1];
  const doneN = LESSONS.filter((l) => S.lessons[l.id]).length;
  const next = LESSONS.find((l) => !S.lessons[l.id]);
  const pct = (a, b) => Math.min(100, Math.round((100 * a) / Math.max(1, b)));
  view.innerHTML = `
    <div class="hero">
      <div class="tiny">YOUR TITLE</div><div class="big">${esc(r.name)}</div>
      ${nx ? `<div class="small muted" style="margin-top:6px">Next: <b>${esc(nx.name)}</b> needs ${nx.xp} XP and puzzle rating ${nx.pr}</div>
      <div class="bar"><i style="width:${pct(S.xp, nx.xp)}%"></i></div><div class="tiny">XP ${S.xp} / ${nx.xp}</div>
      <div class="bar"><i style="width:${pct(S.pr, nx.pr)}%"></i></div><div class="tiny">Puzzle rating ${S.pr} / ${nx.pr}</div>` : '<p>You reached the top. Keep the streak alive.</p>'}
      <div class="row" style="margin-top:10px"><span class="chip gold">🔥 ${S.streak.n} day streak</span><span class="chip">Today ${S.day.date === new Date().toISOString().slice(0, 10) ? S.day.xp : 0}/${DAILY_GOAL} XP</span><span class="chip">${doneN}/${LESSONS.length} lessons</span></div>
      ${next ? `<button class="btn primary block" id="go-next">Continue: ${esc(next.t)}</button>` : ''}
    </div>
    <p class="tiny">Every stage is open. Go in order, or jump to whatever you need.</p>
    ${STAGES.map((s) => { const d = s.lessons.filter((l) => S.lessons[l.id]).length; return `
      <div class="card tap" data-s="${s.id}"><div class="row"><div class="icon">${s.icon}</div><div class="grow">
        <div class="tiny">STAGE ${s.n} · ${esc(s.rank.toUpperCase())}</div><b>${esc(s.title)}</b><div class="small muted">${esc(s.sub)}</div>
        <div class="bar"><i style="width:${pct(d, s.lessons.length)}%"></i></div></div><span class="small ${d === s.lessons.length ? 'done' : 'muted'}">${d}/${s.lessons.length}</span></div></div>`; }).join('')}
    <a class="card tap row" href="#/library" style="text-decoration:none;color:inherit"><div class="icon">📚</div><div class="grow"><b>The Library</b><div class="small muted">${BOOKS.length} books by champions and trainers that this course is built on</div></div></a>`;
  view.querySelectorAll('[data-s]').forEach((e) => (e.onclick = () => (location.hash = `#/stage/${e.dataset.s}`)));
  const g = $('#go-next'); if (g) g.onclick = () => (location.hash = `#/lesson/${next.id}`);
}

const DRILL_LABEL = { puz: (d) => `${d.n} puzzles`, play: (d) => `Engine drill: ${d.goal}`, game: () => 'Guess the master\'s moves', vision: () => 'Board vision', coach: () => 'Coached game', wood: () => 'Woodpecker cycle' };
function stageView(id) {
  const s = STAGES.find((x) => x.id === id);
  view.innerHTML = `<div class="tiny">STAGE ${s.n} · ${esc(s.rank.toUpperCase())}</div><h1>${s.icon} ${esc(s.title)}</h1><p class="muted">${esc(s.sub)}</p>
    ${s.lessons.map((l, i) => `<div class="card tap" data-l="${l.id}"><div class="row"><div class="icon" style="font-size:18px">${S.lessons[l.id] ? '✅' : i + 1}</div><div class="grow"><b>${esc(l.t)}</b>
      <div class="tiny">${l.b.map((b) => esc(bookById(b).author.split(' & ')[0].split(' ').slice(-1)[0])).join(' · ')} — ${DRILL_LABEL[l.drill.k](l.drill)}</div></div></div></div>`).join('')}`;
  view.querySelectorAll('[data-l]').forEach((e) => (e.onclick = () => (location.hash = `#/lesson/${e.dataset.l}`)));
}

function lessonView(id) {
  const l = lessonById(id), boards = [];
  view.innerHTML = `<div class="tiny">STAGE ${l.stage.n} · ${esc(l.stage.title.toUpperCase())}</div><h1>${esc(l.t)}</h1>
    <div style="margin-bottom:10px">${l.b.map((b) => `<a class="chip gold" href="#/library/${b}">📖 ${esc(bookById(b).title)}</a>`).join('')}</div>
    ${l.p.map((p) => `<p>${esc(p)}</p>`).join('')}
    ${l.boards.map((bd, i) => `<div class="boardbox mini" id="lb${i}"></div><p class="small muted" style="text-align:center">${esc(bd.cap)}</p>`).join('')}
    <div class="card"><b>Drill:</b> ${DRILL_LABEL[l.drill.k](l.drill)}${S.lessons[id] ? ' <span class="chip ok">passed</span>' : ''}
      <button class="btn primary block" id="ld-go">Start drill</button></div>`;
  l.boards.forEach((bd, i) => {
    const turn = bd.fen.split(' ')[1];
    const b = new Board($(`#lb${i}`), { fen: bd.fen, orientation: bd.orient || (turn === 'b' && !bd.arrows ? 'black' : 'white') });
    b.shapes(parseShapes(bd.arrows, bd.circles)); boards.push(b);
  });
  if (!S.read[id]) { S.read[id] = 1; addXP(15, 'read'); }
  $('#ld-go').onclick = () => (location.hash = `#/drill/${id}`);
  return () => boards.forEach((b) => b.destroy());
}

async function passLesson(id) {
  const first = !S.lessons[id];
  S.lessons[id] = true; save();
  if (first) addXP(60, 'lesson');
  sfx.win();
  const l = lessonById(id), next = LESSONS[LESSONS.indexOf(l) + 1];
  const go = await modal(`<div class="confetti">🎓</div><h2>Lesson passed</h2><p>${esc(l.t)}${first ? ' · +60 XP' : ''}</p>`, next ? [{ label: 'Back' }, { label: `Next: ${esc(next.t)}`, primary: true }] : [{ label: 'Back', primary: true }]);
  location.hash = go === 1 ? `#/lesson/${next.id}` : `#/stage/${l.stage.id}`;
}
async function drillView(id) {
  const l = lessonById(id), d = l.drill;
  const fail = (msg) => toast(msg || 'Not passed yet. Review the lesson and try again.');
  if (d.k === 'puz') {
    const list = await pick(d.th, d.n, d.min, d.max);
    const need = Math.ceil(d.n * 0.6);
    return runPuzzles(view, { title: l.t, list, rated: true, onFinish: (st) => (st.ok >= need ? passLesson(id) : modal(`<h2>${st.ok}/${list.length}</h2><p>You need ${need} first-try solves to pass. Run it again: new puzzles each time.</p>`, [{ label: 'Retry', primary: true }]).then(() => route())) });
  }
  if (d.k === 'play') return playView(view, { fen: d.fen, side: d.fen.split(' ')[1] === 'w' ? 'white' : 'black', goal: d.goal, moves: d.moves, title: l.t, onFinish: (ok) => (ok ? passLesson(id) : fail()) });
  if (d.k === 'game') return gameView(view, d.id, 'guess', (ok) => (ok ? passLesson(id) : fail('Score 50% or more to pass. Try again: you know the story now.')));
  if (d.k === 'vision') return vision(view, (ok) => (ok ? passLesson(id) : fail('Reach 10 squares to pass.')));
  if (d.k === 'coach') return playView(view, { side: 'white', level: d.lvl, coach: true, title: l.t, onFinish: () => passLesson(id) });
  if (d.k === 'wood') return woodpecker(view, () => passLesson(id));
}

// ── Puzzles hub
async function puzzlesHome() {
  view.innerHTML = '<h1>Puzzles</h1><p class="muted">Loading…</p>';
  const counts = await themeCounts();
  view.innerHTML = `<h1>Puzzles</h1><p class="muted">${(await puzzles()).length} hand-picked positions from real games, from the open Lichess puzzle database. Your puzzle rating: <b>${S.pr}</b></p>
    <div class="grid2">
      <a class="tile" href="#/puz/rated"><b>🎯 Rated</b><span>Endless, matched to you</span></a>
      <a class="tile" href="#/puz/rush"><b>⚡ Rush</b><span>3 min, 3 lives · best ${S.rush}</span></a>
      <a class="tile" href="#/puz/wood"><b>🪶 Woodpecker</b><span>Repeat one set, faster</span></a>
      <a class="tile" href="#/puz/vision"><b>👁 Board vision</b><span>Name the squares · best ${S.vision}</span></a>
      <a class="tile" href="#/puz/daily"><b>🌐 Lichess daily</b><span>Needs internet</span></a>
      <a class="tile" href="#/puz/mistakes"><b>🔁 Mistakes</b><span>${Object.values(S.solved).filter((v) => v === 0).length} to fix</span></a>
    </div>
    <div class="section">By theme</div>
    <div class="grid2">${Object.entries(THEME_NAMES).filter(([t]) => counts[t] >= 8).map(([t, n]) => `<a class="tile" href="#/puz/theme/${t}"><b>${esc(n)}</b><span>${counts[t]} puzzles</span></a>`).join('')}</div>`;
  view.querySelectorAll('a.tile').forEach((a) => { a.style.textDecoration = 'none'; a.style.color = 'inherit'; });
}
async function puzzleRoute(kind, arg) {
  const P = await puzzles();
  if (kind === 'rated') {
    const seen = new Set();
    return runPuzzles(view, { title: 'Rated puzzles', rated: true, next: () => {
      const c = P.filter((p) => !seen.has(p[0]) && S.solved[p[0]] !== 1 && Math.abs(p[3] - S.pr) < 150);
      const p = c[(Math.random() * c.length) | 0] || P[(Math.random() * P.length) | 0]; seen.add(p[0]); return p; } });
  }
  if (kind === 'theme') return runPuzzles(view, { title: THEME_NAMES[arg], rated: true, list: await pick([arg], 10), onFinish: (st) => modal(`<h2>${st.ok}/${st.total}</h2><p>${esc(THEME_NAMES[arg])} set complete.</p>`).then(() => history.back()) });
  if (kind === 'mistakes') {
    const list = P.filter((p) => S.solved[p[0]] === 0).slice(0, 15);
    if (!list.length) { view.innerHTML = '<div class="status ok">No mistakes to review. Clean!</div>'; return; }
    return runPuzzles(view, { title: 'Fix your mistakes', rated: false, list, onFinish: (st) => modal(`<h2>${st.ok}/${st.total} fixed</h2>`).then(() => history.back()) });
  }
  if (kind === 'rush') return rush(view, () => history.back());
  if (kind === 'wood') return woodpecker(view, () => route());
  if (kind === 'vision') return vision(view);
  if (kind === 'daily') return daily(view);
}

// ── Library
function libraryView(focus) {
  const used = (id) => LESSONS.filter((l) => l.b.includes(id));
  const card = (b) => `<div class="card" id="bk-${b.id}" style="${focus === b.id ? 'border-color:var(--gold)' : ''}">
      <b>${esc(b.title)}</b><div class="small muted">${esc(b.author)} · ${esc(b.note)} · ${b.year}</div>
      <p style="margin-top:8px">${esc(b.idea)}</p><ul class="keys">${b.keys.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
      <div style="margin-top:8px">${used(b.id).map((l) => `<a class="chip" href="#/lesson/${l.id}">${esc(l.t)}</a>`).join('')}</div></div>`;
  view.innerHTML = `<h1>The Library</h1><p class="muted">Shatranj is built from these books. Each card says what the book teaches and which lessons use it. These are our summaries; the books themselves are worth owning.</p>
    <div class="section">By world champions and great players</div>${BOOKS.filter((b) => b.kind === 'champion').map(card).join('')}
    <div class="section">Training books coaches use</div>${BOOKS.filter((b) => b.kind === 'trainer').map(card).join('')}`;
  if (focus) setTimeout(() => $(`#bk-${focus}`)?.scrollIntoView({ block: 'center' }), 50);
}

// ── Me
function meView() {
  const ri = rankOf();
  const solved = Object.values(S.solved).filter((v) => v === 1).length, tried = Object.keys(S.solved).length;
  const wins = Object.values(S.wins).reduce((a, b) => a + b, 0);
  view.innerHTML = `<h1>Your journey</h1>
    <div class="card">${RANKS.map((r, i) => `<div class="row" style="padding:4px 0;${i === ri ? 'color:var(--gold2)' : i > ri ? 'opacity:.55' : ''}"><span>${i <= ri ? '♛' : '♙'}</span><b class="grow">${esc(r.name)}</b><span class="tiny">${r.xp} XP · ${r.pr} rating</span></div>`).join('')}</div>
    <div class="grid2">
      <div class="tile"><b>${S.xp}</b><span>XP</span></div><div class="tile"><b>${S.pr}</b><span>Puzzle rating</span></div>
      <div class="tile"><b>${solved}/${tried}</b><span>Puzzles clean / tried</span></div><div class="tile"><b>${Object.keys(S.lessons).length}/${LESSONS.length}</b><span>Lessons passed</span></div>
      <div class="tile"><b>${wins}</b><span>Wins vs Stockfish</span></div><div class="tile"><b>${S.streak.best}</b><span>Best streak (days)</span></div>
    </div>
    <div class="section">Settings</div>
    <div class="card">
      <label class="toggle"><span>Sound</span><input type="checkbox" data-s="sound" ${S.settings.sound ? 'checked' : ''}></label>
      <label class="toggle"><span>Board coordinates</span><input type="checkbox" data-s="coords" ${S.settings.coords ? 'checked' : ''}></label>
      <label class="toggle" style="border:0"><span>Eval bar in free games</span><input type="checkbox" data-s="eval" ${S.settings.eval ? 'checked' : ''}></label>
    </div>
    <button class="btn block" id="me-reset">Reset all progress</button>
    <div class="section">Open source inside</div>
    <div class="card small">
      <p><b>Stockfish 19</b> (GPL-3.0) via stockfish.js by Nathan Rugg: the engine.</p>
      <p><b>chessground</b> (GPL-3.0) by lichess.org: the board.</p>
      <p><b>chess.js</b> (BSD-2) by Jeff Hlywa: the rules.</p>
      <p><b>Lichess puzzle database</b> (CC0): the puzzles.</p>
      <p class="muted" style="margin:0">Shatranj is free software under GPL-3.0. Progress is stored only on this device.</p>
    </div>`;
  view.querySelectorAll('[data-s]').forEach((e) => (e.onchange = () => { S.settings[e.dataset.s] = e.checked; save(); }));
  $('#me-reset').onclick = async () => { if (await modal('<p>Erase all progress, XP and ratings?</p>', [{ label: 'Cancel' }, { label: 'Erase', primary: true }])) { reset(); route(); } };
}

// ── Router
async function route() {
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/');
  const top = ['', 'path', 'puzzles', 'games', 'play', 'library', 'me'].includes(a || '') && !b;
  renderHeader(!top);
  tabs({ '': 'path', path: 'path', stage: 'path', lesson: 'path', drill: 'path', puzzles: 'puzzles', puz: 'puzzles', games: 'games', game: 'games', play: 'play', library: 'library' }[a || ''] || '');
  window.scrollTo(0, 0);
  let r;
  if (!a || a === 'path') pathView();
  else if (a === 'stage') stageView(b);
  else if (a === 'lesson') r = lessonView(b);
  else if (a === 'drill') r = await drillView(b);
  else if (a === 'puzzles') r = await puzzlesHome();
  else if (a === 'puz') r = await puzzleRoute(b, c);
  else if (a === 'games') gamesHome(view, (id) => (location.hash = `#/game/${id}`));
  else if (a === 'game') r = gameView(view, b, c || 'guess');
  else if (a === 'play' && b === 'game' && pendingGame) r = playView(view, { ...pendingGame, onFinish: () => {} });
  else if (a === 'play') playHome(view, (opts) => { pendingGame = opts; location.hash = '#/play/game'; });
  else if (a === 'library') libraryView(b);
  else if (a === 'me') meView();
  else pathView();
  cleanup = typeof r === 'function' ? r : null;
}
window.addEventListener('hashchange', route);
route();
setTimeout(warm, 1500); // start the engine in the background
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
